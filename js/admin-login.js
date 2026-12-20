
import { auth } from "./firebase-config.js";

import {
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const form = document.getElementById("adminLoginForm");
const message = document.getElementById("loginMessage");
const button = document.getElementById("loginButton");
const googleButton = document.getElementById("googleLoginButton");

async function verifySuperAdmin(user) {
    const tokenResult = await user.getIdTokenResult(true);

    if (
        tokenResult.claims.admin !== true ||
        tokenResult.claims.role !== "superadmin"
    ) {
        await signOut(auth);
        throw new Error("This account does not have Super Admin permission.");
    }

    window.location.replace("admin.html");
}

// Email and Password Login
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    button.disabled = true;
    if (googleButton) googleButton.disabled = true;

    message.textContent = "Checking administrator credentials...";

    try {
        const credential = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        await verifySuperAdmin(credential.user);

    } catch (error) {
        console.error(error);
        message.textContent = error.message || "Unable to sign in.";

        button.disabled = false;
        if (googleButton) googleButton.disabled = false;
    }
});

// Google Login
if (googleButton) {
    googleButton.addEventListener("click", async () => {
        googleButton.disabled = true;
        button.disabled = true;

        message.textContent = "Connecting to Google...";

        try {
            const provider = new GoogleAuthProvider();

            provider.setCustomParameters({
                prompt: "select_account"
            });

            const credential = await signInWithPopup(auth, provider);

            await verifySuperAdmin(credential.user);

        } catch (error) {
            console.error(error);

            message.textContent =
                error.message || "Google sign-in failed.";

            googleButton.disabled = false;
            button.disabled = false;
        }
    });
}
