
// ========================================
// EMBERVEIL — AUTHOR COLLECTIONS
// ========================================

(() => {

    const authorNames = {
        shykii: "Shykii",
        lurima: "Lurima"
    };

    const formatNames = {
        novel: "Novel",
        "prose-poetry": "Prose Poetry",
        poetry: "Poetry",
        "short-story": "Short Story",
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


    // 01. Selected Author

    function getSelectedAuthor() {

        const params = new URLSearchParams(
            window.location.search
        );

        const author = params.get("author");

        return ["shykii", "lurima"].includes(author)
            ? author
            : "shykii";

    }


    // 02. Create HTML Element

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


    // 03. Format Author Names

    function getAuthorNames(work) {

        return (work.authors || [])
            .map(author => authorNames[author] || author)
            .join(" & ");

    }


    // 04. Work Visibility

    function isVisible(work) {

        return work.status !== "draft" &&
               work.visibility !== "private";

    }


    // 05. Reading Availability

    function isReadable(work) {

        return [
            "published",
            "ongoing",
            "completed"
        ].includes(work.status);

    }


    // 06. Create Literary Card

    function createLiteraryCard(work) {

        const card = createElement(
            "article",
            "author-literary-card"
        );

        card.dataset.workTheme = work.collaboration
            ? "default"
            : work.theme || work.authors?.[0] || "default";


        // Work Type

        const format = formatNames[work.type] ||
                       "Literary Work";

        const type = createElement(
            "span",
            "author-literary-type",
            work.collaboration
                ? format + " / Collaboration"
                : format
        );


        // Title

        const title = createElement(
            "h3",
            "author-literary-title",
            work.title
        );


        // Authors

        const authors = createElement(
            "p",
            "author-literary-authors",
            getAuthorNames(work)
        );


        // Description

        const description = createElement(
            "p",
            "author-literary-description",
            work.description ||
            "A literary world currently taking shape."
        );


        // Footer

        const footer = createElement(
            "div",
            "author-literary-footer"
        );


        // Publication Status

        const status = createElement(
            "span",
            "author-literary-status",
            statusNames[work.status] || "Unspecified"
        );


        // Work Link

        let link;

        if (work.type === "novel") {

            link = createElement(
                "a",
                "author-literary-link",
                "Explore Story →"
            );

            link.href =
                "work.html?id=" +
                encodeURIComponent(work.id);

        } else if (isReadable(work) && work.content) {

            link = createElement(
                "a",
                "author-literary-link",
                "Read Piece →"
            );

            link.href =
                "reader.html?id=" +
                encodeURIComponent(work.id);

        } else {

            link = createElement(
                "span",
                "author-literary-link",
                "Coming Soon"
            );

            link.setAttribute("aria-disabled", "true");

        }

        footer.append(status, link);

        card.append(
            type,
            title,
            authors,
            description,
            footer
        );

        return card;

    }


    // 07. Load Author Collection

    async function loadAuthorCollection() {

        const grid = document.getElementById(
            "author-collection-grid"
        );

        const empty = document.getElementById(
            "author-collection-empty"
        );

        const title = document.getElementById(
            "author-collection-title"
        );

        const archiveLink = document.getElementById(
            "author-archive-link"
        );

        const message = document.getElementById(
            "author-collection-message"
        );

        if (!grid || !empty || !title ||
            !archiveLink || !message) {

            return;

        }

        const author = getSelectedAuthor();

        title.textContent =
            "Works by " + authorNames[author] + ".";

        archiveLink.href =
            "archive.html?author=" +
            encodeURIComponent(author);

        try {

            const response = await fetch(
                "data/works.json",
                { cache: "no-cache" }
            );

            if (!response.ok) {

                throw new Error(
                    "Unable to load literary works."
                );

            }

            const works = await response.json();

            if (!Array.isArray(works)) {

                throw new Error(
                    "Invalid literary database."
                );

            }

            const collection = works.filter(work =>

                isVisible(work) &&
                (work.authors || []).includes(author)

            );

            collection.sort((a, b) =>

                Number(Boolean(b.featured)) -
                Number(Boolean(a.featured))

            );

            grid.replaceChildren();

            empty.hidden = collection.length !== 0;

            if (collection.length === 0) {

                return;

            }

            collection.forEach(work => {

                grid.appendChild(
                    createLiteraryCard(work)
                );

            });

        } catch (error) {

            console.error(
                "Author Collection Error:",
                error
            );

            grid.replaceChildren();

            empty.hidden = false;

            message.textContent =
                "The literary collection is temporarily unavailable.";

        }

    }


    // 08. Initialise Collection

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            loadAuthorCollection
        );

    } else {

        loadAuthorCollection();

    }

})();
