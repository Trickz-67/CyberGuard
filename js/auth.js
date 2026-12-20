
import { auth, db } from "./firebase-config.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    signOut,
    onAuthStateChanged,
    updateProfile
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    doc,
    setDoc,
    getDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const googleProvider = new GoogleAuthProvider();
const dashboardUrl = "dashboard.html";


// ==========================================
// 1. GET LOGIN PROVIDER
// ==========================================

function getProvider(user) {
    const providers = user.providerData || [];

    if (providers.some(p => p.providerId === "google.com")) {
        return "google.com";
    }

    return "password";
}


// ==========================================
// 2. CREATE / SYNC USER PROFILE
// ==========================================

export async function saveUserProfile(user, extraData = {}) {

    if (!user || !user.uid) {
        throw new Error("Invalid authenticated user.");
    }

    const userRef = doc(db, "users", user.uid);
    const snapshot = await getDoc(userRef);

    const oldData = snapshot.exists()
        ? snapshot.data()
        : {};

    const oldName = oldData.name;

    const isDefaultName =
        !oldName ||
        oldName === "Guest User" ||
        oldName === "CyberGuard User";

    const name =
        extraData.name?.trim() ||
        (isDefaultName ? "" : oldName) ||
        user.displayName ||
        user.email?.split("@")[0] ||
        "CyberGuard User";

    // Firestore photoURL được ưu tiên để giữ ảnh Cloudinary.
    const photoURL =
        extraData.photoURL ||
        oldData.photoURL ||
        user.photoURL ||
        "";

    const profileData = {
        uid: user.uid,
        name,
        email: user.email || "",
        photoURL,

        occupation: oldData.occupation || "",
        location: oldData.location || "",
        bio: oldData.bio || "",

        provider: getProvider(user),
        updatedAt: serverTimestamp()
    };

    if (!snapshot.exists()) {
        profileData.createdAt = serverTimestamp();
    }

    await setDoc(userRef, profileData, {
        merge: true
    });

    return {
        ...oldData,
        ...profileData,
        name,
        email: user.email || "",
        photoURL
    };
}


// ==========================================
// 3. REGISTER WITH EMAIL
// ==========================================

export async function registerWithEmail(name, email, password) {

    const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
    );

    await updateProfile(credential.user, {
        displayName: name.trim()
    });

    await saveUserProfile(credential.user, {
        name: name.trim()
    });

    return credential.user;
}


// ==========================================
// 4. LOGIN WITH EMAIL
// ==========================================

export async function loginWithEmail(email, password) {

    const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
    );

    await saveUserProfile(credential.user);

    return credential.user;
}


// ==========================================
// 5. LOGIN WITH GOOGLE
// ==========================================

export async function loginWithGoogle() {

    const credential = await signInWithPopup(
        auth,
        googleProvider
    );

    await saveUserProfile(credential.user);

    return credential.user;
}


// ==========================================
// 6. GET USER PROFILE
// ==========================================

export async function getUserProfile(uid) {

    const snapshot = await getDoc(
        doc(db, "users", uid)
    );

    return snapshot.exists()
        ? snapshot.data()
        : null;
}


// ==========================================
// 7. UPDATE USER PROFILE
// ==========================================

export async function updateUserProfile(user, profileData) {

    if (
        !user ||
        !auth.currentUser ||
        auth.currentUser.uid !== user.uid
    ) {
        throw new Error("User authentication mismatch.");
    }

    const name = profileData.name?.trim();

    if (!name) {
        throw new Error("Display name cannot be empty.");
    }

    // Đảm bảo profile tồn tại và lấy URL ảnh hiện tại.
    const existingProfile = await saveUserProfile(user);

    // Đồng bộ tên với Firebase Authentication.
    if (user.displayName !== name) {
        await updateProfile(user, {
            displayName: name
        });
    }

    const userRef = doc(db, "users", user.uid);

    const updatedData = {
        uid: user.uid,
        name,
        email: user.email || "",

        // Không ghi đè ảnh Cloudinary.
        photoURL:
            existingProfile.photoURL ||
            user.photoURL ||
            "",

        occupation: profileData.occupation?.trim() || "",
        location: profileData.location?.trim() || "",
        bio: profileData.bio?.trim() || "",

        provider: getProvider(user),
        updatedAt: serverTimestamp()
    };

    await setDoc(userRef, updatedData, {
        merge: true
    });

    return updatedData;
}


// ==========================================
// 8. UPDATE USER AVATAR
// ==========================================

export async function updateUserAvatar(user, photoURL) {

    if (
        !user ||
        !auth.currentUser ||
        auth.currentUser.uid !== user.uid
    ) {
        throw new Error("User authentication mismatch.");
    }

    if (
        typeof photoURL !== "string" ||
        !photoURL.startsWith("https://res.cloudinary.com/")
    ) {
        throw new Error("Invalid Cloudinary image URL.");
    }

    const userRef = doc(db, "users", user.uid);

    // Firestore là nguồn dữ liệu avatar chính.
    await setDoc(userRef, {
        uid: user.uid,
        photoURL,
        updatedAt: serverTimestamp()
    }, {
        merge: true
    });

    // Đồng bộ thêm với Firebase Authentication.
    // Nếu thao tác này thất bại, URL Firestore vẫn được giữ.
    try {
        await updateProfile(user, {
            photoURL
        });
    } catch (error) {
        console.warn(
            "Could not sync avatar with Firebase Auth:",
            error
        );
    }

    return photoURL;
}


// ==========================================
// 9. LOGOUT
// ==========================================

export async function logoutUser() {

    await signOut(auth);

    window.location.replace("login.html");
}


// ==========================================
// 10. WATCH AUTH STATE
// ==========================================

export function watchAuthState(callback) {
    return onAuthStateChanged(auth, callback);
}


// ==========================================
// 11. REQUIRE AUTHENTICATION
// ==========================================

export function requireAuth() {

    return onAuthStateChanged(auth, (user) => {

        if (!user) {
            window.location.replace("login.html");
        }

    });
}


// ==========================================
// 12. REDIRECT IF LOGGED IN
// ==========================================

export function redirectIfLoggedIn() {

    return onAuthStateChanged(auth, (user) => {

        if (user) {
            window.location.replace(dashboardUrl);
        }

    });
}
