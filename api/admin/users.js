
import {
    requireSuperAdmin,
    writeAdminLog
} from "../lib/firebase-admin.js";

export default async function handler(req, res) {
    const admin = await requireSuperAdmin(req, res);
    if (!admin) return;

    try {
        if (req.method === "GET") {
            const result = await admin.adminAuth.listUsers(1000);

            return res.status(200).json({
                success: true,
                users: result.users.map(user => ({
                    uid: user.uid,
                    email: user.email || "",
                    displayName: user.displayName || "",
                    photoURL: user.photoURL || "",
                    disabled: user.disabled,
                    emailVerified: user.emailVerified,
                    createdAt: user.metadata.creationTime,
                    lastSignIn: user.metadata.lastSignInTime,
                    isAdmin: user.customClaims?.admin === true
                }))
            });
        }

        const { uid, action } = req.body || {};

        if (!uid || typeof uid !== "string") {
            return res.status(400).json({
                success: false,
                message: "Missing user UID."
            });
        }

        if (uid === admin.uid) {
            return res.status(400).json({
                success: false,
                message: "You cannot disable or delete your own account."
            });
        }

        const target = await admin.adminAuth.getUser(uid);

        if (target.customClaims?.admin === true) {
            return res.status(403).json({
                success: false,
                message: "This endpoint cannot modify another administrator."
            });
        }

        if (req.method === "PATCH") {
            if (!["disable", "enable"].includes(action)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid user action."
                });
            }

            await admin.adminAuth.updateUser(uid, {
                disabled: action === "disable"
            });

            await writeAdminLog(
                admin.adminDb,
                admin,
                `user_${action}`,
                "user",
                uid
            );

            return res.status(200).json({
                success: true,
                message: `User ${action}d successfully.`
            });
        }

        if (req.method === "DELETE") {
            await admin.adminAuth.deleteUser(uid);

            await admin.adminDb.collection("users").doc(uid).delete();

            await writeAdminLog(
                admin.adminDb,
                admin,
                "user_deleted",
                "user",
                uid
            );

            return res.status(200).json({
                success: true,
                message: "User deleted successfully."
            });
        }

        return res.status(405).json({ success: false });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "User management failed."
        });
    }
}

