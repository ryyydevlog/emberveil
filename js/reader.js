
// ========================================
// EMBERVEIL — UNIVERSAL READING ENGINE
// ========================================


// 01. Reader Configuration

const readerStorageKey = "emberveil-reader-preferences";

const defaultPreferences = {
    fontSize: 20,
    font: "serif",
    width: "normal",
    spacing: "comfortable"
};

let readerPreferences = { ...defaultPreferences };

let currentWork = null;
let currentChapter = null;

const readerAuthorNames = {
    shykii: "Shykii",
    lurima: "Lurima"
};

const readerFormatNames = {
    novel: "Novel",
    "prose-poetry": "Prose Poetry",
    "short-story": "Short Story",
    poetry: "Poetry",
    essay: "Essay",
    worldbuilding: "Worldbuilding"
};


// 02. DOM Elements

const readerArticle = document.getElementById("reader-article");
const readerContent = document.getElementById("reader-content");
const readerLoading = document.getElementById("reader-loading");
const readerError = document.getElementById("reader-error");

const readerSettings = document.getElementById("reader-settings");
const settingsButton = document.getElementById("reader-settings-button");

const progressBar = document.getElementById("reading-progress-bar");
const progressText = document.getElementById("reader-progress-text");

const backToTop = document.getElementById("reader-back-to-top");


// 03. URL Parameters

function getReaderParameters() {

    const params = new URLSearchParams(window.location.search);

    return {
        workId: params.get("id"),
        chapterId: params.get("chapter")
    };

}


// 04. Load Literary Database

async function loadLiteraryDatabase() {

    const response = await fetch("data/works.json", {
        cache: "no-cache"
    });

    if (!response.ok) {
        throw new Error("The literary database is unavailable.");
    }

    const works = await response.json();

    if (!Array.isArray(works)) {
        throw new Error("Invalid literary database.");
    }

    return works;

}


// 05. Publication Validation

function isReadable(work) {

    const readableStatuses = [
        "published",
        "ongoing",
        "completed"
    ];

    return readableStatuses.includes(work.status) &&
           work.visibility !== "private";

}


// 06. Load Selected Work

async function loadReader() {

    try {

        const { workId, chapterId } = getReaderParameters();

        if (!workId) {
            throw new Error("No literary work was selected.");
        }

        const works = await loadLiteraryDatabase();

        currentWork = works.find(work => work.id === workId);

        if (!currentWork) {
            throw new Error("This literary work could not be found.");
        }

        if (!isReadable(currentWork)) {
            throw new Error("This literary work is not yet available.");
        }

        let contentPath;

        if (currentWork.type === "novel") {

            const chapters = getPublishedChapters(currentWork);

            if (chapters.length === 0) {
                throw new Error("No chapters have been published yet.");
            }

            currentChapter = chapterId
                ? chapters.find(chapter =>
                    String(chapter.id) === chapterId
                )
                : chapters[0];

            if (!currentChapter) {
                throw new Error("This chapter is unavailable.");
            }

            contentPath = currentChapter.content;

        } else {

            contentPath = currentWork.content;

        }

        if (!contentPath) {
            throw new Error("The content file is missing.");
        }

        const markdown = await loadMarkdown(contentPath);

        applyWorkTheme(currentWork);

        displayWorkInformation(currentWork, currentChapter);

        renderMarkdown(markdown);

        updateReadingMetadata();

        if (currentWork.type === "novel") {
            displayChapterNavigation();
        }

        readerLoading.hidden = true;
        readerError.hidden = true;
        readerArticle.hidden = false;

        updateReadingProgress();

    } catch (error) {

        console.error("Reader Error:", error);

        displayReaderError(error.message);

    }

}


// 07. Load Markdown Content

async function loadMarkdown(path) {

    const url = new URL(path, window.location.href);

    const worksDirectory = new URL(
        "works/",
        window.location.href
    );

    // Only allow content from Emberveil's works directory.

    if (
        url.origin !== window.location.origin ||
        !url.pathname.startsWith(worksDirectory.pathname) ||
        !url.pathname.toLowerCase().endsWith(".md")
    ) {
        throw new Error("Invalid literary content path.");
    }

    const response = await fetch(url.href, {
        cache: "no-cache"
    });

    if (!response.ok) {
        throw new Error("The literary content could not be loaded.");
    }

    return await response.text();

}


// 08. Author Formatting

function getReaderAuthors(work) {

    return (work.authors || [])
        .map(author => readerAuthorNames[author] || author)
        .join(" & ");

}


