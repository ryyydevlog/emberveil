
// ========================================
// EMBERVEIL — WORK DETAILS ENGINE
// ========================================

(() => {

    // 01. Configuration

    let currentWork = null;
    let publishedChapters = [];
    let authorDatabase = {};

    const authorNames = {
        shykii: "Shykii",
        lurima: "Lurima"
    };

    const formatNames = {
        novel: "Novel",
        "prose-poetry": "Prose Poetry",
        "short-story": "Short Story",
        poetry: "Poetry",
        essay: "Essay",
        worldbuilding: "Worldbuilding"
    };

    const statusNames = {
        published: "Published",
        ongoing: "Ongoing",
        completed: "Completed",
        "in-development": "In Development",
        upcoming: "Coming Soon",
        hiatus: "On Hiatus"
    };

    const languageNames = {
        en: "English",
        ms: "Malay",
        id: "Indonesian",
        ja: "Japanese"
    };


    // 02. DOM Helpers

    function getElement(id) {

        return document.getElementById(id);

    }


    function setText(id, value) {

        getElement(id).textContent = value;

    }


    function createElement(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;

    }


    // 03. Load JSON Database

    async function loadJSON(path) {

        const response = await fetch(path, {
            cache: "no-cache"
        });

        if (!response.ok) {

            throw new Error("Unable to load " + path);

        }

        return await response.json();

    }


    // 04. Get Selected Work

    function getWorkId() {

        const params = new URLSearchParams(
            window.location.search
        );

        return params.get("id");

    }


    // 05. Publication Validation

    function isWorkVisible(work) {

        return work.status !== "draft" &&
               work.visibility !== "private";

    }


    function isWorkReadable(work) {

        return [
            "published",
            "ongoing",
            "completed"
        ].includes(work.status);

    }


    // 06. Load Work Details

    async function loadWork() {

        try {

            const workId = getWorkId();

            if (!workId) {

                throw new Error(
                    "No literary work was selected."
                );

            }

            const works = await loadJSON(
                "data/works.json"
            );

            if (!Array.isArray(works)) {

                throw new Error(
                    "Invalid literary database."
                );

            }

            currentWork = works.find(
                work => work.id === workId
            );

            if (!currentWork || !isWorkVisible(currentWork)) {

                throw new Error(
                    "This literary work is unavailable."
                );

            }

            // Author information is optional.

            try {

                authorDatabase = await loadJSON(
                    "data/authors.json"
                ) || {};

            } catch (error) {

                console.warn(
                    "Author database unavailable:",
                    error
                );

                authorDatabase = {};

            }

            publishedChapters =
                getPublishedChapters(currentWork);

            applyWorkTheme();

            displayWorkInformation();
            displayCover();
            displayAuthorCredits();
            displayGenres();
            displayStatistics();
            displaySynopsis();
            displayAuthors();
            displayReadingActions();
            renderChapterDirectory();

            document.title =
                currentWork.title + " | Emberveil";

            getElement("work-loading").hidden = true;
            getElement("work-error").hidden = true;
            getElement("work-details").hidden = false;

        } catch (error) {

            console.error("Work Details Error:", error);

            displayError(error.message);

        }

    }


    // 07. Author Formatting

    function getAuthorName(authorId) {

        return authorDatabase[authorId]?.name ||
               authorNames[authorId] ||
               authorId;

    }


    function getAuthorNames() {

        return (currentWork.authors || [])
            .map(getAuthorName)
            .join(" & ");

    }


    function createAuthorURL(authorId) {

        return "authors.html?author=" +
            encodeURIComponent(authorId);

    }


    // 08. Automatic Work Theme

    function applyWorkTheme() {

        let theme = currentWork.collaboration
            ? "default"
            : currentWork.theme ||
              currentWork.authors?.[0] ||
              "default";

        if (
            !["default", "shykii", "lurima"]
                .includes(theme)
        ) {

            theme = "default";

        }

        if (typeof setTheme === "function") {

            setTheme(theme, false);

        } else {

            document.documentElement.dataset.theme =
                theme;

        }

    }


    // 09. Main Work Information

    function displayWorkInformation() {

        const format =
            formatNames[currentWork.type] ||
            "Literary Work";

        setText(
            "work-type",
            currentWork.collaboration
                ? format + " / Collaboration"
                : format
        );

        setText(
            "work-title",
            currentWork.title
        );

        setText(
            "work-description",
            currentWork.description ||
            "A literary world currently taking shape within Emberveil."
        );

        const status = getElement("work-status");

        status.textContent =
            statusNames[currentWork.status] ||
            "Unspecified";

        status.dataset.status = currentWork.status;

        setText(
            "work-language",
            languageNames[currentWork.language] ||
            currentWork.language ||
            "Unspecified Language"
        );

        const count = publishedChapters.length;

        setText(
            "work-chapter-count",
            count + (count === 1 ? " Chapter" : " Chapters")
        );

    }


    // 10. Cover Artwork

    function displayCover() {

        const image = getElement("work-cover-image");

        const placeholder = getElement(
            "work-cover-placeholder"
        );

        setText(
            "cover-title",
            currentWork.title
        );

        setText(
            "cover-authors",
            getAuthorNames()
        );

        image.hidden = true;
        placeholder.hidden = false;

        if (!currentWork.cover) {

            return;

        }

        image.alt = currentWork.title + " cover artwork";

        image.addEventListener("load", () => {

            image.hidden = false;
            placeholder.hidden = true;

        }, { once: true });

        image.addEventListener("error", () => {

            image.hidden = true;
            placeholder.hidden = false;

        }, { once: true });

        image.src = currentWork.cover;

    }


    // 11. Collaborative Author Credits

    function displayAuthorCredits() {

        const container = getElement(
            "work-author-credits"
        );

        container.replaceChildren();

        const authors = currentWork.authors || [];

        authors.forEach((authorId, index) => {

            if (index > 0) {

                const separator = createElement(
                    "span",
                    "work-author-separator",
                    "×"
                );

                container.appendChild(separator);

            }

            const link = createElement(
                "a",
                "work-author-credit",
                getAuthorName(authorId)
            );

            link.dataset.author = authorId;
            link.href = createAuthorURL(authorId);

            container.appendChild(link);

        });

    }


    // 12. Genres and Tags

    function displayGenres() {

        const container = getElement("work-genres");

        container.replaceChildren();

        const genres = [
            ...new Set([
                ...(currentWork.genres || []),
                ...(currentWork.tags || [])
            ])
        ];

        genres.forEach(genre => {

            const tag = createElement(
                "span",
                "work-genre",
                genre
            );

            container.appendChild(tag);

        });

    }


    // 13. Date Formatting

    function formatDate(value) {

        if (!value) {

            return "—";

        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {

            return "—";

        }

        return date.toLocaleDateString("en-GB", {

            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC"

        });

    }


    // 14. Work Statistics

    function displayStatistics() {

        setText(
            "stat-chapters",
            String(publishedChapters.length)
                .padStart(2, "0")
        );

        setText(
            "stat-authors",
            String((currentWork.authors || []).length)
                .padStart(2, "0")
        );

        setText(
            "stat-published",
            formatDate(currentWork.publishedAt)
        );

        setText(
            "stat-updated",
            formatDate(currentWork.updatedAt)
        );

    }


    // 15. Work Synopsis

    function displaySynopsis() {

        const container = getElement("work-synopsis");

        container.replaceChildren();

        const synopsis = currentWork.synopsis ||
                         currentWork.description;

        if (!synopsis || !synopsis.trim()) {

            container.classList.add("is-placeholder");

            container.appendChild(

                createElement(
                    "p",
                    "",
                    "The official synopsis has yet to be unveiled."
                )

            );

            return;

        }

        container.classList.remove("is-placeholder");

        const paragraphs = synopsis
            .split(/\r?\n\s*\r?\n/)
            .filter(paragraph => paragraph.trim());

        paragraphs.forEach(paragraph => {

            container.appendChild(

                createElement(
                    "p",
                    "",
                    paragraph.trim()
                )

            );

        });

    }


    // 16. Create Author Card

    function createAuthorCard(authorId) {

        const author = authorDatabase[authorId] || {};

        const name = getAuthorName(authorId);

        const card = createElement(
            "a",
            "work-author-card"
        );

        card.href = createAuthorURL(authorId);
        card.dataset.author = authorId;


        // Avatar

        const avatar = createElement(
            "div",
            "work-author-avatar"
        );

        const initial = createElement(
            "span",
            "work-author-initial",
            author.initial || name.charAt(0)
        );

        avatar.appendChild(initial);

        if (author.avatar) {

            const image = document.createElement("img");

            image.alt = name;
            image.loading = "lazy";
            image.hidden = true;

            image.addEventListener("load", () => {

                initial.hidden = true;
                image.hidden = false;

            }, { once: true });

            image.addEventListener("error", () => {

                image.remove();
                initial.hidden = false;

            }, { once: true });

            avatar.appendChild(image);

            image.src = author.avatar;

        }


        // Author Information

        const information = createElement(
            "div",
            "work-author-information"
        );

        const heading = createElement(
            "h3",
            "",
            name
        );

        const title = createElement(
            "p",
            "",
            author.title || "Emberveil Author"
        );

        const profile = createElement(
            "span",
            "work-author-profile-link",
            "View Author Profile →"
        );

        information.append(
            heading,
            title,
            profile
        );

        card.append(
            avatar,
            information
        );

        return card;

    }


    // 17. Display Authors

    function displayAuthors() {

        const container = getElement(
            "work-authors-grid"
        );

        container.replaceChildren();

        (currentWork.authors || [])
            .forEach(authorId => {

                container.appendChild(
                    createAuthorCard(authorId)
                );

            });

    }


    // 18. Published Chapter Filtering

    function getPublishedChapters(work) {

        if (!isWorkReadable(work)) {

            return [];

        }

        return (work.chapters || []).filter(chapter =>

            chapter.status === "published" &&
            chapter.visibility !== "private" &&
            Boolean(chapter.content)

        );

    }


    // 19. Reader URL Generation

    function createReaderURL(chapter = null) {

        const params = new URLSearchParams({

            id: currentWork.id

        });

        if (chapter) {

            params.set(
                "chapter",
                String(chapter.id)
            );

        }

        return "reader.html?" + params.toString();

    }


    // 20. Reading Actions

    function displayReadingActions() {

        const startButton = getElement("start-reading");

        const unavailableButton = getElement(
            "reading-unavailable"
        );

        const viewChapters = getElement("view-chapters");

        startButton.hidden = true;
        unavailableButton.hidden = true;

        const isNovel = currentWork.type === "novel";

        viewChapters.hidden = !isNovel;

        if (!isNovel) {

            getElement("chapter-directory").hidden = true;

            getElement("work-chapter-count").hidden = true;

        }

        if (isNovel && publishedChapters.length > 0) {

            startButton.href = createReaderURL(
                publishedChapters[0]
            );

            startButton.textContent = "Start Reading →";

            startButton.hidden = false;

        } else if (

            !isNovel &&
            isWorkReadable(currentWork) &&
            currentWork.content

        ) {

            startButton.href = createReaderURL();

            startButton.textContent = "Read Piece →";

            startButton.hidden = false;

        } else {

            unavailableButton.hidden = false;

        }

    }


    // 21. Chapter Number Formatting

    function getChapterNumber(chapter, index) {

        const id = String(chapter.id);

        if (id.toLowerCase() === "prologue") {

            return "00";

        }

        if (id.toLowerCase() === "epilogue") {

            return "✦";

        }

        if (/^\d+$/.test(id)) {

            return id.padStart(2, "0");

        }

        return String(index + 1).padStart(2, "0");

    }


    // 22. Create Chapter Card

    function createChapterCard(chapter, index) {

        const card = createElement(
            "a",
            "chapter-card"
        );

        card.href = createReaderURL(chapter);


        // Chapter Number

        const number = createElement(
            "span",
            "chapter-number",
            getChapterNumber(chapter, index)
        );


        // Chapter Information

        const information = createElement(
            "div",
            "chapter-information"
        );

        const title = createElement(
            "h3",
            "",
            chapter.title || "Untitled Chapter"
        );

        const metadata = createElement(
            "div",
            "chapter-metadata"
        );

        metadata.appendChild(

            createElement(
                "span",
                "",
                "Published Chapter"
            )

        );

        if (chapter.publishedAt) {

            metadata.appendChild(

                createElement(
                    "span",
                    "",
                    "· " + formatDate(chapter.publishedAt)
                )

            );

        }

        if (Number.isFinite(chapter.wordCount)) {

            metadata.appendChild(

                createElement(
                    "span",
                    "",
                    "· " +
                    chapter.wordCount.toLocaleString() +
                    " words"
                )

            );

        }

        information.append(
            title,
            metadata
        );


        // Navigation Arrow

        const arrow = createElement(
            "span",
            "chapter-arrow",
            "→"
        );

        arrow.setAttribute("aria-hidden", "true");

        card.append(
            number,
            information,
            arrow
        );

        return card;

    }


    // 23. Render Chapter Directory

    function renderChapterDirectory() {

        const list = getElement("chapter-list");

        const empty = getElement("chapter-empty");

        const controls = getElement("chapter-controls");

        const sort = getElement("chapter-sort");

        list.replaceChildren();

        if (publishedChapters.length === 0) {

            empty.hidden = false;
            controls.hidden = true;

            return;

        }

        empty.hidden = true;
        controls.hidden = false;

        const chapters = publishedChapters.map(
            (chapter, index) => ({
                chapter,
                index
            })
        );

        if (sort.value === "descending") {

            chapters.reverse();

        }

        chapters.forEach(item => {

            list.appendChild(

                createChapterCard(
                    item.chapter,
                    item.index
                )

            );

        });

        const count = chapters.length;

        setText(
            "chapter-result-count",
            count + (count === 1 ? " chapter" : " chapters")
        );

    }


    // 24. Error Handling

    function displayError(message) {

        getElement("work-loading").hidden = true;
        getElement("work-details").hidden = true;
        getElement("work-error").hidden = false;

        setText(
            "work-error-message",
            message
        );

    }


    // 25. Event Listeners

    function initialiseEvents() {

        getElement("chapter-sort")
            .addEventListener(
                "change",
                renderChapterDirectory
            );

    }


    // 26. Initialise Work Details

    function initialiseWork() {

        initialiseEvents();

        loadWork();

    }


    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initialiseWork
        );

    } else {

        initialiseWork();

    }

})();
