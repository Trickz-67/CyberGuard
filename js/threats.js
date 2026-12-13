
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. SAMPLE THREAT DATA
    // =====================================

    const threats = [
        {
            id: "TG-001",
            domain: "secure-account-example.test",
            type: "Phishing",
            risk: "high",
            reported: "2026-12-08",
            status: "Under review",
            description: "Demo record representing a reported account impersonation attempt."
        },
        {
            id: "TG-002",
            domain: "download-example.test",
            type: "Malware",
            risk: "high",
            reported: "2026-12-07",
            status: "Reported",
            description: "Demo record representing a suspicious software download domain."
        },
        {
            id: "TG-003",
            domain: "prize-example.test",
            type: "Scam",
            risk: "high",
            reported: "2026-12-06",
            status: "Under review",
            description: "Demo record representing a fake prize notification."
        },
        {
            id: "TG-004",
            domain: "unknown-example.test",
            type: "Suspicious Domain",
            risk: "medium",
            reported: "2026-12-05",
            status: "Pending review",
            description: "Demo record representing a domain that requires further investigation."
        },
        {
            id: "TG-005",
            domain: "login-example.test",
            type: "Phishing",
            risk: "high",
            reported: "2026-12-04",
            status: "Reported",
            description: "Demo record representing a login page impersonation."
        },
        {
            id: "TG-006",
            domain: "shop-example.test",
            type: "Scam",
            risk: "medium",
            reported: "2026-12-03",
            status: "Pending review",
            description: "Demo record representing a suspicious online shop."
        },
        {
            id: "TG-007",
            domain: "news-example.test",
            type: "Suspicious Domain",
            risk: "low",
            reported: "2026-12-02",
            status: "Reviewed",
            description: "Demo record marked as low risk for interface demonstration."
        },
        {
            id: "TG-008",
            domain: "community-example.test",
            type: "Suspicious Domain",
            risk: "low",
            reported: "2026-12-01",
            status: "Reviewed",
            description: "Demo record marked as low risk for interface demonstration."
        }
    ];

    // =====================================
    // 2. ELEMENTS
    // =====================================

    const searchInput = document.getElementById("searchInput");
    const riskFilter = document.getElementById("riskFilter");
    const typeFilter = document.getElementById("typeFilter");
    const tableBody = document.getElementById("threatTableBody");
    const resultCount = document.getElementById("resultCount");
    const emptyState = document.getElementById("emptyState");
    const clearSearch = document.getElementById("clearSearch");

    // =====================================
    // 3. RENDER TABLE
    // =====================================

    function renderThreats() {

        const keyword = searchInput.value.trim().toLowerCase();
        const selectedRisk = riskFilter.value;
        const selectedType = typeFilter.value;

        const filteredThreats = threats.filter(threat => {

            const matchesKeyword =
                threat.domain.toLowerCase().includes(keyword) ||
                threat.type.toLowerCase().includes(keyword) ||
                threat.id.toLowerCase().includes(keyword);

            const matchesRisk =
                selectedRisk === "all" || threat.risk === selectedRisk;

            const matchesType =
                selectedType === "all" || threat.type === selectedType;

            return matchesKeyword && matchesRisk && matchesType;
        });

        tableBody.innerHTML = "";

        filteredThreats.forEach(threat => {

            const riskLabels = {
                high: "High Risk",
                medium: "Suspicious",
                low: "Low Risk"
            };

            const riskClass = {
                high: "risk-high",
                medium: "risk-medium",
                low: "risk-low"
            };

            const row = document.createElement("tr");

            const cells = [
                {
                    className: "domain-cell",
                    html: `<span class="domain-name"></span><span class="domain-subtitle"></span>`
                }
            ];

            const domainCell = document.createElement("td");
            domainCell.className = "domain-cell";

            const domainName = document.createElement("span");
            domainName.textContent = threat.domain;

            const domainSubtitle = document.createElement("span");
            domainSubtitle.className = "domain-subtitle";
            domainSubtitle.textContent = threat.id;

            domainCell.append(domainName, domainSubtitle);

            const typeCell = document.createElement("td");
            typeCell.textContent = threat.type;

            const riskCell = document.createElement("td");
            const riskBadge = document.createElement("span");
            riskBadge.className = `risk-badge ${riskClass[threat.risk]}`;
            riskBadge.textContent = riskLabels[threat.risk];
            riskCell.appendChild(riskBadge);

            const dateCell = document.createElement("td");
            dateCell.textContent = threat.reported;

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");
            statusBadge.className = "status-badge";
            statusBadge.textContent = threat.status;
            statusCell.appendChild(statusBadge);

            const actionCell = document.createElement("td");
            const detailButton = document.createElement("button");
            detailButton.className = "details-button";
            detailButton.textContent = "Details";
            detailButton.type = "button";
            detailButton.addEventListener("click", () => showDetails(threat.id));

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

        resultCount.textContent =
            `Showing ${filteredThreats.length} of ${threats.length} sample records`;

        emptyState.style.display =
            filteredThreats.length === 0 ? "block" : "none";
    }

    // =====================================
    // 4. THREAT DETAILS
    // =====================================

    function showDetails(id) {

        const threat = threats.find(item => item.id === id);

        if (!threat) return;

        const details = document.getElementById("threatDetails");

        details.replaceChildren();

        const fields = [
            ["Record ID", threat.id],
            ["URL / Domain", threat.domain],
            ["Threat type", threat.type],
            ["Risk level", threat.risk.toUpperCase()],
            ["Reported date", threat.reported],
            ["Review status", threat.status],
            ["Description", threat.description]
        ];

        fields.forEach(([label, value]) => {

            const row = document.createElement("div");
            row.className = "detail-row";

            const labelElement = document.createElement("span");
            labelElement.className = "detail-label";
            labelElement.textContent = label;

            const valueElement = document.createElement("div");
            valueElement.className = "detail-value";
            valueElement.textContent = value;

            row.append(labelElement, valueElement);
            details.appendChild(row);
        });

        const modalElement = document.getElementById("threatModal");
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

        modal.show();
    }

    // =====================================
    // 5. SEARCH AND FILTER EVENTS
    // =====================================

    searchInput.addEventListener("input", renderThreats);
    riskFilter.addEventListener("change", renderThreats);
    typeFilter.addEventListener("change", renderThreats);

    clearSearch.addEventListener("click", () => {
        searchInput.value = "";
        renderThreats();
        searchInput.focus();
    });

    // =====================================
    // 6. MOBILE SIDEBAR
    // =====================================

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

    // =====================================
    // 7. FOOTER YEAR
    // =====================================

    document.getElementById("currentYear").textContent =
        new Date().getFullYear();

    // Initial render
    renderThreats();

});
