
// =====================================
// EMBERVEIL — AUTHOR CONTROLLER
// =====================================


// 01. Get Selected Author

function getSelectedAuthor() {

    const params = new URLSearchParams(
        window.location.search
    );

    const author = params.get("author");

    return author === "lurima" ? "lurima" : "shykii";

}


// 02. Set Text Content

function setAuthorText(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value || "";
    }

}


// 03. Load Author Data

async function loadAuthor() {

    const authorId = getSelectedAuthor();

    try {

        const response = await fetch("data/authors.json");

        if (!response.ok) {
            throw new Error("Unable to load authors.json");
        }

        const authors = await response.json();

        const author = authors[authorId];

        if (!author) {
            throw new Error("Author does not exist.");
        }

        displayAuthor(author, authorId, authors);

    } catch (error) {

        console.error("Author loading error:", error);

        setAuthorText("author-name", "Author unavailable");

        setAuthorText(
            "author-bio",
            "Unable to load author information. Please refresh the page."
        );

    }

}


// 04. Display Author

function displayAuthor(author, authorId, authors) {

    document.title = `${author.name} | Emberveil`;

    document.body.dataset.author = authorId;

    setTheme(author.theme);


    // Author Information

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


    // Additional Information

    displayAvatar(author);

    displayGenres(author.genres || []);

    displaySpecialties(author.specialties || []);

    updateAuthorTabs(authorId);

    displayOtherAuthor(authorId, authors);

}


// 05. Profile Picture

function displayAvatar(author) {

    const avatar = document.getElementById("author-avatar");

    avatar.replaceChildren();

    const initial = document.createElement("span");

    initial.textContent = author.initial;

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
            `Profile picture not found: ${author.avatar}`
        );

    };

    image.src = author.avatar;

}


// 06. Writing Genres

function displayGenres(genres) {

    const genreList = document.getElementById("author-genres");

    genreList.replaceChildren();

    genres.forEach(genre => {

        const tag = document.createElement("span");

        tag.className = "genre-tag";

        tag.textContent = genre;

        genreList.appendChild(tag);

    });

}


// 07. Writing Specialties

function displaySpecialties(specialties) {
    displaySocials(author.socials || {});

    const grid = document.getElementById("author-specialties");

    grid.replaceChildren();

    specialties.forEach((specialty, index) => {

        const card = document.createElement("article");

        card.className = "specialty-card";


        const number = document.createElement("span");

        number.className = "specialty-number";

        number.textContent = String(index + 1).padStart(2, "0");


        const title = document.createElement("h3");

        title.textContent = specialty.title;


        const description = document.createElement("p");

        description.textContent = specialty.description;


        card.appendChild(number);

        card.appendChild(title);

        card.appendChild(description);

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

// Author Social Links

function displaySocials(socials) {

    const container = document.getElementById("author-socials");
    const section = document.getElementById("connections-section");

    if (!container || !section) {
        return;
    }

    container.replaceChildren();

    const platforms = ["Discord", "GitHub"];

    platforms.forEach(platform => {

        const url = socials?.[platform];

        if (!url) {
            return;
        }

        try {

            const parsedURL = new URL(url);

            if (parsedURL.protocol !== "https:") {
                return;
            }

        } catch {

            return;

        }

        const link = document.createElement("a");

        link.className = "social-card";
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const name = document.createElement("span");

        name.className = "social-name";
        name.textContent = platform;

        const arrow = document.createElement("span");

        arrow.className = "social-arrow";
        arrow.textContent = "↗";

        link.appendChild(name);
        link.appendChild(arrow);

        container.appendChild(link);

    });

    section.hidden = container.children.length === 0;

}



// 10. Initialise Page

document.addEventListener("DOMContentLoaded", loadAuthor);
