
import {
    requireSuperAdmin,
    writeAdminLog
} from "../lib/firebase-admin.js";

export default async function handler(req, res) {
    const admin = await requireSuperAdmin(req, res);
    if (!admin) return;

    try {
        const reportsRef = admin.adminDb.collection("reports");

        if (req.method === "GET") {
            const snapshot = await reportsRef.get();

            const reports = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            reports.sort((a, b) => {
                const aTime = a.createdAt?.toMillis?.() || 0;
                const bTime = b.createdAt?.toMillis?.() || 0;
                return bTime - aTime;
            });

            return res.status(200).json({
                success: true,
                reports
            });
        }

        const { id, action } = req.body || {};

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Missing report ID."
            });
        }

        const reportRef = reportsRef.doc(id);
        const reportDoc = await reportRef.get();

        if (!reportDoc.exists) {
            return res.status(404).json({
                success: false,
                message: "Report not found."
            });
        }

        if (req.method === "PATCH") {
            const statusMap = {
                approve: "Verified",
                reject: "Rejected"
            };

            if (!statusMap[action]) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid moderation action."
                });
            }

            await reportRef.update({
                status: statusMap[action],
                moderatedAt: new Date(),
                moderatedBy: admin.uid
            });

            await writeAdminLog(
                admin.adminDb,
                admin,
                `report_${action}`,
                "report",
                id
            );

            return res.status(200).json({
                success: true,
                message: `Report ${statusMap[action]}.`
            });
        }

        if (req.method === "DELETE") {
            await reportRef.delete();

            await writeAdminLog(
                admin.adminDb,
                admin,
                "report_deleted",
                "report",
                id
            );

            return res.status(200).json({
                success: true,
                message: "Report deleted."
            });
        }

        return res.status(405).json({ success: false });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Report moderation failed."
        });
    }
}

