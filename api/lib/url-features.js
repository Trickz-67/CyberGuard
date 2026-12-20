
const IP_PATTERN =
    /^(?:\d{1,3}\.){3}\d{1,3}$/;

const SHORTENERS = [
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "is.gd",
    "cutt.ly",
    "rebrand.ly"
];

const BRANDS = [
    "google",
    "facebook",
    "microsoft",
    "apple",
    "paypal",
    "amazon",
    "netflix",
    "instagram",
    "telegram",
    "binance"
];

function getRegistrableApproximation(hostname) {
    const parts = hostname.split(".");

    return parts.length >= 2
        ? parts.slice(-2).join(".")
        : hostname;
}

export function analyzeURL(url) {
    const hostname = url.hostname.toLowerCase();
    const pathname = url.pathname;
    const fullURL = url.href;

    const signals = [];

    const isIPAddress = IP_PATTERN.test(hostname);

    const hasPunycode = hostname.includes("xn--");

    const subdomains = hostname.split(".");

    const tooManySubdomains = subdomains.length >= 5;

    const isHTTP = url.protocol === "http:";

    const isShortener = SHORTENERS.includes(hostname);

    const hasLongURL = fullURL.length > 150;

    const hasManyHyphens =
        (hostname.match(/-/g) || []).length >= 3;

    const hasUnusualPort =
        url.port !== "" &&
        !["80", "443"].includes(url.port);

    const hasAtSymbol =
        fullURL.includes("@");

    const hasEncodedCharacters =
        /%[0-9a-f]{2}/i.test(fullURL);

    const brandImpersonation = [];

    const rootDomain =
        getRegistrableApproximation(hostname);

    for (const brand of BRANDS) {
        const brandPattern = new RegExp(
            `(^|[^a-z0-9])${brand}([^a-z0-9]|$)`,
            "i"
        );

        if (
            brandPattern.test(hostname) &&
            !rootDomain.startsWith(brand + ".") &&
            rootDomain !== brand + ".com"
        ) {
            brandImpersonation.push(brand);
        }
    }

    if (isIPAddress) {
        signals.push(
            "Website sử dụng địa chỉ IP thay vì tên miền thông thường."
        );
    }

    if (hasPunycode) {
        signals.push(
            "Tên miền chứa ký tự Punycode cần được kiểm tra."
        );
    }

    if (tooManySubdomains) {
        signals.push(
            "Tên miền có số lượng subdomain lớn."
        );
    }

    if (isHTTP) {
        signals.push(
            "Website sử dụng HTTP thay vì HTTPS."
        );
    }

    if (isShortener) {
        signals.push(
            "Đây là dịch vụ rút gọn URL, đích đến chưa được xác định."
        );
    }

    if (hasLongURL) {
        signals.push(
            "Đường dẫn có độ dài bất thường."
        );
    }

    if (hasManyHyphens) {
        signals.push(
            "Tên miền chứa nhiều dấu gạch nối."
        );
    }

    if (hasUnusualPort) {
        signals.push(
            "URL sử dụng cổng mạng không phổ biến."
        );
    }

    if (hasAtSymbol) {
        signals.push(
            "URL chứa ký tự @, cần kiểm tra cấu trúc."
        );
    }

    if (hasEncodedCharacters) {
        signals.push(
            "URL chứa các ký tự được mã hóa."
        );
    }

    if (brandImpersonation.length > 0) {
        signals.push(
            "Tên miền có dấu hiệu nhắc đến thương hiệu nổi tiếng."
        );
    }

    const suspiciousCount = [
        isIPAddress,
        hasPunycode,
        tooManySubdomains,
        hasLongURL,
        hasManyHyphens,
        hasUnusualPort,
        hasAtSymbol,
        brandImpersonation.length > 0
    ].filter(Boolean).length;

    let heuristicLevel = "low";

    if (suspiciousCount >= 3) {
        heuristicLevel = "high";
    } else if (suspiciousCount >= 1) {
        heuristicLevel = "medium";
    }

    return {
        hostname,
        protocol: url.protocol,
        urlLength: fullURL.length,
        pathLength: pathname.length,

        features: {
            isIPAddress,
            hasPunycode,
            tooManySubdomains,
            isHTTP,
            isShortener,
            hasLongURL,
            hasManyHyphens,
            hasUnusualPort,
            hasAtSymbol,
            hasEncodedCharacters,
            brandImpersonation
        },

        suspiciousCount,
        heuristicLevel,
        signals
    };
}
