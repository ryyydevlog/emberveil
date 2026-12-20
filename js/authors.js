
// =====================================
// EMBERVEIL — AUTHOR CONTROLLER
// =====================================


// 01. Get Selected Author

function getSelectedAuthor() {

    const params = new URLSearchParams(
        window.location.search
    );

    return params.get("author") === "lurima"
        ? "lurima"
        : "shykii";

}


// 02. Set Text Content

function setAuthorText(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value ?? "";
    }

}


// 03. Load Author Data

async function loadAuthor() {

    const authorId = getSelectedAuthor();

    let authors;

    try {

        const response = await fetch(
            "data/authors.json",
            { cache: "no-cache" }
        );

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        authors = await response.json();

        if (!authors[authorId]) {
            throw new Error("Author not found.");
        }

    } catch (error) {

        console.error("Author loading error:", error);

        setAuthorText("author-name", "Author unavailable");

        setAuthorText(
            "author-bio",
            "Unable to load author information."
        );

        return;

    }

    displayAuthor(authors[authorId], authorId, authors);

}


// 04. Display Author Information

function displayAuthor(author, authorId, authors) {

    document.title = `${author.name} | Emberveil`;

    document.body.dataset.author = authorId;

    if (typeof setTheme === "function") {
        setTheme(author.theme || authorId);
    }

    setAuthorText("author-name", author.name);

    setAuthorText("author-title", author.title);

    setAuthorText("author-role", author.role);

    setAuthorText("author-bio", author.bio);

    setAuthorText(
        "author-quote",
        author.quote ? `“${author.quote}”` : ""
    );

    setAuthorText(
        "author-philosophy",
        author.philosophy
    );

    setAuthorText(
        "author-signature",
        `— ${author.name}`
    );


    // Load each section independently

    const sections = [

        ["Avatar", () => displayAvatar(author)],

        ["Genres", () => displayGenres(author.genres)],

        ["Specialties", () => displaySpecialties(author.specialties)],

        ["Author Tabs", () => updateAuthorTabs(authorId)],

        ["Other Author", () => displayOtherAuthor(authorId, authors)],

        ["Social Links", () => displaySocials(author.socials)]

    ];

    sections.forEach(([name, render]) => {

        try {

            render();

        } catch (error) {

            console.warn(`${name} section error:`, error);

        }

    });

}


// 05. Profile Picture

function displayAvatar(author) {

    const avatar = document.getElementById("author-avatar");

    if (!avatar) {
        return;
    }

    avatar.replaceChildren();

    const initial = document.createElement("span");

    initial.textContent =
        author.initial || author.name.charAt(0);

    avatar.appendChild(initial);

    if (!author.avatar) {
        return;
    }

    const image = document.createElement("img");

    image.alt = `${author.name}'s profile picture`;

    image.onload = () => {

        avatar.replaceChildren(image);

    };

    image.onerror = () => {

        console.warn(
            "Profile picture not found:",
            author.avatar
        );

    };

    image.src = author.avatar;

}


// 06. Writing Genres

function displayGenres(genres) {

    const container = document.getElementById("author-genres");

    if (!container) {
        return;
    }

    container.replaceChildren();

    if (!Array.isArray(genres)) {
        return;
    }

    genres.forEach(genre => {

        const tag = document.createElement("span");

        tag.className = "genre-tag";

        tag.textContent = genre;

        container.appendChild(tag);

    });

}


// 07. Writing Specialties

function displaySpecialties(specialties) {

    const grid = document.getElementById("author-specialties");

    if (!grid) {
        return;
    }

    grid.replaceChildren();

    if (!Array.isArray(specialties)) {
        return;
    }

    specialties.forEach((specialty, index) => {

        if (!specialty || typeof specialty !== "object") {
            return;
        }

        const card = document.createElement("article");

        card.className = "specialty-card";


        const number = document.createElement("span");

        number.className = "specialty-number";

        number.textContent = String(index + 1).padStart(2, "0");


        const title = document.createElement("h3");

        title.textContent = specialty.title || "";


        const description = document.createElement("p");

        description.textContent = specialty.description || "";


        card.append(number, title, description);

        grid.appendChild(card);

    });

}


// 08. Author Selection Tabs

function updateAuthorTabs(authorId) {

    const tabs = document.querySelectorAll("[data-author-tab]");

    tabs.forEach(tab => {

        const active = tab.dataset.authorTab === authorId;

        tab.classList.toggle("active", active);

        if (active) {

            tab.setAttribute("aria-current", "page");

        } else {

            tab.removeAttribute("aria-current");

        }

    });

}


// 09. Other Author Card

function displayOtherAuthor(authorId, authors) {

    const otherId =
        authorId === "shykii" ? "lurima" : "shykii";

    const otherAuthor = authors[otherId];

    const link = document.getElementById("other-author-link");

    if (!link || !otherAuthor) {
        return;
    }

    link.href = `authors.html?author=${otherId}`;

    link.dataset.author = otherId;

    setAuthorText(
        "other-author-name",
        otherAuthor.name
    );

    setAuthorText(
        "other-author-title",
        otherAuthor.title
    );

}


// 10. Social Links

function displaySocials(socials) {

    const container = document.getElementById("author-socials");

    const section = document.getElementById("connections-section");

    if (!container || !section) {
        return;
    }

    container.replaceChildren();

    section.hidden = true;

    const platforms = ["Discord", "GitHub"];

    platforms.forEach(platform => {

        const url = socials?.[platform];

        if (typeof url !== "string" || !url.trim()) {
            return;
        }

        let parsedURL;

        try {

            parsedURL = new URL(url);

            if (parsedURL.protocol !== "https:") {
                return;
            }

        } catch {

            return;

        }


        const link = document.createElement("a");

        link.className = "social-card";

        link.href = parsedURL.href;

        link.target = "_blank";

        link.rel = "noopener noreferrer";


        const name = document.createElement("span");

        name.className = "social-name";

        name.textContent = platform;


        const arrow = document.createElement("span");

        arrow.className = "social-arrow";

        arrow.textContent = "↗";

        arrow.setAttribute("aria-hidden", "true");


        link.append(name, arrow);

        container.appendChild(link);

    });

    section.hidden = container.children.length === 0;

}


// 11. Initialise Page

document.addEventListener("DOMContentLoaded", loadAuthor);
