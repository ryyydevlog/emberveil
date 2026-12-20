
// =====================================
// EMBERVEIL — CHRONICLE
// =====================================


// 01. Release History

const releases = [

    {
        version: "1.0.1",

        title: "Refining the Embers",

        date: "December 2026",

        description:
            "A refinement of Emberveil's visual identity, accessibility and overall browsing experience.",

        changes: {

            Features: [
                "Author background artwork",
                "Emberveil Chronicle"
            ],

            Improvements: [
                "Introduced Cinzel brand typography",
                "Integrated favicon into the navigation logo",
                "Optimised desktop, tablet and mobile layouts",
                "Refined mobile and tablet navigation",
                "Improved ambient particle performance"
            ],

            Fixes: [
                "Improved author profile rendering",
                "Restored author navigation cards",
                "Improved optional social link handling"
            ]

        }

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


// 02. Update Development Status

function updateChronicleStatus() {

    document.getElementById("current-version").textContent =
        `v${releases[0].version}`;

    document.getElementById("release-count").textContent =
        String(releases.length).padStart(2, "0");

}


// 03. Display Release History

function displayReleases() {

    const timeline =
        document.getElementById("chronicle-timeline");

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

        version.textContent = `Version ${release.version}`;

        meta.appendChild(version);


        // Latest Release Badge

        if (index === 0) {

            const badge = document.createElement("span");

            badge.className = "release-badge";
            badge.textContent = "Latest";

            meta.appendChild(badge);

        }


        // Release Information

        const title = document.createElement("h3");

        title.className = "release-title";
        title.textContent = release.title;


        const date = document.createElement("p");

        date.className = "release-date";
        date.textContent = release.date;


        const description = document.createElement("p");

        description.className = "release-description";
        description.textContent = release.description;


        // Release Changes

        const changes = document.createElement("div");

        changes.className = "release-changes";


        Object.entries(release.changes).forEach(
            ([category, items]) => {

                const group = document.createElement("div");

                group.className = "change-group";


                const heading = document.createElement("h4");

                heading.className = "change-heading";
                heading.textContent = category;


                const list = document.createElement("ul");

                list.className = "change-list";


                items.forEach(item => {

                    const listItem =
                        document.createElement("li");

                    listItem.textContent = item;

                    list.appendChild(listItem);

                });


                group.append(heading, list);

                changes.appendChild(group);

            }
        );


        entry.append(
            meta,
            title,
            date,
            description,
            changes
        );

        timeline.appendChild(entry);

    });

}


// 04. Initialise Chronicle

document.addEventListener("DOMContentLoaded", () => {

    updateChronicleStatus();

    displayReleases();

});
