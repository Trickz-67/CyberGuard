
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

// Xác định phương thức đăng nhập.
function getProvider(user) {
    const providers = user.providerData || [];

    if (providers.some(p => p.providerId === "google.com")) {
        return "google.com";
    }

    return "password";
}

// Tạo hoặc đồng bộ profile.
export async function saveUserProfile(user, extraData = {}) {

    if (!user || !user.uid) {
        throw new Error("Invalid authenticated user.");
    }

    const userRef = doc(db, "users", user.uid);
    const snapshot = await getDoc(userRef);

    const oldData = snapshot.exists() ? snapshot.data() : {};

    const oldName = oldData.name;

    // Không giữ lại tên Guest User hoặc tên mặc định cũ.
    const isDefaultName =
        !oldName ||
        oldName === "Guest User" ||
        oldName === "CyberGuard User";

    const name = extraData.name?.trim() ||
        (isDefaultName ? "" : oldName) ||
        user.displayName ||
        user.email?.split("@")[0] ||
        "CyberGuard User";

    const profileData = {
        uid: user.uid,
        name,
        email: user.email || "",
        photoURL: user.photoURL || oldData.photoURL || "",
        occupation: oldData.occupation || "",
        location: oldData.location || "",
        bio: oldData.bio || "",
        provider: getProvider(user),
        updatedAt: serverTimestamp()
    };

    if (!snapshot.exists()) {
        profileData.createdAt = serverTimestamp();
    }

    await setDoc(userRef, profileData, { merge: true });

    return {
        ...oldData,
        ...profileData,
        name,
        email: user.email || "",
        photoURL: profileData.photoURL
    };
}

// Đăng ký bằng Email.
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

// Đăng nhập bằng Email.
export async function loginWithEmail(email, password) {

    const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
    );

    await saveUserProfile(credential.user);

    return credential.user;
}

// Đăng nhập Google.
export async function loginWithGoogle() {

    const credential = await signInWithPopup(
        auth,
        googleProvider
    );

    await saveUserProfile(credential.user);

    return credential.user;
}

// Lấy profile.
export async function getUserProfile(uid) {

    const snapshot = await getDoc(
        doc(db, "users", uid)
    );

    return snapshot.exists() ? snapshot.data() : null;
}

// Cập nhật profile.
export async function updateUserProfile(user, profileData) {

    if (!user || !auth.currentUser ||
        auth.currentUser.uid !== user.uid) {
        throw new Error("User authentication mismatch.");
    }

    const name = profileData.name?.trim();

    if (!name) {
        throw new Error("Display name cannot be empty.");
    }

    // Đảm bảo document tồn tại trước khi cập nhật.
    await saveUserProfile(user);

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
        photoURL: user.photoURL || "",
        occupation: profileData.occupation?.trim() || "",
        location: profileData.location?.trim() || "",
        bio: profileData.bio?.trim() || "",
        provider: getProvider(user),
        updatedAt: serverTimestamp()
    };

    await setDoc(userRef, updatedData, {
        merge: true
    });

    return {
        ...updatedData
    };
}

// Đăng xuất.
export async function logoutUser() {

    await signOut(auth);

    window.location.replace("login.html");
}

// Theo dõi trạng thái đăng nhập.
export function watchAuthState(callback) {
    return onAuthStateChanged(auth, callback);
}

// Bảo vệ trang.
export function requireAuth() {

    return onAuthStateChanged(auth, (user) => {

        if (!user) {
            window.location.replace("login.html");
        }

    });
}

// Chuyển người đã đăng nhập khỏi trang Login/Register.
export function redirectIfLoggedIn() {

    return onAuthStateChanged(auth, (user) => {

        if (user) {
            window.location.replace(dashboardUrl);
        }

    });
}
