
const messageInput = document.getElementById("messageInput");
const charCounter = document.getElementById("charCounter");

const analyzeButton = document.getElementById("analyzeButton");
const clearButton = document.getElementById("clearButton");

const loadingState = document.getElementById("loadingState");
const errorMessage = document.getElementById("errorMessage");
const errorText = document.getElementById("errorText");
const resultSection = document.getElementById("resultSection");

document.getElementById("currentYear").textContent =
    new Date().getFullYear();

// Update character counter
messageInput.addEventListener("input", () => {
    charCounter.textContent =
        `${messageInput.value.length} / 12000`;
});

// Clear input and previous results
clearButton.addEventListener("click", () => {
    messageInput.value = "";
    charCounter.textContent = "0 / 12000";

    resultSection.hidden = true;
    errorMessage.hidden = true;

    messageInput.focus();
});

// Display an error
function showError(message) {
    errorText.textContent = message;
    errorMessage.hidden = false;
}

// Create safe result items
function createResultItem(title, description) {
    const item = document.createElement("div");
    item.className = "analysis-item";

    const heading = document.createElement("strong");
    heading.textContent = title;

    const paragraph = document.createElement("p");
    paragraph.textContent = description;

    item.append(heading, paragraph);

    return item;
}

// Render analysis result
function displayResult(data) {
    const riskCard = document.getElementById("riskCard");
    const riskIcon = document.getElementById("riskIcon");
    const riskLevel = document.getElementById("riskLevel");

    riskCard.className = "risk-card";

    const riskSettings = {
        low: {
            label: "Rủi ro thấp",
            className: "risk-low",
            icon: "bi-shield-check"
        },
        medium: {
            label: "Rủi ro trung bình",
            className: "risk-medium",
            icon: "bi-shield-exclamation"
        },
        high: {
            label: "Rủi ro cao",
            className: "risk-high",
            icon: "bi-shield-fill-exclamation"
        }
    };

    const risk = riskSettings[data.riskLevel] || riskSettings.medium;

    riskCard.classList.add(risk.className);
    riskIcon.innerHTML = "";
    
    const icon = document.createElement("i");
    icon.className = `bi ${risk.icon}`;
    riskIcon.appendChild(icon);

    riskLevel.textContent = risk.label;

    document.getElementById("riskSummary").textContent =
        data.riskSummary || "";

    document.getElementById("analysisSummary").textContent =
        data.summary || "";

    const warningList = document.getElementById("warningList");
    const recommendationList =
        document.getElementById("recommendationList");

    warningList.replaceChildren();
    recommendationList.replaceChildren();

    (data.indicators || []).forEach(item => {
        warningList.appendChild(
            createResultItem(item.title, item.explanation)
        );
    });

    (data.recommendations || []).forEach((item, index) => {
        recommendationList.appendChild(
            createResultItem(
                `Khuyến nghị ${index + 1}`,
                item
            )
        );
    });

    resultSection.hidden = false;
    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// Analyze content
analyzeButton.addEventListener("click", async () => {
    const content = messageInput.value.trim();

    errorMessage.hidden = true;
    resultSection.hidden = true;

    if (!content) {
        showError("Vui lòng nhập nội dung cần phân tích.");
        messageInput.focus();
        return;
    }

    if (content.length < 10) {
        showError("Nội dung quá ngắn. Hãy nhập thêm thông tin.");
        return;
    }

    analyzeButton.disabled = true;
    loadingState.hidden = false;

    try {
        const response = await fetch("/api/analyze", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ content })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Không thể phân tích nội dung."
            );
        }

        displayResult(data.analysis);

    } catch (error) {
        showError(
            error.message ||
            "Đã xảy ra lỗi. Vui lòng thử lại sau."
        );
    } finally {
        analyzeButton.disabled = false;
        loadingState.hidden = true;
    }
});
