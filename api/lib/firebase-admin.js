
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function getAdminApp() {
    if (getApps().length) {
        return getApps()[0];
    }

    const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;

    if (!rawServiceAccount) {
        throw new Error("Missing FIREBASE_SERVICE_ACCOUNT");
    }

    const serviceAccount = JSON.parse(rawServiceAccount);

    if (serviceAccount.private_key) {
        serviceAccount.private_key =
            serviceAccount.private_key.replace(/\\n/g, "\n");
    }

    return initializeApp({
        credential: cert(serviceAccount)
    });
}

export function getAdminServices() {
    const app = getAdminApp();

    return {
        adminAuth: getAuth(app),
        adminDb: getFirestore(app)
    };
}

export async function requireSuperAdmin(req, res) {
    try {
        const authorization = req.headers.authorization || "";
        const match = authorization.match(/^Bearer (.+)$/);

        if (!match) {
            res.status(401).json({
                success: false,
                message: "Authentication required."
            });
            return null;
        }

        const { adminAuth, adminDb } = getAdminServices();

        const decoded = await adminAuth.verifyIdToken(match[1]);

        if (decoded.admin !== true ||
            decoded.role !== "superadmin") {
            res.status(403).json({
                success: false,
                message: "Super Admin permission required."
            });
            return null;
        }

        const user = await adminAuth.getUser(decoded.uid);

        if (user.disabled) {
            res.status(403).json({
                success: false,
                message: "This account is disabled."
            });
            return null;
        }

        return {
            uid: decoded.uid,
            email: decoded.email || "",
            adminAuth,
            adminDb
        };
    } catch (error) {
        console.error("Admin authentication error:", error);

        res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token."
        });

        return null;
    }
}

export async function writeAdminLog(
    adminDb,
    admin,
    action,
    targetType,
    targetId,
    details = {}
) {
    await adminDb.collection("adminLogs").add({
        adminUid: admin.uid,
        adminEmail: admin.email,
        action,
        targetType,
        targetId,
        details,
        createdAt: new Date()
    });
}
