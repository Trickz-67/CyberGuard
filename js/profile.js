
import {
    getUserProfile,
    saveUserProfile,
    updateUserProfile,
    logoutUser
} from "./auth.js";

import { auth } from "./firebase-config.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {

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

    const accountType = document.getElementById("accountType");
    const accountStatus = document.getElementById("accountStatus");

    const logoutBtn = document.getElementById("logoutBtn");

    let currentUser = null;
    let currentProfile = null;
    let isSaving = false;

    // Thông báo.
    function showMessage(text, isError = false) {
        message.textContent = text;
        message.classList.toggle("error", isError);
    }

    // Chữ cái avatar.
    function getInitial(name) {
        const value = String(name || "").trim();

        return value ? value.charAt(0).toUpperCase() : "U";
    }

    // Hiển thị avatar.
    function renderAvatar(element, name, photoURL) {

        if (!element) return;

        element.replaceChildren();

        if (photoURL) {

            const image = document.createElement("img");

            image.src = photoURL;
            image.alt = "User avatar";
            image.referrerPolicy = "no-referrer";

            image.onerror = () => {
                element.replaceChildren(
                    document.createTextNode(getInitial(name))
                );
            };

            element.appendChild(image);

        } else {

            element.textContent = getInitial(name);

        }
    }

    // Đếm ký tự.
    function updateBioCount() {

        if (bioCount && bioInput) {
            bioCount.textContent = bioInput.value.length;
        }
    }

    // Hiển thị profile.
    function renderProfile(profile) {

        nameInput.value = profile.name || "";
        emailInput.value = profile.email || "";

        occupationInput.value = profile.occupation || "";
        locationInput.value = profile.location || "";
        bioInput.value = profile.bio || "";

        displayName.textContent = profile.name || "User";
        displayEmail.textContent = profile.email || "";

        topUserName.textContent = profile.name || "User";

        renderAvatar(
            profileAvatar,
            profile.name,
            profile.photoURL
        );

        renderAvatar(
            topAvatar,
            profile.name,
            profile.photoURL
        );

        if (accountStatus) {
            accountStatus.innerHTML =
                '<i class="bi bi-shield-check"></i> Active account';
        }

        if (accountType) {

            accountType.textContent =
                profile.provider === "google.com"
                    ? "Google account"
                    : "Email account";

        }

        updateBioCount();
    }

    // Chế độ chỉnh sửa.
    function setEditMode(enabled) {

        nameInput.disabled = !enabled;
        occupationInput.disabled = !enabled;
        locationInput.disabled = !enabled;
        bioInput.disabled = !enabled;

        emailInput.disabled = true;

        formActions.hidden = !enabled;
        editButton.hidden = enabled;

        if (enabled) {
            nameInput.focus();
        }
    }

    // Lấy dữ liệu form.
    function getCurrentFormData() {

        return {
            name: nameInput.value.trim(),
            occupation: occupationInput.value.trim(),
            location: locationInput.value.trim(),
            bio: bioInput.value.trim()
        };
    }

    // Tải profile.
    async function loadUserProfile(user) {

        currentUser = user;

        showMessage("Loading your profile...");

        try {

            // Đồng bộ và đảm bảo profile tồn tại.
            await saveUserProfile(user);

            const profile = await getUserProfile(user.uid);

            if (!profile) {
                throw new Error("User profile was not created.");
            }

            currentProfile = {

                ...profile,

                name:
                    profile.name ||
                    user.displayName ||
                    user.email?.split("@")[0] ||
                    "CyberGuard User",

                email: user.email || "",

                photoURL:
                    user.photoURL ||
                    profile.photoURL ||
                    ""

            };

            renderProfile(currentProfile);

            setEditMode(false);

            showMessage("");

        } catch (error) {

            console.error("Profile loading error:", error);

            showMessage(
                "Unable to load profile. Check Firestore Rules and authentication.",
                true
            );

        }
    }

    // Chỉnh sửa.
    editButton.addEventListener("click", () => {

        if (!currentUser || isSaving) return;

        showMessage("");

        setEditMode(true);

    });

    // Hủy chỉnh sửa.
    cancelButton.addEventListener("click", () => {

        if (!currentProfile || isSaving) return;

        renderProfile(currentProfile);

        setEditMode(false);

        showMessage("Changes were cancelled.");

    });

    // Đếm Bio.
    bioInput.addEventListener("input", updateBioCount);

    // Lưu profile.
    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        if (!currentUser || isSaving) return;

        const updatedProfile = getCurrentFormData();

        if (!updatedProfile.name) {

            showMessage(
                "Please enter your display name.",
                true
            );

            nameInput.focus();

            return;
        }

        const saveButton = form.querySelector(
            'button[type="submit"]'
        );

        isSaving = true;

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        try {

            const savedData = await updateUserProfile(
                currentUser,
                updatedProfile
            );

            currentProfile = {
                ...currentProfile,
                ...savedData
            };

            renderProfile(currentProfile);

            setEditMode(false);

            showMessage(
                "Your profile has been saved successfully."
            );

        } catch (error) {

            console.error("Profile update error:", error);

            showMessage(
                "Could not save your profile: " + error.message,
                true
            );

        } finally {

            isSaving = false;

            saveButton.disabled = false;

            saveButton.innerHTML =
                '<i class="bi bi-check2"></i> Save Changes';

        }

    });

    // Đăng xuất - chỉ một event listener.
    logoutBtn?.addEventListener("click", async () => {

        const confirmed = confirm(
            "Bạn có chắc chắn muốn đăng xuất?"
        );

        if (!confirmed) return;

        logoutBtn.disabled = true;

        try {

            await logoutUser();

        } catch (error) {

            console.error("Logout error:", error);

            alert("Không thể đăng xuất. Vui lòng thử lại.");

            logoutBtn.disabled = false;

        }

    });

    // Theo dõi Firebase Authentication.
    onAuthStateChanged(auth, (user) => {

        if (!user) {

            currentUser = null;

            window.location.replace("login.html");

            return;
        }

        loadUserProfile(user);

    });

    // Sidebar mobile.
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

    sidebar?.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", closeSidebar);

    });

    // Năm hiện tại.
    const year = document.getElementById("currentYear");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

});
