
// =====================================
// EMBERVEIL — VISUAL EFFECTS
// =====================================


// 01. Ambient Ember Particles

function createEmbers() {

    if (window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches) {
        return;
    }

    const container = document.createElement("div");

    container.className = "ember-particles";
    container.setAttribute("aria-hidden", "true");

    let particleCount;

    if (window.innerWidth <= 600) {

        particleCount = 10;

    } else if (window.innerWidth <= 1024) {

        particleCount = 18;

    } else {

        particleCount = 30;

    }

    for (let i = 0; i < particleCount; i++) {

        const particle = document.createElement("span");

        particle.className = "ember-particle";

        const size = Math.random() * 3 + 1;
        const duration = Math.random() * 15 + 12;

        particle.style.left = `${Math.random() * 100}%`;

        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;

        particle.style.animationDuration = `${duration}s`;

        particle.style.animationDelay =
            `-${Math.random() * duration}s`;

        particle.style.setProperty(
            "--drift",
            `${Math.random() * 100 - 50}px`
        );

        container.appendChild(particle);

    }

    document.body.prepend(container);

}


// 02. Scroll Reveal

function initialiseScrollReveal() {

    if (window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches || !("IntersectionObserver" in window)) {
        return;
    }

    const sections = document.querySelectorAll(
        ".home-authors, " +
        ".home-philosophy, " +
        ".home-archive, " +
        ".author-section, " +
        ".author-philosophy, " +
        ".other-author"
    );

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("revealed");

                observer.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.08
    });

    sections.forEach(section => {

        section.classList.add("scroll-reveal");

        observer.observe(section);

    });

}


// 03. Dynamic Copyright Year

function updateCopyrightYear() {

    const elements = document.querySelectorAll(".current-year");

    elements.forEach(element => {

        element.textContent = new Date().getFullYear();

    });

}


// 04. Initialise Effects

document.addEventListener("DOMContentLoaded", () => {

    createEmbers();

    initialiseScrollReveal();

    updateCopyrightYear();

});
