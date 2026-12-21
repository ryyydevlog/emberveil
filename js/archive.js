
// ========================================
// EMBERVEIL — ARCHIVE SYSTEM
// ========================================


// 01. Archive Configuration

let allWorks = [];
let activeFormat = "all";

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
    draft: "Draft",
    ongoing: "Ongoing",
    completed: "Completed",
    "in-development": "In Development",
    upcoming: "Coming Soon",
    hiatus: "On Hiatus"
};


// 02. DOM Elements

const archiveGrid = document.getElementById("archive-grid");
const archiveEmpty = document.getElementById("archive-empty");
const searchInput = document.getElementById("archive-search");
const authorFilter = document.getElementById("author-filter");
const sortFilter = document.getElementById("sort-filter");
const resultCount = document.getElementById("archive-result-count");
const formatButtons = document.querySelectorAll(".format-filter");


// 03. Load Literary Works

async function loadWorks() {

    try {

        const response = await fetch("data/works.json", {
            cache: "no-cache"
        });

        if (!response.ok) {
            throw new Error("Unable to load literary works.");
        }

        const works = await response.json();

        if (!Array.isArray(works)) {
            throw new Error("Invalid literary database.");
        }

        // Only display works intended for public viewing.
        allWorks = works.filter(work =>
            work.status !== "draft" &&
            work.visibility !== "private"
        );

        updateStatistics();
        applyFilters();

    } catch (error) {

        console.error("Archive Error:", error);

        archiveGrid.replaceChildren();

        const message = document.createElement("div");
        message.className = "archive-loading";

        const text = document.createElement("p");
        text.textContent = "The collection is currently unavailable.";

        message.appendChild(text);
        archiveGrid.appendChild(message);

        resultCount.textContent = "Unable to load collection.";

    }

}


// 04. Archive Statistics

function updateStatistics() {

    const totalWorks = allWorks.length;

    const totalNovels = allWorks.filter(
        work => work.type === "novel"
    ).length;

    const totalProse = allWorks.filter(
        work => work.type === "prose-poetry"
    ).length;

    const totalCollaborations = allWorks.filter(
        work => work.collaboration
    ).length;

    document.getElementById("total-works").textContent =
        formatNumber(totalWorks);

    document.getElementById("total-novels").textContent =
        formatNumber(totalNovels);

    document.getElementById("total-prose").textContent =
        formatNumber(totalProse);

    document.getElementById("total-collaborations").textContent =
        formatNumber(totalCollaborations);

}


function formatNumber(number) {

    return String(number).padStart(2, "0");

}


// 05. Author Formatting

function getAuthorNames(work) {

    return (work.authors || [])
        .map(author => authorNames[author] || author)
        .join(" & ");

}


// 06. Work Formatting

function getFormatName(type) {

    return formatNames[type] || "Literary Work";

}


function getStatusName(status) {

    return statusNames[status] || "Unspecified";

}


function getWorkTheme(work) {

    if (work.collaboration) {
        return "default";
    }

    const theme = work.theme || work.authors?.[0];

    if (["default", "shykii", "lurima"].includes(theme)) {
        return theme;
    }

    return "default";

}


// 07. Work Icons

function getWorkIcon(type) {

    const icons = {
        novel: "❖",
        "prose-poetry": "✦",
        "short-story": "◇",
        poetry: "✧",
        essay: "§",
        worldbuilding: "◈"
    };

    return icons[type] || "✦";

}


// 08. Create Literary Card

function createWorkCard(work) {

    const card = document.createElement("article");

    card.className = "work-card";
    card.dataset.workTheme = getWorkTheme(work);
    card.dataset.workId = work.id;


    // Card Header

    const header = document.createElement("div");
    header.className = "work-card-header";

    const type = document.createElement("span");
    type.className = "work-type";

    type.textContent = getFormatName(work.type);

    if (work.collaboration) {
        type.textContent += " / Collaboration";
    }

    const icon = document.createElement("span");
    icon.className = "work-icon";
    icon.textContent = getWorkIcon(work.type);
    icon.setAttribute("aria-hidden", "true");

    header.append(type, icon);
    card.appendChild(header);


    // Optional Cover Artwork

    if (work.cover) {

        const cover = document.createElement("div");
        cover.className = "work-cover";

        const image = document.createElement("img");

        image.src = work.cover;
        image.alt = work.title + " cover artwork";
        image.loading = "lazy";

        image.addEventListener("error", () => {
            cover.remove();
        });

        cover.appendChild(image);
        card.appendChild(cover);

    }


    // Work Title

    const title = document.createElement("h3");

    title.className = "work-card-title";
    title.textContent = work.title;

    card.appendChild(title);


    // Authors

    const authors = document.createElement("p");

    authors.className = "work-authors";
    authors.textContent = "By " + getAuthorNames(work);

    card.appendChild(authors);


    // Description

    const description = document.createElement("p");

    description.className = "work-description";

    description.textContent =
        work.description ||
        "A literary work currently taking shape within Emberveil.";

    card.appendChild(description);


    // Genres and Tags

    const tags = [
        ...new Set([
            ...(work.genres || []),
            ...(work.tags || [])
        ])
    ];

    if (tags.length > 0) {

        const tagContainer = document.createElement("div");
        tagContainer.className = "work-tags";

        tags.forEach(tag => {

            const tagElement = document.createElement("span");

            tagElement.className = "work-tag";
            tagElement.textContent = tag;

            tagContainer.appendChild(tagElement);

        });

        card.appendChild(tagContainer);

    }


    // Card Footer

    const footer = document.createElement("div");
    footer.className = "work-card-footer";

    const status = document.createElement("span");

    status.className = "work-status";
    status.textContent = getStatusName(work.status);


    // Reading Link

    const link = document.createElement("a");
    link.className = "work-link";

    const readable = [
        "published",
        "ongoing",
        "completed"
    ].includes(work.status);

    if (work.type === "novel") {

        link.href =
            "work.html?id=" + encodeURIComponent(work.id);

        link.textContent = "Explore Story →";

    } else if (readable && work.content) {

        link.href =
            "reader.html?id=" + encodeURIComponent(work.id);

        link.textContent = "Read Piece →";

    } else {

        link.textContent = "Coming Soon";
        link.setAttribute("aria-disabled", "true");

    }

    footer.append(status, link);
    card.appendChild(footer);

    return card;

}


