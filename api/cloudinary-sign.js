
import { createHash } from "node:crypto";

import {
    cert,
    getApps,
    initializeApp
} from "firebase-admin/app";

import {
    getAuth
} from "firebase-admin/auth";


// ==========================================
// 1. INITIALIZE FIREBASE ADMIN
// ==========================================

function initializeFirebaseAdmin() {

    const existingApps = getApps();

    if (existingApps.length > 0) {
        return existingApps[0];
    }

    const serviceAccountString =
        process.env.FIREBASE_SERVICE_ACCOUNT;

    if (!serviceAccountString) {
        throw new Error(
            "Firebase service account configuration is missing."
        );
    }

    let serviceAccount;

    try {

        serviceAccount = JSON.parse(serviceAccountString);

        if (
            !serviceAccount.project_id ||
            !serviceAccount.client_email ||
            !serviceAccount.private_key
        ) {
            throw new Error("Missing service account fields.");
        }

        serviceAccount.private_key =
            serviceAccount.private_key.replace(/\\n/g, "\n");

    } catch {
        throw new Error(
            "Firebase service account configuration is invalid."
        );
    }

    return initializeApp({
        credential: cert(serviceAccount)
    });
}


// ==========================================
// 2. GENERATE CLOUDINARY SIGNATURE
// ==========================================

function generateCloudinarySignature(params, apiSecret) {

    const sortedParams = Object.keys(params)
        .sort()
        .map(key => `${key}=${params[key]}`)
        .join("&");

    return createHash("sha1")
        .update(sortedParams + apiSecret)
        .digest("hex");
}


// ==========================================
// 3. API HANDLER
// ==========================================

export default async function handler(req, res) {

    if (req.method !== "POST") {

        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

    try {

        // ==================================
        // CHECK CLOUDINARY CONFIGURATION
        // ==================================

        const cloudName =
            process.env.CLOUDINARY_CLOUD_NAME;

        const apiKey =
            process.env.CLOUDINARY_API_KEY;

        const apiSecret =
            process.env.CLOUDINARY_API_SECRET;

        if (!cloudName || !apiKey || !apiSecret) {

            return res.status(500).json({
                success: false,
                message: "Cloudinary configuration is missing."
            });
        }


        // ==================================
        // CHECK AUTHORIZATION HEADER
        // ==================================

        const authorization =
            req.headers.authorization || "";

        if (!authorization.startsWith("Bearer ")) {

            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        const idToken = authorization.slice(7).trim();

        if (!idToken) {

            return res.status(401).json({
                success: false,
                message: "Authentication token is missing."
            });
        }


        // ==================================
        // VERIFY FIREBASE TOKEN
        // ==================================

        const app = initializeFirebaseAdmin();

        let decodedToken;

        try {

            decodedToken = await getAuth(app)
                .verifyIdToken(idToken);

        } catch (error) {

            console.warn(
                "Firebase token verification failed:",
                error.code
            );

            return res.status(401).json({
                success: false,
                message: "Invalid or expired authentication token."
            });
        }

        const uid = decodedToken.uid;


        // ==================================
        // CREATE UPLOAD PARAMETERS
        // ==================================

        const timestamp =
            Math.floor(Date.now() / 1000);

        const folder =
            `cyberguard/avatars/${uid}`;

        const publicId = "avatar";

        const params = {
            folder,
            public_id: publicId,
            timestamp
        };


        // ==================================
        // GENERATE SIGNATURE
        // ==================================

        const signature =
            generateCloudinarySignature(
                params,
                apiSecret
            );


        // ==================================
        // RETURN SIGNED PARAMETERS
        // ==================================

        return res.status(200).json({

            success: true,

            cloudName,
            apiKey,
            timestamp,
            folder,
            publicId,
            signature

        });

    } catch (error) {

        console.error(
            "Cloudinary signing error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to generate upload signature."
        });
    }
}
