
/* =========================================
   1. SELECT HTML ELEMENTS
========================================= */

const scannerForm = document.getElementById("scannerForm");

const urlInput = document.getElementById("urlInput");

const scanButton = document.getElementById("scanButton");

const scanButtonText = document.getElementById("scanButtonText");

const clearButton = document.getElementById("clearButton");

const loadingState = document.getElementById("loadingState");

const resultSection = document.getElementById("resultSection");

const resultContent = document.getElementById("resultContent");

const errorMessage = document.getElementById("errorMessage");

const errorText = document.getElementById("errorText");

const yearElement = document.getElementById("currentYear");


/* =========================================
   2. CURRENT YEAR
========================================= */

if (yearElement) {

    yearElement.textContent = new Date().getFullYear();

}


/* =========================================
   3. CLEAR INPUT
========================================= */

clearButton.addEventListener("click", () => {

    urlInput.value = "";

    urlInput.focus();

    hideResult();

});


/* =========================================
   4. SHOW / HIDE STATES
========================================= */

function hideResult() {

    resultSection.hidden = true;

    errorMessage.hidden = true;

}


function showLoading(isLoading) {

    loadingState.hidden = !isLoading;

    scanButton.disabled = isLoading;

    scanButtonText.textContent = isLoading
        ? "Đang kiểm tra..."
        : "Kiểm tra đường dẫn";

}


function showError(message) {

    errorText.textContent = message;

    errorMessage.hidden = false;

    resultSection.hidden = true;

}


/* =========================================
   5. FORMAT URL
========================================= */

function normalizeURL(value) {

    let input = value.trim();

    if (!input) {

        throw new Error("Vui lòng nhập đường dẫn.");

    }


    if (!/^https?:\/\//i.test(input)) {

        input = "https://" + input;

    }


    let parsed;

    try {

        parsed = new URL(input);

    } catch {

        throw new Error("Đường dẫn không hợp lệ.");

    }


    if (
        !["http:", "https:"].includes(parsed.protocol) ||
        !parsed.hostname ||
        parsed.username ||
        parsed.password
    ) {

        throw new Error("Chỉ hỗ trợ URL HTTP hoặc HTTPS hợp lệ.");

    }


    return parsed.href;

}


/* =========================================
   6. THREAT NAME
========================================= */

function getThreatDescription(type) {

    const descriptions = {

        MALWARE:
            "Website có liên quan đến phần mềm độc hại.",

        SOCIAL_ENGINEERING:
            "Website có dấu hiệu lừa đảo hoặc giả mạo.",

        UNWANTED_SOFTWARE:
            "Website có liên quan đến phần mềm không mong muốn."

    };

    return descriptions[type] || "Phát hiện dấu hiệu nguy cơ.";

}


/* =========================================
   7. RENDER RESULT
========================================= */

function renderResult(data) {

    resultSection.hidden = false;

    errorMessage.hidden = true;


    const isDanger = data.status === "danger";

    const statusClass = isDanger
        ? "result-danger"
        : "result-clear";


    const statusIcon = isDanger
        ? "bi-shield-exclamation"
        : "bi-shield-check";


    const statusTitle = isDanger
        ? "Phát hiện dấu hiệu nguy cơ"
        : "Không tìm thấy kết quả trùng khớp";


    const statusDescription = isDanger
        ? "URL có kết quả khớp với dữ liệu nguy cơ của Google Safe Browsing."
        : "Không tìm thấy URL trong các danh sách nguy cơ đã kiểm tra.";


    const safeURL = data.checkedUrl || "";


    resultContent.replaceChildren();


    const panel = document.createElement("div");

    panel.className = `result-panel ${statusClass}`;


    // Status header

    const statusHeader = document.createElement("div");

    statusHeader.className = "result-status";


    const icon = document.createElement("div");

    icon.className = "result-status-icon";

    const iconElement = document.createElement("i");

    iconElement.className = `bi ${statusIcon}`;

    icon.appendChild(iconElement);


    const statusText = document.createElement("div");

    const title = document.createElement("h4");

    title.textContent = statusTitle;

    const description = document.createElement("p");

    description.textContent = statusDescription;


    statusText.append(title, description);

    statusHeader.append(icon, statusText);


    // URL display

    const urlBox = document.createElement("div");

    urlBox.className = "result-url";

    urlBox.textContent = safeURL;


    panel.append(statusHeader, urlBox);


    // Threat information

    if (isDanger && Array.isArray(data.threats)) {

        const threatTitle = document.createElement("h5");

        threatTitle.className = "result-detail-title";

        threatTitle.textContent = "Các dấu hiệu được ghi nhận";


        panel.appendChild(threatTitle);


        data.threats.forEach(threat => {

            const item = document.createElement("div");

            item.className = "threat-item";


            const itemIcon = document.createElement("i");

            itemIcon.className = "bi bi-exclamation-triangle-fill";


            const itemText = document.createElement("span");

            itemText.textContent =
                `${threat.name}: ${getThreatDescription(threat.type)}`;


            item.append(itemIcon, itemText);

            panel.appendChild(item);

        });

    }


    // Explanation

    const explanation = document.createElement("p");

    explanation.className = "result-explanation";

    explanation.textContent = isDanger

        ? "Khuyến nghị: Không tiếp tục truy cập, không cung cấp thông tin cá nhân và không tải nội dung từ đường dẫn này. Hãy xác minh với nguồn chính thức."

        : "Lưu ý: Không tìm thấy kết quả khớp không có nghĩa website chắc chắn an toàn. Hãy kiểm tra tên miền và nguồn gửi liên kết trước khi truy cập.";


    panel.appendChild(explanation);


    // Source attribution

    const source = document.createElement("span");

    source.className = "result-source";

    source.append(
        document.createTextNode("Nguồn dữ liệu: ")
    );


    const sourceLink = document.createElement("a");

    sourceLink.href = "https://developers.google.com/safe-browsing";

    sourceLink.target = "_blank";

    sourceLink.rel = "noopener noreferrer";

    sourceLink.textContent = "Google Safe Browsing";


    source.appendChild(sourceLink);

    panel.appendChild(source);


    resultContent.appendChild(panel);

    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

}


/* =========================================
   8. SCAN URL
========================================= */

scannerForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    hideResult();


    let normalizedURL;

    try {

        normalizedURL = normalizeURL(urlInput.value);

    } catch (error) {

        showError(error.message);

        return;

    }


    showLoading(true);


    try {

        const response = await fetch("/api/scan", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                url: normalizedURL
            })

        });


        const data = await response.json();


        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Không thể hoàn thành kiểm tra."
            );

        }


        renderResult(data);


    } catch (error) {

        console.error("Scanner request error:", error);

        showError(
            error.message ||
            "Không thể kết nối với máy chủ. Vui lòng thử lại."
        );

    } finally {

        showLoading(false);

    }

});


/* =========================================
   9. CONSOLE INFORMATION
========================================= */

console.log(
    "%cCyberGuard Link Scanner",
    "color: #00D4FF; font-size: 20px; font-weight: bold;"
);

console.log(
    "%cPowered by Google Safe Browsing API",
    "color: #94A3B8; font-size: 12px;"
);
