
// =====================================
// EMBERVEIL — CHRONICLE
// =====================================


// 01. Release History

const releases = [

    {
        version: "1.1.0",

        title: "Beyond the Written Word",

        date: "December 2026",

        description:
            "Emberveil evolves beyond its original foundations, introducing a unified literary archive, immersive reading experiences and a dedicated space for every written world.",

        changes: {

            Features: [
                "Introduced the Archive, a unified collection of literary works.",
                "Added support for novels and prose poetry.",
                "Introduced the Universal Reader with Markdown rendering.",
                "Added adjustable typography, font size, reading width and line spacing.",
                "Introduced live reading progress, word count and estimated reading time.",
                "Added dedicated literary work details pages.",
                "Introduced automatic fallback cover artwork.",
                "Added dynamic chapter directories and chapter navigation.",
                "Introduced Author Collections.",
                "Added Ninth Veils as a collaborative literary project.",
                "Introduced The Things That Used to Annoy Me by Shykii."
            ],

            Improvements: [
                "Integrated the Archive into the main navigation.",
                "Improved navigation between authors, literary works and the reader.",
                "Expanded author-specific and collaborative theme support.",
                "Added persistent reading preferences using localStorage.",
                "Improved responsive layouts across the literary platform.",
                "Added search, author filtering, format filtering and sorting.",
                "Centralised literary information within works.json."
            ],

            Fixes: [
                "Standardised theme switcher attributes.",
                "Added fallback handling for missing cover artwork.",
                "Added loading, error and empty collection states.",
                "Excluded draft works from public collection listings.",
                "Added publication validation before opening literary content."
            ]

        }

    },

    {
        version: "1.0.1",

        title: "Refining the Embers",

        date: "December 2026",

        description:
            "A refinement of Emberveil's original foundation.",

        changes: {}

    },

    {
        version: "1.0.0",

        title: "The First Ember",

        date: "December 2026",

        description:
            "The beginning of Emberveil. Two distinct voices united within a shared literary sanctuary.",

        changes: {

            Features: [
                "Official Emberveil homepage",
                "Shykii and Lurima author profiles",
                "Crimson, Amber and Emberveil themes",
                "Author biographies and writing philosophies",
                "Author profile pictures",
                "Discord and GitHub connections",
                "Ambient ember particles",
                "Responsive website foundation",
                "GitHub Pages deployment"
            ]

        }

    }

];


// 02. Format Version

function formatVersion(version) {

    return String(version).replace(/^v+/i, "");

}


// 03. Update Development Status

function updateChronicleStatus() {

    const currentVersion = document.getElementById(
        "current-version"
    );

    const releaseCount = document.getElementById(
        "release-count"
    );

    if (currentVersion) {

        currentVersion.textContent = releases.length
            ? `v${formatVersion(releases[0].version)}`
            : "—";

    }

    if (releaseCount) {

        releaseCount.textContent =
            String(releases.length).padStart(2, "0");

    }

}


// 04. Display Release History

function displayReleases() {

    const timeline = document.getElementById(
        "chronicle-timeline"
    );

    if (!timeline) {

        return;

    }

    timeline.replaceChildren();

    releases.forEach((release, index) => {

        const entry = document.createElement("article");

        entry.className = "release-entry";

        if (index === 0) {

            entry.classList.add("latest");

        }


        // Release Metadata

        const meta = document.createElement("div");

        meta.className = "release-meta";

        const version = document.createElement("span");

        version.className = "release-version";

        version.textContent =
            `Version ${formatVersion(release.version)}`;

        meta.appendChild(version);


        // Latest Release Badge

        if (index === 0) {

            const badge = document.createElement("span");

            badge.className = "release-badge";

            badge.textContent = "Latest";

            meta.appendChild(badge);

        }


        // Release Title

        const title = document.createElement("h3");

        title.className = "release-title";

        title.textContent = release.title;


        // Release Date

        const date = document.createElement("p");

        date.className = "release-date";

        date.textContent = release.date;


        // Release Description

        const description = document.createElement("p");

        description.className = "release-description";

        description.textContent = release.description;


        // Release Changes

        const changes = document.createElement("div");

        changes.className = "release-changes";


        // Support Both Release Formats

        const releaseChanges = release.changes || {

            Features: release.features || [],

            Improvements: release.improvements || [],

            Fixes: release.fixes || []

        };


        Object.entries(releaseChanges).forEach(
            ([category, items]) => {

                if (!Array.isArray(items) || items.length === 0) {

                    return;

                }


                // Change Group

                const group = document.createElement("div");

                group.className = "change-group";


                // Category Heading

                const heading = document.createElement("h4");

                heading.className = "change-heading";

                heading.textContent = category;


                // Change List

                const list = document.createElement("ul");

                list.className = "change-list";


                items.forEach(item => {

                    const listItem = document.createElement("li");

                    listItem.textContent = item;

                    list.appendChild(listItem);

                });


                group.append(
                    heading,
                    list
                );

                changes.appendChild(group);

            }
        );


        // Assemble Release Entry

        entry.append(
            meta,
            title,
            date,
            description
        );

        if (changes.childElementCount > 0) {

            entry.appendChild(changes);

        }

        timeline.appendChild(entry);

    });

}


// 05. Initialise Chronicle

function initialiseChronicle() {

    updateChronicleStatus();

    displayReleases();

}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initialiseChronicle
    );

} else {

    initialiseChronicle();

}
