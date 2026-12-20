
import { analyzeURL } from "./lib/url-features.js";
import { checkGoogleThreat } from "./lib/threat-intel.js";
import { analyzeURLWithAI } from "./lib/ai-engine.js";

function getFinalStatus(google, heuristic, ai) {
    // A confirmed Google threat always takes priority.
    if (google.matches.length > 0) {
        return "danger";
    }

    // Heuristic and AI can raise suspicion,
    // but cannot independently confirm malware.
    if (
        heuristic.heuristicLevel === "high" ||
        heuristic.heuristicLevel === "medium" ||
        (
            ai.available &&
            ["medium", "high"].includes(
                ai.analysis.riskLevel
            )
        )
    ) {
        return "suspicious";
    }

    // If the reputation database is unavailable,
    // do not claim that the URL has no known threats.
    if (!google.available) {
        return "unknown";
    }

    return "no_match";
}

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");

    // 1. HTTP METHOD
    if (req.method !== "POST") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed."
        });
    }

    // 2. INPUT VALIDATION
    let body = req.body;

    if (typeof body === "string") {
        try {
            body = JSON.parse(body);
        } catch {
            return res.status(400).json({
                success: false,
                message: "Invalid request body."
            });
        }
    }

    const inputURL = body?.url;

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

    // 3. URL VALIDATION
    let parsedURL;

    try {
        let value = inputURL.trim();

        if (!/^https?:\/\//i.test(value)) {
            value = "https://" + value;
        }

        parsedURL = new URL(value);

    } catch {
        return res.status(400).json({
            success: false,
            message: "Invalid URL format."
        });
    }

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

    // 4. FEATURE EXTRACTION
    const urlAnalysis = analyzeURL(parsedURL);

    // 5. PARALLEL THREAT INTELLIGENCE + AI
    const [googleResult, aiResult] = await Promise.all([
        checkGoogleThreat(parsedURL.href),

        analyzeURLWithAI(
            parsedURL.href,
            urlAnalysis
        )
    ]);

    // 6. FINAL SECURITY ASSESSMENT
    const status = getFinalStatus(
        googleResult,
        urlAnalysis,
        aiResult
    );

    const threatNames = {
        MALWARE: "Malware - Phần mềm độc hại",

        SOCIAL_ENGINEERING:
            "Social Engineering - Lừa đảo trực tuyến",

        UNWANTED_SOFTWARE:
            "Unwanted Software - Phần mềm không mong muốn"
    };

    const threats = googleResult.matches.flatMap(match =>
        match.types.map(type => ({
            type,
            name: threatNames[type] || type,
            source: "Google Safe Browsing"
        }))
    );

    const messages = {
        danger:
            "Google Safe Browsing đã ghi nhận URL này trong danh sách nguy cơ.",

        suspicious:
            "Phát hiện một số dấu hiệu đáng ngờ cần kiểm tra thêm.",

        no_match:
            "Không tìm thấy URL trong danh sách nguy cơ đã kiểm tra.",

        unknown:
            "Chưa đủ dữ liệu để hoàn thành việc đánh giá an toàn."
    };

    // 7. RESPONSE
    return res.status(200).json({
        success: true,

        status,

        checkedUrl: parsedURL.href,

        message: messages[status],

        threats,

        heuristic: {
            level: urlAnalysis.heuristicLevel,
            suspiciousCount: urlAnalysis.suspiciousCount,
            signals: urlAnalysis.signals,
            features: urlAnalysis.features
        },

        ai: {
            available: aiResult.available,
            analysis: aiResult.available
                ? aiResult.analysis
                : null,
            error: aiResult.available
                ? null
                : aiResult.error
        },

        intelligence: {
            google: {
                available: googleResult.available,
                source: googleResult.available
                    ? googleResult.source
                    : null,
                error: googleResult.available
                    ? null
                    : googleResult.error
            },

            customModel: {
                status: "not_configured",
                message:
                    "Custom ML model will be integrated after dataset validation."
            }
        },

        timestamp: new Date().toISOString()
    });
}
