// =====================================
// EMBERVEIL — THEME CONTROLLER
// =====================================


// 01. Available Themes

const availableThemes = [
    "default",
    "shykii",
    "lurima"
];

const themeStorageKey = "emberveil-theme";


// 02. Get Button Theme

function getButtonTheme(button) {

    return button.dataset.setTheme
        || button.dataset.themeOption
        || button.dataset.theme;

}


// 03. Update Active Buttons

function updateThemeButtons() {

    const currentTheme =
        document.documentElement.dataset.theme;

    const buttons =
        document.querySelectorAll(".theme-button");

    buttons.forEach(button => {

        const active =
            getButtonTheme(button) === currentTheme;

        button.classList.toggle("active", active);

        button.setAttribute("aria-pressed", active);

    });

}


// 04. Apply Theme

function setTheme(theme, save = false) {

    if (!availableThemes.includes(theme)) {
        theme = "default";
    }

    document.documentElement.dataset.theme = theme;

    if (save) {

        try {

            localStorage.setItem(themeStorageKey, theme);

        } catch (error) {

            console.warn("Unable to save theme:", error);

        }

    }

    updateThemeButtons();

}


// 05. Detect Initial Theme

function detectTheme() {

    const params =
        new URLSearchParams(window.location.search);

    const author = params.get("author");

    const page =
        window.location.pathname.split("/").pop();


    // Author-specific themes

    if (page === "authors.html") {

        if (author === "lurima") {
            return "lurima";
        }

        return "shykii";

    }


    // Saved visitor preference

    try {

        const savedTheme =
            localStorage.getItem(themeStorageKey);

        if (availableThemes.includes(savedTheme)) {
            return savedTheme;
        }

    } catch (error) {

        console.warn("Unable to read theme:", error);

    }

    return "default";

}


// 06. Apply Theme Before Page Renders

setTheme(detectTheme());


// 07. Initialise Theme Controls

function initialiseTheme() {

    const buttons =
        document.querySelectorAll(".theme-button");

    buttons.forEach(button => {

        button.addEventListener("click", () => {

            const theme = getButtonTheme(button);

            setTheme(theme, true);

        });

    });

    updateThemeButtons();

}


// 08. Start Controller

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initialiseTheme
    );

} else {

    initialiseTheme();

}