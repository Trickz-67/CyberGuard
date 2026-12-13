
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. CURRENT YEAR
    // =====================================

    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // =====================================
    // 2. SIDEBAR
    // =====================================

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");
    const overlay = document.getElementById("sidebarOverlay");

    function openSidebar() {

        sidebar?.classList.add("open");
        overlay?.classList.add("show");
        document.body.style.overflow = "hidden";

    }

    function closeSidebar() {

        sidebar?.classList.remove("open");
        overlay?.classList.remove("show");
        document.body.style.overflow = "";

    }

    menuToggle?.addEventListener("click", () => {

        if (sidebar?.classList.contains("open")) {
            closeSidebar();
        } else {
            openSidebar();
        }

    });

    overlay?.addEventListener("click", closeSidebar);

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeSidebar();
            closeCourseModal();
        }

    });

    window.addEventListener("resize", () => {

        if (window.innerWidth > 767) {
            closeSidebar();
        }

    });


    // =====================================
    // 3. ACTIVE SIDEBAR LINK
    // =====================================

    const currentPage = window.location.pathname
        .split("/")
        .pop() || "index.html";

    document.querySelectorAll(".side-nav a").forEach(link => {

        const href = link.getAttribute("href") || "";
        const linkPage = href.split("#")[0];

        link.classList.toggle(
            "active",
            linkPage === currentPage
        );

        link.addEventListener("click", () => {

            if (window.innerWidth <= 767) {
                closeSidebar();
            }

        });

    });


    // =====================================
    // 4. COURSE DATA
    // =====================================

    const courses = {

        phishing: {
            title: "Phishing Awareness",
            description: "Learn to identify deceptive messages and suspicious online communication.",
            lessons: [
                "Introduction to Phishing",
                "Recognizing Suspicious Messages",
                "Protecting Yourself from Phishing"
            ]
        },

        password: {
            title: "Password Security",
            description: "Understand the importance of strong passwords and account protection.",
            lessons: [
                "Understanding Password Security",
                "Password Managers",
                "Multi-Factor Authentication"
            ]
        },

        browsing: {
            title: "Safe Browsing",
            description: "Build safer browsing habits and learn to evaluate websites.",
            lessons: [
                "Understanding Website Security",
                "Recognizing Suspicious URLs",
                "Safe Browsing Habits"
            ]
        },

        malware: {
            title: "Malware Awareness",
            description: "Learn about common malware categories and basic prevention practices.",
            lessons: [
                "Introduction to Malware",
                "Common Malware Categories",
                "Basic Malware Prevention"
            ]
        }

    };


    // =====================================
    // 5. COURSE MODAL
    // =====================================

    const modal = document.getElementById("courseModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalDescription = document.getElementById("modalDescription");
    const lessonList = document.getElementById("lessonList");
    const modalClose = document.getElementById("modalClose");


    function openCourseModal(courseKey) {

        const course = courses[courseKey];

        if (!course || !modal) return;

        modalTitle.textContent = course.title;
        modalDescription.textContent = course.description;

        lessonList.innerHTML = "";

        course.lessons.forEach((lesson, index) => {

            const lessonItem = document.createElement("div");

            lessonItem.className = "lesson-item";

            const icon = document.createElement("i");
            icon.className = "bi bi-play-circle";

            const lessonText = document.createElement("span");
            lessonText.textContent = `Lesson ${index + 1}: ${lesson}`;

            lessonItem.appendChild(icon);
            lessonItem.appendChild(lessonText);

            lessonList.appendChild(lessonItem);

        });

        modal.classList.add("show");
        modal.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

    }


    function closeCourseModal() {

        if (!modal) return;

        modal.classList.remove("show");
        modal.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

    }


    document.querySelectorAll("[data-course]").forEach(button => {

        button.addEventListener("click", () => {

            const courseKey = button.dataset.course;

            openCourseModal(courseKey);

        });

    });


    modalClose?.addEventListener("click", closeCourseModal);


    modal?.addEventListener("click", event => {

        if (event.target === modal) {
            closeCourseModal();
        }

    });


    // =====================================
    // 6. INITIALIZATION
    // =====================================

    console.log(
        "%cCyberGuard Learning Center",
        "color: #00d4ff; font-size: 18px; font-weight: bold;"
    );

    console.log("Learning Center initialized successfully.");

});
