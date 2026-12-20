
document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. DEMONSTRATION THREAT DATABASE
    // ==========================================

    const threats = [
        {
            id: "TG-001",
            domain: "secure-account-example.test",
            type: "Phishing",
            risk: "high",
            reported: "2026-12-18",
            status: "Under review",
            description: "Demo record representing an account impersonation attempt.",
            indicators: [
                "Unexpected account verification request",
                "Unusual login page",
                "Request for sensitive account information"
            ],
            advice: "Do not enter account credentials through unexpected links. Visit the official service website directly."
        },
        {
            id: "TG-002",
            domain: "download-example.test",
            type: "Malware",
            risk: "high",
            reported: "2026-12-17",
            status: "Reported",
            description: "Demo record representing a suspicious software download source.",
            indicators: [
                "Unverified software publisher",
                "Unexpected download prompt",
                "Unusual installation request"
            ],
            advice: "Download software only from official websites or trusted application stores."
        },
        {
            id: "TG-003",
            domain: "prize-example.test",
            type: "Scam",
            risk: "high",
            reported: "2026-12-16",
            status: "Under review",
            description: "Demo record representing a fake prize notification.",
            indicators: [
                "Unexpected prize notification",
                "Request for a payment to claim a prize",
                "Unverified organizer"
            ],
            advice: "Verify promotions through the official organizer. Do not pay unexpected claiming fees."
        },
        {
            id: "TG-004",
            domain: "unknown-example.test",
            type: "Suspicious Domain",
            risk: "medium",
            reported: "2026-12-15",
            status: "Pending review",
            description: "Demo record representing a domain requiring further investigation.",
            indicators: [
                "Limited information about the domain",
                "Unclear website ownership",
                "Unverified website purpose"
            ],
            advice: "Avoid sharing personal information until the website and its owner can be verified."
        },
        {
            id: "TG-005",
            domain: "login-example.test",
            type: "Phishing",
            risk: "high",
            reported: "2026-12-14",
            status: "Reported",
            description: "Demo record representing a login page impersonation.",
            indicators: [
                "Unexpected login request",
                "Inconsistent website identity",
                "Unusual account verification process"
            ],
            advice: "Check the website address carefully and use the official application or website."
        },
        {
            id: "TG-006",
            domain: "shop-example.test",
            type: "Scam",
            risk: "medium",
            reported: "2026-12-13",
            status: "Pending review",
            description: "Demo record representing a suspicious online shop.",
            indicators: [
                "Unclear seller information",
                "Unusually attractive offers",
                "Missing or unclear return policy"
            ],
            advice: "Research the seller and check independent reviews before making a purchase."
        },
        {
            id: "TG-007",
            domain: "news-example.test",
            type: "Suspicious Domain",
            risk: "low",
            reported: "2026-12-12",
            status: "Reviewed",
            description: "Demo record marked as low risk for interface demonstration.",
            indicators: [
                "Limited reputation information"
            ],
            advice: "Continue checking the website's identity and avoid trusting unverified claims."
        },
        {
            id: "TG-008",
            domain: "community-example.test",
            type: "Suspicious Domain",
            risk: "low",
            reported: "2026-12-11",
            status: "Reviewed",
            description: "Demo record marked as low risk for interface demonstration.",
            indicators: [
                "Limited available information"
            ],
            advice: "Use normal browsing precautions and verify information before sharing it."
        },
        {
            id: "TG-009",
            domain: "file-storage-example.test",
            type: "Malware",
            risk: "high",
            reported: "2026-12-10",
            status: "Under review",
            description: "Demo record representing an unverified file hosting service.",
            indicators: [
                "Unexpected executable downloads",
                "Unverified file source",
                "Unclear file publisher"
            ],
            advice: "Avoid opening unexpected files. Use trusted security software to check downloaded files."
        },
        {
            id: "TG-010",
            domain: "backup-example.test",
            type: "Ransomware",
            risk: "high",
            reported: "2026-12-09",
            status: "Reported",
            description: "Demo record representing a ransomware-related warning.",
            indicators: [
                "Unexpected file access warnings",
                "Unusual system behavior",
                "Unverified software activity"
            ],
            advice: "Keep offline or protected backups, update software and contact a qualified security professional if an infection is suspected."
        },
        {
            id: "TG-011",
            domain: "tracking-example.test",
            type: "Spyware",
            risk: "medium",
            reported: "2026-12-08",
            status: "Pending review",
            description: "Demo record representing a potentially unwanted monitoring application.",
            indicators: [
                "Unexpected permission requests",
                "Unknown application publisher",
                "Unusual background activity"
            ],
            advice: "Review application permissions and install applications only from trusted sources."
        },
        {
            id: "TG-012",
            domain: "verify-example.test",
            type: "Phishing",
            risk: "medium",
            reported: "2026-12-07",
            status: "Reviewed",
            description: "Demo record representing an unverified verification website.",
            indicators: [
                "Unexpected verification request",
                "Unclear website ownership"
            ],
            advice: "Do not provide personal information until the service is verified."
        }
    ];

    // ==========================================
    // 2. ELEMENT REFERENCES
    // ==========================================

    const searchInput = document.getElementById("searchInput");
    const riskFilter = document.getElementById("riskFilter");
    const typeFilter = document.getElementById("typeFilter");
    const statusFilter = document.getElementById("statusFilter");
    const sortFilter = document.getElementById("sortFilter");

    const tableBody = document.getElementById("threatTableBody");
    const resultCount = document.getElementById("resultCount");
    const emptyState = document.getElementById("emptyState");

    const clearSearch = document.getElementById("clearSearch");
    const resetFilters = document.getElementById("resetFilters");

    const paginationInfo = document.getElementById("paginationInfo");
    const paginationButtons = document.getElementById("paginationButtons");

    const totalReports = document.getElementById("totalReports");
    const highRiskCount = document.getElementById("highRiskCount");
    const mediumRiskCount = document.getElementById("mediumRiskCount");
    const lowRiskCount = document.getElementById("lowRiskCount");

    const modalElement = document.getElementById("threatModal");

    const pageSize = 6;
    let currentPage = 1;

    // ==========================================
    // 3. STATISTICS
    // ==========================================

    function updateStatistics() {

        totalReports.textContent = threats.length;

        highRiskCount.textContent =
            threats.filter(item => item.risk === "high").length;

        mediumRiskCount.textContent =
            threats.filter(item => item.risk === "medium").length;

        lowRiskCount.textContent =
            threats.filter(item => item.risk === "low").length;
    }

    // ==========================================
    // 4. FILTER DATA
    // ==========================================

    function getFilteredThreats() {

        const keyword = searchInput.value.trim().toLowerCase();

        let filtered = threats.filter(threat => {

            const searchableContent = [
                threat.id,
                threat.domain,
                threat.type,
                threat.status,
                threat.description
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableContent.includes(keyword);

            const matchesRisk =
                riskFilter.value === "all" ||
                threat.risk === riskFilter.value;

            const matchesType =
                typeFilter.value === "all" ||
                threat.type === typeFilter.value;

            const matchesStatus =
                statusFilter.value === "all" ||
                threat.status === statusFilter.value;

            return (
                matchesSearch &&
                matchesRisk &&
                matchesType &&
                matchesStatus
            );
        });

        // Sorting

        switch (sortFilter.value) {

            case "newest":
                filtered.sort((a, b) =>
                    b.reported.localeCompare(a.reported)
                );
                break;

            case "oldest":
                filtered.sort((a, b) =>
                    a.reported.localeCompare(b.reported)
                );
                break;

            case "risk": {
                const priority = {
                    high: 3,
                    medium: 2,
                    low: 1
                };

                filtered.sort((a, b) =>
                    priority[b.risk] - priority[a.risk]
                );
                break;
            }

            case "name":
                filtered.sort((a, b) =>
                    a.domain.localeCompare(b.domain)
                );
                break;
        }

        return filtered;
    }

    // ==========================================
    // 5. RENDER TABLE
    // ==========================================

    function renderThreats() {

        const filtered = getFilteredThreats();

        const totalPages = Math.ceil(filtered.length / pageSize);

        if (currentPage > totalPages) {
            currentPage = Math.max(1, totalPages);
        }

        const start = (currentPage - 1) * pageSize;

        const pageThreats = filtered.slice(
            start,
            start + pageSize
        );

        tableBody.replaceChildren();

        const riskLabels = {
            high: "High Risk",
            medium: "Suspicious",
            low: "Low Risk"
        };

        pageThreats.forEach(threat => {

            const row = document.createElement("tr");

            // Domain

            const domainCell = document.createElement("td");
            domainCell.className = "domain-cell";

            const domainName = document.createElement("span");
            domainName.textContent = threat.domain;

            const domainSubtitle = document.createElement("span");
            domainSubtitle.className = "domain-subtitle";
            domainSubtitle.textContent = threat.id;

            domainCell.append(domainName, domainSubtitle);

            // Type

            const typeCell = document.createElement("td");
            typeCell.textContent = threat.type;

            // Risk

            const riskCell = document.createElement("td");
            const riskBadge = document.createElement("span");

            riskBadge.className = `risk-badge risk-${threat.risk}`;
            riskBadge.textContent = riskLabels[threat.risk];

            riskCell.appendChild(riskBadge);

            // Reported date

            const dateCell = document.createElement("td");
            dateCell.textContent = threat.reported;

            // Status

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");

            statusBadge.className = "status-badge";
            statusBadge.textContent = threat.status;

            statusCell.appendChild(statusBadge);

            // Details button

            const actionCell = document.createElement("td");

            const detailButton = document.createElement("button");

            detailButton.type = "button";
            detailButton.className = "details-button";
            detailButton.innerHTML =
                'View details <i class="bi bi-arrow-up-right"></i>';

            detailButton.addEventListener("click", () => {
                showDetails(threat.id);
            });

            actionCell.appendChild(detailButton);

            row.append(
                domainCell,
                typeCell,
                riskCell,
                dateCell,
                statusCell,
                actionCell
            );

            tableBody.appendChild(row);
        });

        // Result count

        resultCount.textContent =
            `Showing ${filtered.length} of ${threats.length} demo records`;

        emptyState.style.display =
            filtered.length === 0 ? "block" : "none";

        document.querySelector(".table-responsive").style.display =
            filtered.length === 0 ? "none" : "block";

        // Pagination

        renderPagination(filtered.length, totalPages);
    }

    // ==========================================
    // 6. PAGINATION
    // ==========================================

    function renderPagination(totalItems, totalPages) {

        paginationButtons.replaceChildren();

        const start = totalItems === 0
            ? 0
            : (currentPage - 1) * pageSize + 1;

        const end = Math.min(
            currentPage * pageSize,
            totalItems
        );

        paginationInfo.textContent =
            `Showing ${start}-${end} of ${totalItems} records`;

        if (totalPages <= 1) return;

        function createButton(label, page, disabled, active = false) {

            const button = document.createElement("button");

            button.type = "button";
            button.textContent = label;
            button.className = "page-button";

            if (active) button.classList.add("active");
            if (disabled) button.disabled = true;

            button.addEventListener("click", () => {
                currentPage = page;
                renderThreats();
            });

            paginationButtons.appendChild(button);
        }

        createButton(
            "‹",
            currentPage - 1,
            currentPage === 1
        );

        for (let page = 1; page <= totalPages; page++) {

            createButton(
                page,
                page,
                false,
                page === currentPage
            );
        }

        createButton(
            "›",
            currentPage + 1,
            currentPage === totalPages
        );
    }

    // ==========================================
    // 7. THREAT DETAILS MODAL
    // ==========================================

    function addDetailRow(container, label, value) {

        const row = document.createElement("div");
        row.className = "detail-row";

        const labelElement = document.createElement("span");
        labelElement.className = "detail-label";
        labelElement.textContent = label;

        const valueElement = document.createElement("div");
        valueElement.className = "detail-value";
        valueElement.textContent = value;

        row.append(labelElement, valueElement);
        container.appendChild(row);
    }

    function showDetails(id) {

        const threat = threats.find(item => item.id === id);

        if (!threat) return;

        const details = document.getElementById("threatDetails");

        details.replaceChildren();

        addDetailRow(details, "Record ID", threat.id);
        addDetailRow(details, "URL / Domain", threat.domain);
        addDetailRow(details, "Threat type", threat.type);
        addDetailRow(details, "Risk level", threat.risk.toUpperCase());
        addDetailRow(details, "Reported date", threat.reported);
        addDetailRow(details, "Review status", threat.status);
        addDetailRow(details, "Description", threat.description);

        // Indicators

        const indicatorRow = document.createElement("div");
        indicatorRow.className = "detail-row";

        const indicatorTitle = document.createElement("span");
        indicatorTitle.className = "detail-label";
        indicatorTitle.textContent = "Potential indicators";

        const indicatorList = document.createElement("ul");
        indicatorList.className = "indicator-list";

        threat.indicators.forEach(indicator => {

            const item = document.createElement("li");
            item.textContent = indicator;

            indicatorList.appendChild(item);
        });

        indicatorRow.append(indicatorTitle, indicatorList);
        details.appendChild(indicatorRow);

        // Advice

        const adviceRow = document.createElement("div");
        adviceRow.className = "detail-advice";

        const adviceTitle = document.createElement("h6");
        adviceTitle.innerHTML =
            '<i class="bi bi-shield-check"></i> Security recommendation';

        const adviceText = document.createElement("p");
        adviceText.textContent = threat.advice;

        adviceRow.append(adviceTitle, adviceText);
        details.appendChild(adviceRow);

        bootstrap.Modal.getOrCreateInstance(modalElement).show();
    }

    // ==========================================
    // 8. SEARCH AND FILTER EVENTS
    // ==========================================

    function handleFilterChange() {
        currentPage = 1;
        renderThreats();
    }

    searchInput.addEventListener("input", handleFilterChange);
    riskFilter.addEventListener("change", handleFilterChange);
    typeFilter.addEventListener("change", handleFilterChange);
    statusFilter.addEventListener("change", handleFilterChange);
    sortFilter.addEventListener("change", handleFilterChange);

    clearSearch.addEventListener("click", () => {

        searchInput.value = "";

        handleFilterChange();

        searchInput.focus();
    });

    resetFilters.addEventListener("click", () => {

        searchInput.value = "";
        riskFilter.value = "all";
        typeFilter.value = "all";
        statusFilter.value = "all";
        sortFilter.value = "newest";

        currentPage = 1;

        renderThreats();
    });

    // ==========================================
    // 9. MOBILE SIDEBAR
    // ==========================================

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");
    const overlay = document.getElementById("sidebarOverlay");

    function closeSidebar() {
        sidebar.classList.remove("open");
        overlay.classList.remove("show");
    }

    menuToggle.addEventListener("click", () => {

        sidebar.classList.toggle("open");
        overlay.classList.toggle("show");
    });

    overlay.addEventListener("click", closeSidebar);

    sidebar.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeSidebar);
    });

    window.addEventListener("resize", () => {

        if (window.innerWidth > 767) {
            closeSidebar();
        }
    });

    // ==========================================
    // 10. FOOTER YEAR
    // ==========================================

    document.getElementById("currentYear").textContent =
        new Date().getFullYear();

    // ==========================================
    // 11. INITIALIZE
    // ==========================================

    updateStatistics();
    renderThreats();

});