// 09. Automatic Work Theme

function applyWorkTheme(work) {

    let theme = work.collaboration
        ? "default"
        : work.theme || work.authors?.[0] || "default";

    if (!["default", "shykii", "lurima"].includes(theme)) {
        theme = "default";
    }

    // Apply the work theme without overwriting
    // the visitor's saved global theme.

    if (typeof setTheme === "function") {

        setTheme(theme, false);

    } else {

        document.documentElement.dataset.theme = theme;

    }

}


// 10. Display Work Information

function displayWorkInformation(work, chapter) {

    const authors = getReaderAuthors(work);

    const type = readerFormatNames[work.type] ||
                 "Literary Work";

    document.getElementById("reader-work-type").textContent =
        work.collaboration
            ? type + " / Collaboration"
            : type;

    document.getElementById("reader-title").textContent =
        work.title;

    document.getElementById("reader-author").textContent =
        "Written by " + authors;

    document.getElementById("reader-signature").textContent =
        "— " + authors;

    const chapterTitle = document.getElementById(
        "reader-chapter-title"
    );

    if (chapter) {

        chapterTitle.textContent = chapter.title;
        chapterTitle.hidden = false;

        document.title =
            chapter.title + " | " + work.title + " — Emberveil";

        document.getElementById("reader-back-link").href =
            "work.html?id=" + encodeURIComponent(work.id);

        document.getElementById("reader-back-link").textContent =
            "← Back to " + work.title;

        document.querySelector(".reader-ending-label")
            .textContent = "END OF CHAPTER";

    } else {

        chapterTitle.hidden = true;

        document.title = work.title + " | Emberveil";

    }

}


// 11. Safe Inline Markdown Formatting

function appendInlineMarkdown(element, text) {

    const pattern = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|__[^_\n]+__|_[^_\n]+_)/g;

    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(text)) !== null) {

        element.appendChild(
            document.createTextNode(
                text.slice(lastIndex, match.index)
            )
        );

        const token = match[0];

        const bold =
            token.startsWith("**") ||
            token.startsWith("__");

        const formatted = document.createElement(
            bold ? "strong" : "em"
        );

        formatted.textContent = bold
            ? token.slice(2, -2)
            : token.slice(1, -1);

        element.appendChild(formatted);

        lastIndex = pattern.lastIndex;

    }

    element.appendChild(
        document.createTextNode(text.slice(lastIndex))
    );

}


// 12. Create Markdown Element

function createMarkdownElement(tag, text) {

    const element = document.createElement(tag);

    appendInlineMarkdown(element, text);

    return element;

}


// 13. Markdown Rendering Engine