// 09. Render Literary Collection

function renderWorks(works) {

    archiveGrid.replaceChildren();

    archiveEmpty.hidden = works.length !== 0;

    if (works.length === 0) {

        resultCount.textContent = "No literary works found.";

        return;

    }

    works.forEach(work => {

        const card = createWorkCard(work);

        archiveGrid.appendChild(card);

    });

    const label = works.length === 1
        ? "literary work"
        : "literary works";

    resultCount.textContent =
        `${works.length} ${label} found`;

}


// 10. Search System

function matchesSearch(work, searchTerm) {

    const searchableContent = [

        work.title,
        work.description,
        getAuthorNames(work),
        getFormatName(work.type),
        getStatusName(work.status),

        ...(work.genres || []),
        ...(work.tags || [])

    ].filter(Boolean).join(" ").toLowerCase();

    return searchableContent.includes(searchTerm);

}


// 11. Author Filtering

function matchesAuthor(work, selectedAuthor) {

    if (selectedAuthor === "all") {
        return true;
    }

    if (selectedAuthor === "collaboration") {
        return work.collaboration === true;
    }

    return (work.authors || []).includes(selectedAuthor);

}


// 12. Format Filtering

function matchesFormat(work) {

    if (activeFormat === "all") {
        return true;
    }

    return work.type === activeFormat;

}


// 13. Sorting System

function getWorkDate(work) {

    const value = Date.parse(
        work.publishedAt || work.updatedAt || ""
    );

    return Number.isNaN(value) ? null : value;

}


function compareDates(a, b, newestFirst) {

    const dateA = getWorkDate(a);
    const dateB = getWorkDate(b);

    if (dateA === null && dateB === null) {
        return a.title.localeCompare(b.title);
    }

    if (dateA === null) return 1;
    if (dateB === null) return -1;

    return newestFirst
        ? dateB - dateA
        : dateA - dateB;

}


function sortWorks(works) {

    const sorted = [...works];

    switch (sortFilter.value) {

        case "newest":

            sorted.sort((a, b) =>
                compareDates(a, b, true)
            );

            break;

        case "oldest":

            sorted.sort((a, b) =>
                compareDates(a, b, false)
            );

            break;

        case "alphabetical":

            sorted.sort((a, b) =>
                a.title.localeCompare(b.title)
            );

            break;

        case "featured":
        default:

            sorted.sort((a, b) =>
                Number(Boolean(b.featured)) -
                Number(Boolean(a.featured))
            );

            break;

    }

    return sorted;

}


// 14. Apply All Filters

function applyFilters() {

    const searchTerm =
        searchInput.value.trim().toLowerCase();

    const selectedAuthor = authorFilter.value;

    const filteredWorks = allWorks.filter(work => {

        return matchesSearch(work, searchTerm) &&
               matchesAuthor(work, selectedAuthor) &&
               matchesFormat(work);

    });

    renderWorks(sortWorks(filteredWorks));

}


// 15. Update Format Buttons

function updateFormatButtons() {

    formatButtons.forEach(button => {

        const active =
            button.dataset.format === activeFormat;

        button.classList.toggle("active", active);

        button.setAttribute("aria-pressed", active);

    });

}


// 16. Reset Filters

function resetFilters() {

    searchInput.value = "";
    authorFilter.value = "all";
    sortFilter.value = "featured";

    activeFormat = "all";

    updateFormatButtons();
    applyFilters();

}


// 17. Event Listeners

function initialiseArchive() {

    searchInput.addEventListener("input", applyFilters);

    authorFilter.addEventListener("change", applyFilters);

    sortFilter.addEventListener("change", applyFilters);

    formatButtons.forEach(button => {

        button.addEventListener("click", () => {

            activeFormat = button.dataset.format;

            updateFormatButtons();
            applyFilters();

        });

    });

    document.getElementById("reset-filters")
        .addEventListener("click", resetFilters);

    document.getElementById("empty-reset")
        .addEventListener("click", resetFilters);

    loadWorks();

}


// 18. Initialise System

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initialiseArchive
    );

} else {

    initialiseArchive();

}

function applyArchiveURLFilters() {

    const params = new URLSearchParams(
        window.location.search
    );

    const author = params.get("author");

    const allowedAuthors = [
        "all",
        "shykii",
        "lurima",
        "collaboration"
    ];

    if (allowedAuthors.includes(author)) {

        document.getElementById(
            "author-filter"
        ).value = author;

    }

}