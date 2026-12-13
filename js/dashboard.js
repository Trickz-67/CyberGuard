
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. CURRENT YEAR
    // =====================================

    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // =====================================
    // 2. CURRENT DATE
    // =====================================

    const dateElement = document.getElementById("currentDate");

    if (dateElement) {

        const today = new Date();

        dateElement.textContent = today.toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    }


    // =====================================
    // 3. ANIMATED STATISTICS
    // =====================================

    const counters = document.querySelectorAll("[data-count]");

    counters.forEach(counter => {

        const target = Number(counter.dataset.count);

        if (!Number.isFinite(target)) return;

        const duration = 1200;
        const startTime = performance.now();

        function updateCounter(currentTime) {

            const elapsed = currentTime - startTime;

            const progress = Math.min(elapsed / duration, 1);

            // Ease-out animation
            const easedProgress = 1 - Math.pow(1 - progress, 3);

            const currentValue = Math.floor(
                easedProgress * target
            );

            counter.textContent = currentValue;

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }

        }

        requestAnimationFrame(updateCounter);

    });


    // =====================================
    // 4. SIDEBAR ELEMENTS
    // =====================================

    const sidebar = document.getElementById("sidebar");

    const menuToggle = document.getElementById("menuToggle");

    const sidebarOverlay = document.getElementById("sidebarOverlay");


    // =====================================
    // 5. OPEN / CLOSE SIDEBAR
    // =====================================

    function openSidebar() {

        if (!sidebar || !sidebarOverlay) return;

        sidebar.classList.add("open");

        sidebarOverlay.classList.add("show");

        document.body.style.overflow = "hidden";

    }


    function closeSidebar() {

        if (!sidebar || !sidebarOverlay) return;

        sidebar.classList.remove("open");

        sidebarOverlay.classList.remove("show");

        document.body.style.overflow = "";

    }


    if (menuToggle) {

        menuToggle.addEventListener("click", () => {

            if (sidebar.classList.contains("open")) {
                closeSidebar();
            } else {
                openSidebar();
            }

        });

    }


    if (sidebarOverlay) {

        sidebarOverlay.addEventListener("click", closeSidebar);

    }


    // =====================================
    // 6. SIDEBAR NAVIGATION
    // =====================================

    const navigationLinks = document.querySelectorAll(
        ".side-nav a"
    );


    const currentPath = window.location.pathname
        .split("/")
        .pop() || "index.html";


    const currentHash = window.location.hash;


    navigationLinks.forEach(link => {

        const href = link.getAttribute("href");

        if (!href) return;

        // External page links
        const linkPath = href.split("#")[0];

        // Same-page section links
        const linkHash = href.includes("#")
            ? "#" + href.split("#")[1]
            : "";


        let isActive = false;


        if (linkPath && linkPath === currentPath) {

            isActive = true;

        } else if (
            !linkPath &&
            currentPath === "dashboard.html" &&
            linkHash === currentHash &&
            currentHash !== ""
        ) {

            isActive = true;

        }


        link.classList.toggle("active", isActive);


        // Close mobile sidebar after navigation
        link.addEventListener("click", () => {

            if (window.innerWidth <= 767) {
                closeSidebar();
            }

        });

    });


    // =====================================
    // 7. HANDLE WINDOW RESIZE
    // =====================================

    window.addEventListener("resize", () => {

        if (window.innerWidth > 767) {
            closeSidebar();
        }

    });


    // =====================================
    // 8. CLOSE SIDEBAR WITH ESCAPE
    // =====================================

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeSidebar();
        }

    });


    // =====================================
    // 9. SMOOTH SCROLL FOR DASHBOARD SECTIONS
    // =====================================

    document.querySelectorAll(
        '.side-nav a[href^="#"]'
    ).forEach(link => {

        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");

            const target = document.querySelector(targetId);

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            history.replaceState(null, "", targetId);

            navigationLinks.forEach(item => {
                item.classList.remove("active");
            });

            link.classList.add("active");

        });

    });


    // =====================================
    // 10. INITIALIZATION
    // =====================================

    console.log(
        "%cCyberGuard Dashboard",
        "color: #00d4ff; font-size: 18px; font-weight: bold;"
    );

    console.log(
        "Dashboard initialized successfully."
    );

});
