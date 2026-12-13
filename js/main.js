
/* =========================================
   1. CURRENT YEAR
========================================= */

const yearElement = document.getElementById("currentYear");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


/* =========================================
   2. REVEAL ANIMATION
========================================= */

const revealElements = document.querySelectorAll(".reveal");

const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

if (prefersReducedMotion || !("IntersectionObserver" in window)) {

    revealElements.forEach(element => {
        element.classList.add("show");
    });

} else {

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("show");

                    observer.unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        }
    );


    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

}


/* =========================================
   3. CLOSE MOBILE NAVBAR
========================================= */

const navbarElement = document.getElementById("mainNavbar");

const navLinks = document.querySelectorAll(
    ".navbar-nav .nav-link:not(.dropdown-toggle), " +
    ".navbar-nav .dropdown-item, " +
    ".header-actions a"
);

if (navbarElement && window.bootstrap) {

    const navbarCollapse = bootstrap.Collapse.getOrCreateInstance(
        navbarElement,
        {
            toggle: false
        }
    );

    navLinks.forEach(link => {

        link.addEventListener("click", () => {

            if (
                window.innerWidth < 992 &&
                navbarElement.classList.contains("show")
            ) {

                navbarCollapse.hide();

            }

        });

    });

}


/* =========================================
   4. ACTIVE NAVIGATION
========================================= */

const sections = document.querySelectorAll(
    "main section[id]"
);

const navigationLinks = document.querySelectorAll(
    ".navbar-nav .nav-link"
);

if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    const currentId = entry.target.getAttribute("id");

                    navigationLinks.forEach(link => {

                        const targetId = link.getAttribute("href");

                        link.classList.toggle(
                            "active",
                            targetId === `#${currentId}`
                        );

                    });

                }

            });

        },
        {
            rootMargin: "-25% 0px -65% 0px"
        }
    );


    sections.forEach(section => {
        sectionObserver.observe(section);
    });

}


/* =========================================
   5. SMOOTH SCROLL
========================================= */

document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", function(event) {

        const targetId = this.getAttribute("href");

        if (!targetId || targetId === "#") {
            return;
        }

        const targetElement = document.querySelector(targetId);

        if (targetElement) {

            event.preventDefault();

            targetElement.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });

        }

    });

});


/* =========================================
   6. CONSOLE INFORMATION
========================================= */

console.log(
    "%cCyberGuard",
    "color: #00D4FF; font-size: 24px; font-weight: bold;"
);

console.log(
    "%cThink Before You Click.",
    "color: #94A3B8; font-size: 13px;"
);
