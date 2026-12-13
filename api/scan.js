
export default async function handler(req, res) {

    // =====================================
    // 1. CHECK HTTP METHOD
    // =====================================

    if (req.method !== "POST") {

        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });

    }


    // =====================================
    // 2. GET API KEY
    // =====================================

    const API_KEY = process.env.GOOGLE_SAFE_BROWSING_API_KEY;

    if (!API_KEY) {

        return res.status(500).json({
            success: false,
            message: "Server API configuration is missing."
        });

    }


    // =====================================
    // 3. VALIDATE INPUT
    // =====================================

    const inputURL = req.body?.url;

    if (
        typeof inputURL !== "string" ||
        inputURL.trim().length === 0 ||
        inputURL.length > 2048
    ) {

        return res.status(400).json({
            success: false,
            message: "Please provide a valid URL."
        });

    }


    let parsedURL;

    try {

        parsedURL = new URL(inputURL.trim());

    } catch {

        return res.status(400).json({
            success: false,
            message: "Invalid URL format."
        });

    }


    // Only allow HTTP and HTTPS URLs.

    if (
        !["http:", "https:"].includes(parsedURL.protocol) ||
        !parsedURL.hostname ||
        parsedURL.username ||
        parsedURL.password
    ) {

        return res.status(400).json({
            success: false,
            message: "Only valid HTTP or HTTPS URLs are accepted."
        });

    }


    // =====================================
    // 4. PREPARE GOOGLE API REQUEST
    // =====================================

    const endpoint =
        "https://safebrowsing.googleapis.com/v4/threatMatches:find";

    const requestBody = {

        client: {
            clientId: "cyberguard-spck",
            clientVersion: "1.0.0"
        },

        threatInfo: {

            threatTypes: [
                "MALWARE",
                "SOCIAL_ENGINEERING",
                "UNWANTED_SOFTWARE"
            ],

            platformTypes: [
                "ANY_PLATFORM"
            ],

            threatEntryTypes: [
                "URL"
            ],

            threatEntries: [
                {
                    url: parsedURL.href
                }
            ]

        }

    };


    // =====================================
    // 5. CALL GOOGLE SAFE BROWSING
    // =====================================

    try {

        const googleResponse = await fetch(
            `${endpoint}?key=${encodeURIComponent(API_KEY)}`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(requestBody)
            }
        );


        const googleData = await googleResponse.json();


        // Google API error.

        if (!googleResponse.ok) {

            console.error(
                "Safe Browsing API status:",
                googleResponse.status
            );

            return res.status(502).json({
                success: false,
                message: "The security database is temporarily unavailable."
            });

        }


        // =====================================
        // 6. PROCESS RESULTS
        // =====================================

        const matches = Array.isArray(googleData.matches)
            ? googleData.matches
            : [];


        const threatNames = {

            MALWARE: "Malware - Phần mềm độc hại",

            SOCIAL_ENGINEERING:
                "Social Engineering - Lừa đảo trực tuyến",

            UNWANTED_SOFTWARE:
                "Unwanted Software - Phần mềm không mong muốn"

        };


        const detectedThreats = matches.map(match => ({

            type: match.threatType,

            name:
                threatNames[match.threatType] ||
                "Unidentified threat",

            platform: match.platformType || "UNKNOWN"

        }));


        // =====================================
        // 7. RETURN RESULT
        // =====================================

        if (matches.length > 0) {

            return res.status(200).json({

                success: true,

                status: "danger",

                checkedUrl: parsedURL.href,

                message:
                    "Google Safe Browsing found a matching threat.",

                threats: detectedThreats,

                source: "Google Safe Browsing"

            });

        }


        return res.status(200).json({

            success: true,

            status: "no_match",

            checkedUrl: parsedURL.href,

            message:
                "No matching threat was found in the checked lists.",

            threats: [],

            source: "Google Safe Browsing"

        });


    } catch (error) {

        console.error("Scanner error:", error.message);

        return res.status(500).json({

            success: false,

            message: "Unable to complete the security check."

        });

    }

}
