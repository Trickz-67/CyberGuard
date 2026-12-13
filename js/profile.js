
document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "cyberguardUserProfile";

    const defaultProfile = {
        name: "Guest User",
        email: "guest@cyberguard.local",
        occupation: "",
        location: "",
        bio: ""
    };

    const form = document.getElementById("profileForm");
    const nameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");
    const occupationInput = document.getElementById("occupation");
    const locationInput = document.getElementById("location");
    const bioInput = document.getElementById("bio");

    const editButton = document.getElementById("editProfileBtn");
    const cancelButton = document.getElementById("cancelEditBtn");
    const formActions = document.getElementById("formActions");

    const message = document.getElementById("profileMessage");
    const bioCount = document.getElementById("bioCount");

    const displayName = document.getElementById("displayName");
    const displayEmail = document.getElementById("displayEmail");
    const profileAvatar = document.getElementById("profileAvatar");
    const topAvatar = document.getElementById("topAvatar");
    const topUserName = document.getElementById("topUserName");

    function loadProfile() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (!saved) return { ...defaultProfile };

            return {
                ...defaultProfile,
                ...JSON.parse(saved)
            };
        } catch (error) {
            console.error("Could not load profile:", error);
            return { ...defaultProfile };
        }
    }

    function saveProfile(profile) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
            return true;
        } catch (error) {
            console.error("Could not save profile:", error);
            return false;
        }
    }

    let currentProfile = loadProfile();

    function getInitial(name) {
        const value = String(name || "").trim();
        return value ? value.charAt(0).toUpperCase() : "G";
    }

    function updateBioCount() {
        bioCount.textContent = bioInput.value.length;
    }

    function renderProfile(profile) {
        nameInput.value = profile.name;
        emailInput.value = profile.email;
        occupationInput.value = profile.occupation;
        locationInput.value = profile.location;
        bioInput.value = profile.bio;

        displayName.textContent = profile.name || "Guest User";
        displayEmail.textContent = profile.email || "No email provided";
        topUserName.textContent = profile.name || "Guest User";

        const initial = getInitial(profile.name);
        profileAvatar.textContent = initial;
        topAvatar.textContent = initial;

        updateBioCount();
    }

    function setEditMode(enabled) {
        nameInput.disabled = !enabled;
        occupationInput.disabled = !enabled;
        locationInput.disabled = !enabled;
        bioInput.disabled = !enabled;

        // Email không được chỉnh sửa trong chế độ Guest.
        emailInput.disabled = true;

        formActions.hidden = !enabled;
        editButton.hidden = enabled;

        if (enabled) nameInput.focus();
    }

    function showMessage(text, isError = false) {
        message.textContent = text;
        message.classList.toggle("error", isError);
    }

    renderProfile(currentProfile);

    editButton.addEventListener("click", () => {
        showMessage("");
        setEditMode(true);
    });

    cancelButton.addEventListener("click", () => {
        renderProfile(currentProfile);
        setEditMode(false);
        showMessage("Changes were cancelled.");
    });

    bioInput.addEventListener("input", updateBioCount);

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = nameInput.value.trim();

        if (!name) {
            showMessage("Please enter your display name.", true);
            nameInput.focus();
            return;
        }

        const updatedProfile = {
            ...currentProfile,
            name,
            occupation: occupationInput.value.trim(),
            location: locationInput.value.trim(),
            bio: bioInput.value.trim()
        };

        if (!saveProfile(updatedProfile)) {
            showMessage("Unable to save profile. Please check browser storage.", true);
            return;
        }

        currentProfile = updatedProfile;
        renderProfile(currentProfile);
        setEditMode(false);
        showMessage("Your profile has been saved successfully.");
    });

    // Sidebar mobile: dùng class open/show tương thích dashboard.css.
    const sidebar = document.getElementById("sidebar");
    const menuButton = document.getElementById("mobileMenuBtn");
    const overlay = document.getElementById("sidebarOverlay");

    function closeSidebar() {
        sidebar?.classList.remove("open");
        overlay?.classList.remove("show");
    }

    menuButton?.addEventListener("click", () => {
        sidebar?.classList.toggle("open");
        overlay?.classList.toggle("show");
    });

    overlay?.addEventListener("click", closeSidebar);

    sidebar?.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeSidebar);
    });

    document.getElementById("currentYear").textContent =
        new Date().getFullYear();
});
