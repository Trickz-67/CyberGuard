
document.addEventListener("DOMContentLoaded", () => {

    const scannerForm =
        document.getElementById("scannerForm");

    const urlInput =
        document.getElementById("urlInput");

    const scanButton =
        document.getElementById("scanButton");

    const scanButtonText =
        document.getElementById("scanButtonText");

    const clearButton =
        document.getElementById("clearButton");

    const loadingState =
        document.getElementById("loadingState");

    const resultSection =
        document.getElementById("resultSection");

    const resultContent =
        document.getElementById("resultContent");

    const errorMessage =
        document.getElementById("errorMessage");

    const errorText =
        document.getElementById("errorText");

    const yearElement =
        document.getElementById("currentYear");

    if (!scannerForm || !urlInput || !resultContent) {
        console.error("Scanner elements are missing.");
        return;
    }

    if (yearElement) {
        yearElement.textContent =
            new Date().getFullYear();
    }

    // -------------------------------------
    // RESET
    // -------------------------------------

    function hideResult() {
        resultSection.hidden = true;
        errorMessage.hidden = true;
        resultContent.replaceChildren();
    }

    function showLoading(loading) {
        loadingState.hidden = !loading;

        scanButton.disabled = loading;

        scanButtonText.textContent = loading
            ? "Đang phân tích..."
            : "Kiểm tra đường dẫn";
    }

    function showError(message) {
        errorText.textContent = message;

        errorMessage.hidden = false;
        resultSection.hidden = true;
    }

    clearButton?.addEventListener("click", () => {
        urlInput.value = "";
        urlInput.focus();
        hideResult();
    });

    // -------------------------------------
    // NORMALIZE URL
    // -------------------------------------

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
            throw new Error(
                "Chỉ hỗ trợ URL HTTP hoặc HTTPS hợp lệ."
            );
        }

        return parsed.href;
    }

    // -------------------------------------
    // DOM HELPERS
    // -------------------------------------

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;
    }

    function addSection(panel, heading, items) {
        if (!Array.isArray(items) || items.length === 0) {
            return;
        }

        const title = createElement(
            "h5",
            "result-detail-title",
            heading
        );

        panel.appendChild(title);

        items.forEach(item => {
            const element = createElement(
                "div",
                "threat-item"
            );

            const icon = createElement("i", "bi bi-info-circle");

            const text = createElement(
                "span",
                "",
                typeof item === "string"
                    ? item
                    : `${item.title}: ${item.explanation}`
            );

            element.append(icon, text);

            panel.appendChild(element);
        });
    }

    // -------------------------------------
    // RENDER RESULT
    // -------------------------------------

    function renderResult(data) {
        resultContent.replaceChildren();

        resultSection.hidden = false;
        errorMessage.hidden = true;

        const configurations = {
            danger: {
                title: "Phát hiện dấu hiệu nguy cơ",
                description:
                    "Google Safe Browsing đã ghi nhận URL này.",
                icon: "bi-shield-exclamation",
                css: "result-danger"
            },

            suspicious: {
                title: "Đường dẫn đáng ngờ",
                description:
                    "Hệ thống phát hiện các dấu hiệu cần được kiểm tra thêm.",
                icon: "bi-shield-fill-exclamation",
                css: "result-suspicious"
            },

            no_match: {
                title: "Không tìm thấy kết quả trùng khớp",
                description:
                    "Không tìm thấy URL trong danh sách nguy cơ đã kiểm tra.",
                icon: "bi-shield-check",
                css: "result-clear"
            },

            unknown: {
                title: "Chưa đủ dữ liệu đánh giá",
                description:
                    "Một hoặc nhiều nguồn dữ liệu không thể hoàn thành việc kiểm tra.",
                icon: "bi-question-circle",
                css: "result-unknown"
            }
        };

        const config = configurations[data.status];

        if (!config) {
            showError("Máy chủ trả về trạng thái không hợp lệ.");
            return;
        }

        const panel = createElement(
            "div",
            `result-panel ${config.css}`
        );

        // Status header

        const header = createElement("div", "result-status");

        const iconBox = createElement(
            "div",
            "result-status-icon"
        );

        iconBox.appendChild(
            createElement("i", `bi ${config.icon}`)
        );

        const statusText = createElement(
            "div",
            "result-status-text"
        );

        statusText.append(
            createElement("h4", "", config.title),
            createElement("p", "", config.description)
        );

        header.append(iconBox, statusText);

        // URL

        const urlBox = createElement(
            "div",
            "result-url",
            data.checkedUrl || ""
        );

        panel.append(header, urlBox);

        // Google threats

        if (data.threats?.length) {
            addSection(
                panel,
                "Các nguy cơ được ghi nhận",
                data.threats.map(item => item.name)
            );
        }

        // Heuristic signals

        addSection(
            panel,
            "Phân tích cấu trúc URL",
            data.heuristic?.signals
        );

        // Gemini analysis

        const ai = data.ai?.analysis;

        if (ai) {
            panel.appendChild(
                createElement(
                    "h5",
                    "result-detail-title",
                    "CyberGuard AI Analysis"
                )
            );

            panel.appendChild(
                createElement(
                    "p",
                    "result-explanation",
                    ai.riskSummary
                )
            );

            panel.appendChild(
                createElement(
                    "p",
                    "result-ai-summary",
                    ai.summary
                )
            );

            addSection(
                panel,
                "AI Indicators",
                ai.indicators
            );

            addSection(
                panel,
                "Khuyến nghị từ AI",
                ai.recommendations
            );
        } else {
            panel.appendChild(
                createElement(
                    "p",
                    "result-explanation",
                    "Gemini AI hiện không khả dụng. Kết quả vẫn được đánh giá dựa trên những nguồn dữ liệu còn hoạt động."
                )
            );
        }

        // Source information

        const source = createElement(
            "div",
            "result-source"
        );

        source.appendChild(
            createElement(
                "p",
                "",
                `Google Safe Browsing: ${
                    data.intelligence?.google?.available
                        ? "Đã kiểm tra"
                        : "Không khả dụng"
                }`
            )
        );

        source.appendChild(
            createElement(
                "p",
                "",
                `Gemini AI: ${
                    data.ai?.available
                        ? "Đã phân tích"
                        : "Không khả dụng"
                }`
            )
        );

        source.appendChild(
            createElement(
                "p",
                "",
                "Custom ML: Chưa tích hợp mô hình huấn luyện."
            )
        );

        const link = createElement("a", "");

        link.href =
            "https://developers.google.com/safe-browsing";

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        link.textContent = "Google Safe Browsing";

        source.appendChild(link);

        panel.appendChild(source);

        // Disclaimer

        panel.appendChild(
            createElement(
                "p",
                "result-explanation",
                "Kết quả là đánh giá hỗ trợ dựa trên dữ liệu hiện có, không phải chứng nhận an toàn tuyệt đối. Không mở đường dẫn đáng ngờ chỉ để kiểm chứng."
            )
        );

        resultContent.appendChild(panel);

        resultSection.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }

    // -------------------------------------
    // SCAN
    // -------------------------------------

    scannerForm.addEventListener(
        "submit",
        async event => {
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
                const controller = new AbortController();

                const timeout = setTimeout(
                    () => controller.abort(),
                    25000
                );

                let response;

                try {
                    response = await fetch("/api/scan", {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({
                            url: normalizedURL
                        }),

                        signal: controller.signal
                    });
                } finally {
                    clearTimeout(timeout);
                }

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message ||
                        "Không thể hoàn thành kiểm tra."
                    );
                }

                renderResult(data);

            } catch (error) {
                console.error(
                    "CyberGuard Scanner:",
                    error
                );

                showError(
                    error.name === "AbortError"
                        ? "Yêu cầu mất quá nhiều thời gian. Vui lòng thử lại."
                        : error.message ||
                          "Không thể kết nối với máy chủ."
                );

            } finally {
                showLoading(false);
            }
        }
    );

    console.log(
        "%cCyberGuard Hybrid AI Scanner",
        "color:#00D4FF;font-size:20px;font-weight:bold;"
    );

    console.log(
        "Google Safe Browsing + URL Intelligence + Gemini AI"
    );
});
