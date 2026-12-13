
import {
    watchAuthState,
    getUserProfile,
    saveUserProfile
} from "./auth.js";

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
        dateElement.textContent = new Date().toLocaleDateString(
            "en-US",
            {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            }
        );
    }


    // =====================================
    // 3. CURRENT USER PROFILE
    // =====================================

    const dashboardUserName =
        document.getElementById("dashboardUserName");

    const dashboardAvatar =
        document.getElementById("dashboardAvatar");

    const welcomeUserName =
        document.getElementById("welcomeUserName");


    function renderUser(user, profile = {}) {

        const emailName = user.email
            ? user.email.split("@")[0]
            : "";

        let name =
            profile.name ||
            user.displayName ||
            emailName ||
            "CyberGuard User";

        // Không hiển thị tên mặc định nếu có tên khác từ Firebase.
        if (
            name === "CyberGuard User" &&
            (user.displayName || emailName)
        ) {
            name = user.displayName || emailName;
        }

        if (dashboardUserName) {
            dashboardUserName.textContent = name;
        }

        if (welcomeUserName) {
            welcomeUserName.textContent = name;
        }

        if (dashboardAvatar) {

            const photoURL =
                profile.photoURL ||
                user.photoURL ||
                "";

            if (photoURL) {

                dashboardAvatar.textContent = "";

                dashboardAvatar.style.backgroundImage =
                    `url("${photoURL}")`;

                dashboardAvatar.style.backgroundSize = "cover";
                dashboardAvatar.style.backgroundPosition = "center";

            } else {

                dashboardAvatar.style.backgroundImage = "none";

                dashboardAvatar.textContent =
                    name.charAt(0).toUpperCase();

            }

            dashboardAvatar.setAttribute(
                "aria-label",
                `${name}'s avatar`
            );
        }

    }


    // Firebase Auth state listener.
    watchAuthState(async (user) => {

        if (!user) {
            window.location.replace("login.html");
            return;
        }

        // Hiển thị thông tin từ Authentication trước.
        // Tránh để giao diện tiếp tục hiện Guest User khi đang tải Firestore.
        renderUser(user);

        try {

            let profile = await getUserProfile(user.uid);

            // Tạo hồ sơ nếu tài khoản chưa có document trong Firestore.
            if (!profile) {

                await saveUserProfile(user);

                profile = await getUserProfile(user.uid);

            }

            renderUser(user, profile || {});

        } catch (error) {

            console.error(
                "Dashboard profile loading error:",
                error
            );

            // Nếu Firestore lỗi, vẫn giữ tên lấy từ Firebase Auth.
            renderUser(user);

        }

    });


    // =====================================
    // 4. ANIMATED STATISTICS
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

            const easedProgress = 1 - Math.pow(1 - progress, 3);

            counter.textContent = Math.floor(
                easedProgress * target
            );

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }

        }

        requestAnimationFrame(updateCounter);

    });


    // =====================================
    // 5. SIDEBAR ELEMENTS
    // =====================================

    const sidebar = document.getElementById("sidebar");

    const menuToggle =
        document.getElementById("mobileMenuBtn");

    const sidebarOverlay =
        document.getElementById("sidebarOverlay");


    // =====================================
    // 6. OPEN / CLOSE SIDEBAR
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

            if (sidebar?.classList.contains("open")) {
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
    // 7. SIDEBAR NAVIGATION
    // =====================================

    const navigationLinks = document.querySelectorAll(
        ".sidebar-nav a"
    );

    function updateActiveLink() {

        const currentPath =
            window.location.pathname.split("/").pop() ||
            "dashboard.html";

        const currentHash = window.location.hash;

        navigationLinks.forEach(link => {

            const href = link.getAttribute("href");

            if (!href) return;

            const linkPath = href.split("#")[0];

            const linkHash = href.includes("#")
                ? "#" + href.split("#")[1]
                : "";

            let isActive = false;

            if (linkPath && linkPath !== "index.html") {

                isActive = linkPath === currentPath;

            } else if (
                currentPath === "dashboard.html" &&
                linkHash &&
                linkHash === currentHash
            ) {

                isActive = true;

            }

            link.classList.toggle("active", isActive);

        });

    }

    updateActiveLink();


    // =====================================
    // 8. SIDEBAR LINK EVENTS
    // =====================================

    navigationLinks.forEach(link => {

        link.addEventListener("click", () => {

            if (window.innerWidth <= 767) {
                closeSidebar();
            }

        });

    });


    // =====================================
    // 9. WINDOW RESIZE
    // =====================================

    window.addEventListener("resize", () => {

        if (window.innerWidth > 767) {
            closeSidebar();
        }

    });


    // =====================================
    // 10. ESCAPE KEY
    // =====================================

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeSidebar();
        }

    });


    // =====================================
    // 11. SMOOTH SCROLL
    // =====================================

    document.querySelectorAll(
        '.sidebar-nav a[href^="#"]'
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


    // Cập nhật trạng thái menu khi người dùng thay đổi hash.
    window.addEventListener("hashchange", updateActiveLink);


    // =====================================
    // 12. INITIALIZATION
    // =====================================

    console.log(
        "%cCyberGuard Dashboard",
        "color: #00d4ff; font-size: 18px; font-weight: bold;"
    );

    console.log("Dashboard initialized successfully.");

});