function renderMarkdown(markdown) {

    readerContent.replaceChildren();

    const lines = markdown
        .replace(/^\uFEFF/, "")
        .replace(/\r\n?/g, "\n")
        .split("\n");

    let paragraph = [];
    let currentList = null;

    function flushParagraph() {

        if (paragraph.length === 0) {
            return;
        }

        const element = document.createElement("p");

        paragraph.forEach((line, index) => {

            const previousLine = paragraph[index - 1];

            if (index > 0) {

                if (
                    previousLine.endsWith("  ") ||
                    previousLine.endsWith("\\")
                ) {

                    element.appendChild(
                        document.createElement("br")
                    );

                } else {

                    element.appendChild(
                        document.createTextNode(" ")
                    );

                }

            }

            appendInlineMarkdown(
                element,
                line.replace(/\\$/, "").trim()
            );

        });

        readerContent.appendChild(element);

        paragraph = [];

    }

    lines.forEach(rawLine => {

        const line = rawLine.trim();

        // Empty line

        if (!line) {

            flushParagraph();
            currentList = null;

            return;

        }

        // Horizontal divider

        if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(line)) {

            flushParagraph();
            currentList = null;

            readerContent.appendChild(
                document.createElement("hr")
            );

            return;

        }

        // Headings

        const heading = line.match(/^(#{1,6})\s+(.+)$/);

        if (heading) {

            flushParagraph();
            currentList = null;

            const level = Math.min(heading[1].length + 1, 6);

            readerContent.appendChild(
                createMarkdownElement(
                    "h" + level,
                    heading[2]
                )
            );

            return;

        }

        // Blockquotes

        if (line.startsWith(">")) {

            flushParagraph();
            currentList = null;

            readerContent.appendChild(
                createMarkdownElement(
                    "blockquote",
                    line.replace(/^>\s?/, "")
                )
            );

            return;

        }

        // Lists

        const unordered = line.match(/^[-*+]\s+(.+)$/);
        const ordered = line.match(/^\d+\.\s+(.+)$/);

        if (unordered || ordered) {

            flushParagraph();

            const listType = unordered ? "ul" : "ol";

            if (
                !currentList ||
                currentList.tagName.toLowerCase() !== listType
            ) {

                currentList = document.createElement(listType);

                readerContent.appendChild(currentList);

            }

            currentList.appendChild(
                createMarkdownElement(
                    "li",
                    unordered ? unordered[1] : ordered[1]
                )
            );

            return;

        }

        // Regular paragraph

        currentList = null;

        paragraph.push(rawLine);

    });

    flushParagraph();

}


// 14. Reading Time and Word Count

function updateReadingMetadata() {

    const text = readerContent.innerText.trim();

    const words = text
        ? text.split(/\s+/).filter(Boolean).length
        : 0;

    const readingTime = Math.max(
        1,
        Math.ceil(words / 200)
    );

    document.getElementById("reader-reading-time").textContent =
        readingTime + " min read";

    document.getElementById("reader-word-count").textContent =
        words.toLocaleString() + " words";

}


// 15. Published Chapters

function getPublishedChapters(work) {

    return (work.chapters || []).filter(chapter =>

        chapter.status === "published" &&
        chapter.visibility !== "private" &&
        Boolean(chapter.content)

    );

}


// 16. Chapter Navigation

function createChapterURL(chapter) {

    const params = new URLSearchParams({
        id: currentWork.id,
        chapter: String(chapter.id)
    });

    return "reader.html?" + params.toString();

}


function displayChapterNavigation() {

    const chapters = getPublishedChapters(currentWork);

    const index = chapters.findIndex(chapter =>
        String(chapter.id) === String(currentChapter.id)
    );

    const previous = chapters[index - 1];
    const next = chapters[index + 1];

    const navigation = document.getElementById(
        "reader-chapter-navigation"
    );

    const previousLink = document.getElementById(
        "previous-chapter"
    );

    const nextLink = document.getElementById(
        "next-chapter"
    );

    if (previous) {

        previousLink.href = createChapterURL(previous);

        document.getElementById(
            "previous-chapter-title"
        ).textContent = previous.title;

        previousLink.hidden = false;

    }

    if (next) {

        nextLink.href = createChapterURL(next);

        document.getElementById(
            "next-chapter-title"
        ).textContent = next.title;

        nextLink.hidden = false;

    }

    navigation.hidden = !previous && !next;

}


// 17. Reading Progress

function updateReadingProgress() {

    if (readerArticle.hidden) {
        return;
    }

    const scrollPosition = window.scrollY;

    const headerHeight = document.querySelector(
        ".reader-header"
    ).offsetHeight;

    const start =
        readerContent.getBoundingClientRect().top +
        scrollPosition -
        headerHeight;

    const end =
        readerContent.getBoundingClientRect().bottom +
        scrollPosition -
        window.innerHeight;

    let progress;

    if (end <= start) {

        progress = scrollPosition >= end ? 100 : 0;

    } else {

        progress = (
            (scrollPosition - start) /
            (end - start)
        ) * 100;

    }

    progress = Math.max(0, Math.min(100, progress));

    progressBar.style.width = progress + "%";

    progressText.textContent =
        Math.round(progress) + "%";

    backToTop.hidden = scrollPosition < 500;

}


// 18. Load Reading Preferences

function loadReaderPreferences() {

    try {

        const saved = localStorage.getItem(readerStorageKey);

        if (!saved) {
            return;
        }

        const preferences = JSON.parse(saved);

        if (
            Number.isFinite(preferences.fontSize) &&
            preferences.fontSize >= 16 &&
            preferences.fontSize <= 32
        ) {

            readerPreferences.fontSize = preferences.fontSize;

        }

        if (["serif", "sans"].includes(preferences.font)) {

            readerPreferences.font = preferences.font;

        }

        if (
            ["narrow", "normal", "wide"]
                .includes(preferences.width)
        ) {

            readerPreferences.width = preferences.width;

        }

        if (
            ["compact", "comfortable"]
                .includes(preferences.spacing)
        ) {

            readerPreferences.spacing = preferences.spacing;

        }

    } catch (error) {

        console.warn("Unable to load reading preferences:", error);

    }

}


// 19. Save Reading Preferences

function saveReaderPreferences() {

    try {

        localStorage.setItem(
            readerStorageKey,
            JSON.stringify(readerPreferences)
        );

    } catch (error) {

        console.warn("Unable to save reading preferences:", error);

    }

}


// 20. Apply Reading Preferences

function applyReaderPreferences() {

    const body = document.body;

    body.style.setProperty(
        "--reader-font-size",
        readerPreferences.fontSize + "px"
    );

    body.dataset.readerFont = readerPreferences.font;

    body.dataset.readerWidth = readerPreferences.width;

    body.dataset.readerSpacing = readerPreferences.spacing;

    document.getElementById("font-size-value").textContent =
        readerPreferences.fontSize + "px";

    document.getElementById("decrease-font").disabled =
        readerPreferences.fontSize <= 16;

    document.getElementById("increase-font").disabled =
        readerPreferences.fontSize >= 32;

    updatePreferenceButtons();

    requestAnimationFrame(updateReadingProgress);

}


// 21. Update Preference Buttons

function updatePreferenceButtons() {

    document.querySelectorAll(".reader-option")
        .forEach(button => {

            let active = false;

            if (button.dataset.font) {

                active =
                    button.dataset.font === readerPreferences.font;

            }

            if (button.dataset.width) {

                active =
                    button.dataset.width === readerPreferences.width;

            }

            if (button.dataset.spacing) {

                active =
                    button.dataset.spacing === readerPreferences.spacing;

            }

            button.classList.toggle("active", active);

            button.setAttribute("aria-pressed", active);

        });

}


// 22. Update and Save Preferences

function updateReaderPreferences() {

    applyReaderPreferences();
    saveReaderPreferences();

}


// 23. Settings Panel

function toggleReaderSettings(force) {

    const open = typeof force === "boolean"
        ? force
        : readerSettings.hidden;

    readerSettings.hidden = !open;

    settingsButton.setAttribute(
        "aria-expanded",
        String(open)
    );

}


// 24. Reset Reading Preferences

function resetReaderPreferences() {

    readerPreferences = { ...defaultPreferences };

    updateReaderPreferences();

}


// 25. Error Handling

function displayReaderError(message) {

    readerLoading.hidden = true;
    readerArticle.hidden = true;
    readerError.hidden = false;

    document.getElementById(
        "reader-error-message"
    ).textContent = message;

}


// 26. Reader Event Listeners

function initialiseReaderEvents() {

    settingsButton.addEventListener("click", () => {

        toggleReaderSettings();

    });

    document.getElementById("close-reader-settings")
        .addEventListener("click", () => {

            toggleReaderSettings(false);
            settingsButton.focus();

        });

    document.getElementById("increase-font")
        .addEventListener("click", () => {

            readerPreferences.fontSize = Math.min(
                32,
                readerPreferences.fontSize + 2
            );

            updateReaderPreferences();

        });

    document.getElementById("decrease-font")
        .addEventListener("click", () => {

            readerPreferences.fontSize = Math.max(
                16,
                readerPreferences.fontSize - 2
            );

            updateReaderPreferences();

        });

    document.querySelectorAll(".reader-option")
        .forEach(button => {

            button.addEventListener("click", () => {

                if (button.dataset.font) {

                    readerPreferences.font = button.dataset.font;

                }

                if (button.dataset.width) {

                    readerPreferences.width = button.dataset.width;

                }

                if (button.dataset.spacing) {

                    readerPreferences.spacing = button.dataset.spacing;

                }

                updateReaderPreferences();

            });

        });

    document.getElementById("reset-reader-settings")
        .addEventListener("click", resetReaderPreferences);

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            !readerSettings.hidden
        ) {

            toggleReaderSettings(false);
            settingsButton.focus();

        }

    });

    document.addEventListener("click", event => {

        if (
            !readerSettings.hidden &&
            !readerSettings.contains(event.target) &&
            !settingsButton.contains(event.target)
        ) {

            toggleReaderSettings(false);

        }

    });

    window.addEventListener(
        "scroll",
        updateReadingProgress,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        updateReadingProgress
    );

    if (document.fonts) {

        document.fonts.ready.then(updateReadingProgress);

    }

    if (typeof ResizeObserver !== "undefined") {

        const observer = new ResizeObserver(
            updateReadingProgress
        );

        observer.observe(readerContent);

    }

    backToTop.addEventListener("click", () => {

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "auto" : "smooth"
        });

    });

}


// 27. Initialise Reader

function initialiseReader() {

    loadReaderPreferences();

    applyReaderPreferences();

    initialiseReaderEvents();

    loadReader();

}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initialiseReader
    );

} else {

    initialiseReader();

}
