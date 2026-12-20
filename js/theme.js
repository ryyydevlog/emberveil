
// ==============================
// EMBERVEIL — THEME CONTROLLER
// ==============================

const availableThemes = [
    "default",
    "shykii",
    "lurima"
];


// Apply Theme

function setTheme(theme, save = false) {

    if (!availableThemes.includes(theme)) {
        theme = "default";
    }

    document.documentElement.dataset.theme = theme;

    if (save) {

        try {
            localStorage.setItem("emberveil-theme", theme);
        } catch (error) {
            console.warn("Unable to save theme preference.");
        }

    }

    updateThemeButtons(theme);

}


// Update Theme Buttons

function updateThemeButtons(theme) {

    document.querySelectorAll("[data-set-theme]")
        .forEach(button => {

            const active = button.dataset.setTheme === theme;

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

}


// Detect Theme From URL

function detectTheme() {

    const params = new URLSearchParams(window.location.search);

    const author = params.get("author");

    if (author === "shykii" || author === "lurima") {
        return author;
    }

    const currentPage = window.location.pathname
        .split("/")
        .pop();

    if (currentPage === "authors.html") {
        return "shykii";
    }

    try {

        const savedTheme = localStorage.getItem(
            "emberveil-theme"
        );

        if (availableThemes.includes(savedTheme)) {
            return savedTheme;
        }

    } catch (error) {
        console.warn("Theme preference unavailable.");
    }

    return "default";

}


// Apply Theme Immediately

setTheme(detectTheme());


// Theme Button Events

document.addEventListener("DOMContentLoaded", () => {

    updateThemeButtons(
        document.documentElement.dataset.theme
    );

    document.querySelectorAll("[data-set-theme]")
        .forEach(button => {

            button.addEventListener("click", () => {

                setTheme(button.dataset.setTheme, true);

            });

        });

});
