
export async function checkGoogleThreat(url) {
    const API_KEY =
        process.env.GOOGLE_SAFE_BROWSING_API_KEY;

    if (!API_KEY) {
        return {
            available: false,
            matches: [],
            error: "API_KEY_MISSING"
        };
    }

    const endpoint =
        "https://safebrowsing.googleapis.com/v5/urls:search";

    const params = new URLSearchParams();

    params.set("key", API_KEY);
    params.set("urls", url);
    params.set("alt", "json");

    const controller = new AbortController();

    const timeout = setTimeout(
        () => controller.abort(),
        8000
    );

    try {
        const response = await fetch(
            `${endpoint}?${params.toString()}`,
            {
                method: "GET",
                signal: controller.signal
            }
        );

        let data;

        try {
            data = await response.json();
        } catch {
            throw new Error("INVALID_GOOGLE_RESPONSE");
        }

        if (!response.ok) {
            console.error(
                "Google Safe Browsing error:",
                response.status
            );

            return {
                available: false,
                matches: [],
                error: "GOOGLE_API_ERROR"
            };
        }

        const threats = Array.isArray(data.threats)
            ? data.threats
            : [];

        const matches = threats.map(item => ({
            url: item.url || "",
            types: Array.isArray(item.threatTypes)
                ? item.threatTypes
                : []
        }));

        return {
            available: true,
            matches,
            source: "Google Safe Browsing v5"
        };

    } catch (error) {
        console.error(
            "Threat intelligence error:",
            error.name === "AbortError"
                ? "Request timeout"
                : error.message
        );

        return {
            available: false,
            matches: [],
            error: error.name === "AbortError"
                ? "GOOGLE_TIMEOUT"
                : "GOOGLE_CONNECTION_ERROR"
        };

    } finally {
        clearTimeout(timeout);
    }
}
