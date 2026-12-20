
import {
    requireSuperAdmin,
    writeAdminLog
} from "../lib/firebase-admin.js";

export default async function handler(req, res) {
    const admin = await requireSuperAdmin(req, res);
    if (!admin) return;

    const collection = admin.adminDb.collection("trustedSources");

    try {
        if (req.method === "GET") {
            const snapshot = await collection.get();

            return res.status(200).json({
                success: true,
                sources: snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }))
            });
        }

        const { id, name, url, description, category, action } =
            req.body || {};

        if (req.method === "POST") {
            if (
                typeof name !== "string" ||
                !name.trim() ||
                typeof url !== "string" ||
                !/^https:\/\/\S+$/i.test(url)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "A name and valid HTTPS URL are required."
                });
            }

            const ref = await collection.add({
                name: name.trim().slice(0, 120),
                url: url.trim().slice(0, 2048),
                description: String(description || "").slice(0, 1000),
                category: String(category || "General").slice(0, 60),
                active: true,
                createdAt: new Date(),
                createdBy: admin.uid
            });

            await writeAdminLog(
                admin.adminDb, admin, "source_created", "source", ref.id
            );

            return res.status(201).json({
                success: true,
                id: ref.id
            });
        }

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Missing source ID."
            });
        }

        const ref = collection.doc(id);
        const existing = await ref.get();

        if (!existing.exists) {
            return res.status(404).json({
                success: false,
                message: "Source not found."
            });
        }

        if (req.method === "PATCH") {
            if (action === "toggle") {
                await ref.update({
                    active: existing.data().active !== true
                });
            } else {
                if (
                    typeof name !== "string" ||
                    !name.trim() ||
                    typeof url !== "string" ||
                    !/^https:\/\/\S+$/i.test(url)
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "A name and valid HTTPS URL are required."
                    });
                }

                await ref.update({
                    name: name.trim().slice(0, 120),
                    url: url.trim().slice(0, 2048),
                    description: String(description || "").slice(0, 1000),
                    category: String(category || "General").slice(0, 60),
                    updatedAt: new Date(),
                    updatedBy: admin.uid
                });
            }

            await writeAdminLog(
                admin.adminDb, admin, "source_updated", "source", id
            );

            return res.status(200).json({ success: true });
        }

        if (req.method === "DELETE") {
            await ref.delete();

            await writeAdminLog(
                admin.adminDb, admin, "source_deleted", "source", id
            );

            return res.status(200).json({ success: true });
        }

        return res.status(405).json({ success: false });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Source management failed."
        });
    }
}

