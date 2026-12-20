
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const email = process.argv[2];

if (!email) {
    console.error(
        "Usage: node --env-file=.env.local scripts/set-admin.js admin@email.com"
    );
    process.exit(1);
}

async function main() {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT;

    if (!raw) {
        throw new Error("Missing FIREBASE_SERVICE_ACCOUNT");
    }

    const serviceAccount = JSON.parse(raw);

    if (serviceAccount.private_key) {
        serviceAccount.private_key =
            serviceAccount.private_key.replace(/\\n/g, "\n");
    }

    const app = initializeApp({
        credential: cert(serviceAccount)
    });

    const auth = getAuth(app);

    const user = await auth.getUserByEmail(email);

    await auth.setCustomUserClaims(user.uid, {
        ...(user.customClaims || {}),
        admin: true,
        role: "superadmin"
    });

    console.log("Super Admin role assigned successfully.");
    console.log("Email:", user.email);
    console.log("UID:", user.uid);
    console.log("The user must sign in again to refresh the token.");

    await app.delete();
}

main().catch(error => {
    console.error("Could not assign Super Admin:", error.message);
    process.exit(1);
});
