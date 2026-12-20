
import { requireSuperAdmin } from "../lib/firebase-admin.js";

export default async function handler(req, res) {
    if (req.method !== "GET") {
        return res.status(405).json({ success: false });
    }

    const admin = await requireSuperAdmin(req, res);
    if (!admin) return;

    try {
        const [usersResult, reportsResult, sourcesResult] =
            await Promise.all([
                admin.adminAuth.listUsers(1000),
                admin.adminDb.collection("reports").get(),
                admin.adminDb.collection("trustedSources").get()
            ]);

        const reports = reportsResult.docs.map(doc => doc.data());

        return res.status(200).json({
            success: true,
            stats: {
                users: usersResult.users.length,
                reports: reports.length,
                pending: reports.filter(x => x.status === "Pending").length,
                verified: reports.filter(x => x.status === "Verified").length,
                rejected: reports.filter(x => x.status === "Rejected").length,
                sources: sourcesResult.size
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Could not load admin overview."
        });
    }
}

