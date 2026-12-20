
import {
    getUserProfile,
    saveUserProfile,
    updateUserProfile,
    updateUserAvatar,
    logoutUser
} from "./auth.js";

import { auth } from "./firebase-config.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";


document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. DOM ELEMENTS
    // ==========================================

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

    // Avatar upload elements
    const avatarInput = document.getElementById("avatarInput");
    const avatarMessage = document.getElementById("avatarMessage");
    const avatarUploadButton = document.querySelector(".avatar-upload-btn");

    let currentUser = null;
    let currentProfile = null;

    let isSaving = false;
    let isUploadingAvatar = false;


    // ==========================================
    // 2. GENERAL MESSAGES
    // ==========================================

    function showMessage(text, isError = false) {

        if (!message) return;

        message.textContent = text;
        message.classList.toggle("error", isError);
    }


    function showAvatarMessage(text, type = "") {

        if (!avatarMessage) return;

        avatarMessage.textContent = text;

        avatarMessage.classList.remove(
            "error",
            "success"
        );

        if (type) {
            avatarMessage.classList.add(type);
        }
    }


    // ==========================================
    // 3. AVATAR RENDERING
    // ==========================================

    function getInitial(name) {

        const value = String(name || "").trim();

        return value
            ? value.charAt(0).toUpperCase()
            : "U";
    }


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


    function renderAllAvatars(profile) {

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
    }


    // ==========================================
    // 4. BIO COUNTER
    // ==========================================

    function updateBioCount() {

        if (bioCount && bioInput) {
            bioCount.textContent = bioInput.value.length;
        }
    }


    // ==========================================
    // 5. RENDER PROFILE
    // ==========================================

    function renderProfile(profile) {

        nameInput.value = profile.name || "";
        emailInput.value = profile.email || "";

        occupationInput.value = profile.occupation || "";
        locationInput.value = profile.location || "";
        bioInput.value = profile.bio || "";

        displayName.textContent = profile.name || "User";
        displayEmail.textContent = profile.email || "";

        topUserName.textContent = profile.name || "User";

        renderAllAvatars(profile);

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


    // ==========================================
    // 6. EDIT MODE
    // ==========================================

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


    function getCurrentFormData() {

        return {
            name: nameInput.value.trim(),
            occupation: occupationInput.value.trim(),
            location: locationInput.value.trim(),
            bio: bioInput.value.trim()
        };
    }


    // ==========================================
    // 7. LOAD USER PROFILE
    // ==========================================

    async function loadUserProfile(user) {

        currentUser = user;

        showMessage("Loading your profile...");

        try {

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

                // Firestore Cloudinary URL được ưu tiên.
                photoURL:
                    profile.photoURL ||
                    user.photoURL ||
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


    // ==========================================
    // 8. UPLOAD AVATAR
    // ==========================================

    async function uploadAvatar(file) {

        if (!currentUser) {
            throw new Error("You must sign in first.");
        }

        // Validate file type.
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            throw new Error(
                "Only JPG, PNG and WebP images are supported."
            );
        }

        // Maximum 5 MB.
        const MAX_SIZE = 5 * 1024 * 1024;

        if (file.size > MAX_SIZE) {
            throw new Error(
                "Image size must not exceed 5 MB."
            );
        }

        // Get Firebase ID Token.
        const idToken = await currentUser.getIdToken();

        // Request signed upload parameters.
        const signatureResponse = await fetch(
            "/api/cloudinary-sign",
            {
                method: "POST",

                headers: {
                    "Authorization": `Bearer ${idToken}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const signatureData = await signatureResponse.json();

        if (
            !signatureResponse.ok ||
            !signatureData.success
        ) {
            throw new Error(
                signatureData.message ||
                "Could not generate Cloudinary signature."
            );
        }

        // Prepare Cloudinary upload.
        const uploadData = new FormData();

        uploadData.append("file", file);
        uploadData.append("api_key", signatureData.apiKey);
        uploadData.append("timestamp", signatureData.timestamp);
        uploadData.append("folder", signatureData.folder);
        uploadData.append("public_id", signatureData.publicId);
        uploadData.append("signature", signatureData.signature);

        // Upload image directly to Cloudinary.
        const cloudinaryResponse = await fetch(
            `https://api.cloudinary.com/v1_1/${encodeURIComponent(signatureData.cloudName)}/image/upload`,
            {
                method: "POST",
                body: uploadData
            }
        );

        const cloudinaryData = await cloudinaryResponse.json();

        if (
            !cloudinaryResponse.ok ||
            !cloudinaryData.secure_url
        ) {
            throw new Error(
                cloudinaryData.error?.message ||
                "Cloudinary image upload failed."
            );
        }

        const photoURL = cloudinaryData.secure_url;

        // Save image URL to Firestore and Firebase Auth.
        await updateUserAvatar(
            currentUser,
            photoURL
        );

        return photoURL;
    }


    // ==========================================
    // 9. AVATAR INPUT EVENT
    // ==========================================

    avatarInput?.addEventListener("change", async () => {

        const file = avatarInput.files?.[0];

        if (!file || !currentUser || isUploadingAvatar) {
            return;
        }

        isUploadingAvatar = true;

        avatarInput.disabled = true;

        if (avatarUploadButton) {
            avatarUploadButton.style.pointerEvents = "none";
            avatarUploadButton.style.opacity = "0.5";
        }

        showAvatarMessage("Uploading your profile picture...");

        // Preview ảnh tạm thời.
        const previewURL = URL.createObjectURL(file);

        renderAllAvatars({
            ...currentProfile,
            photoURL: previewURL
        });

        try {

            // Upload and save.
            const photoURL = await uploadAvatar(file);

            // Update local profile.
            currentProfile = {
                ...currentProfile,
                photoURL
            };

            renderAllAvatars(currentProfile);

            showAvatarMessage(
                "Profile picture updated successfully!",
                "success"
            );

        } catch (error) {

            console.error("Avatar upload error:", error);

            showAvatarMessage(
                error.message || "Unable to upload profile picture.",
                "error"
            );

        } finally {

            isUploadingAvatar = false;

            avatarInput.disabled = false;

            avatarInput.value = "";

            URL.revokeObjectURL(previewURL);

            if (avatarUploadButton) {
                avatarUploadButton.style.pointerEvents = "";
                avatarUploadButton.style.opacity = "";
            }
        }
    });


    // ==========================================
    // 10. EDIT PROFILE EVENT
    // ==========================================

    editButton.addEventListener("click", () => {

        if (!currentUser || isSaving) return;

        showMessage("");

        setEditMode(true);
    });


    // ==========================================
    // 11. CANCEL EDIT EVENT
    // ==========================================

    cancelButton.addEventListener("click", () => {

        if (!currentProfile || isSaving) return;

        renderProfile(currentProfile);

        setEditMode(false);

        showMessage("Changes were cancelled.");
    });


    // ==========================================
    // 12. BIO INPUT EVENT
    // ==========================================

    bioInput.addEventListener("input", updateBioCount);


    // ==========================================
    // 13. SAVE PROFILE EVENT
    // ==========================================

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


    // ==========================================
    // 14. LOGOUT EVENT
    // ==========================================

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


    // ==========================================
    // 15. FIREBASE AUTH STATE
    // ==========================================

    onAuthStateChanged(auth, (user) => {

        if (!user) {

            currentUser = null;

            window.location.replace("login.html");

            return;
        }

        loadUserProfile(user);
    });


    // ==========================================
    // 16. MOBILE SIDEBAR
    // ==========================================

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


    // ==========================================
    // 17. CURRENT YEAR
    // ==========================================

    const year = document.getElementById("currentYear");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

});
