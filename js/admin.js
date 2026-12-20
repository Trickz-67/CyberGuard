
import { auth } from "./firebase-config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";


// =============================================
// 1. GLOBAL VARIABLES
// =============================================

const $ = (selector) => document.querySelector(selector);

let currentUser = null;

let cache = {
    reports: [],
    users: [],
    sources: []
};

let activeTab = "reports";

let refreshSequence = 0;


// =============================================
// 2. MESSAGE SYSTEM
// =============================================

function showMessage(message, type = "info") {

    const bar = $("#adminMessage");

    if (!bar) return;

    bar.classList.remove("error", "success");

    if (type === "error") {
        bar.classList.add("error");
    }

    if (type === "success") {
        bar.classList.add("success");
    }

    const text = bar.querySelector(".message-text");

    if (text) {
        text.textContent = message;
    } else {
        bar.textContent = message;
    }

}


// =============================================
// 3. API REQUEST
// =============================================

async function api(path, options = {}) {

    if (!currentUser) {
        throw new Error("Admin session not found.");
    }

    const token = await currentUser.getIdToken();

    const response = await fetch(`/api/admin/${path}`, {

        ...options,

        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...(options.headers || {})
        }

    });

    let result;

    try {

        result = await response.json();

    } catch {

        throw new Error(
            `Server returned an invalid response (${response.status}).`
        );

    }

    if (!response.ok || !result.success) {

        throw new Error(
            result.message || `Admin request failed (${response.status}).`
        );

    }

    return result;

}


// =============================================
// 4. DOM ELEMENT HELPER
// =============================================

function el(tag, className = "", text) {

    const node = document.createElement(tag);

    if (className) {
        node.className = className;
    }

    if (text !== undefined && text !== null) {
        node.textContent = String(text);
    }

    return node;

}


// =============================================
// 5. BUTTON HELPER
// =============================================

function addButton(parent, text, className, callback) {

    const button = el("button", className, text);

    button.type = "button";

    button.addEventListener("click", async () => {

        if (button.disabled) return;

        button.disabled = true;

        try {

            await callback();

        } catch (error) {

            showMessage(
                error.message || "Action failed.",
                "error"
            );

        } finally {

            button.disabled = false;

        }

    });

    parent.appendChild(button);

    return button;

}


// =============================================
// 6. DATE FORMAT
// =============================================

function formatDate(value) {

    if (!value) {
        return "Unknown date";
    }

    let date;

    if (
        typeof value === "object" &&
        typeof value.seconds === "number"
    ) {

        date = new Date(value.seconds * 1000);

    } else if (
        typeof value === "object" &&
        typeof value._seconds === "number"
    ) {

        date = new Date(value._seconds * 1000);

    } else {

        date = new Date(value);

    }

    if (Number.isNaN(date.getTime())) {
        return "Unknown date";
    }

    return date.toLocaleString("vi-VN", {
        dateStyle: "medium",
        timeStyle: "short"
    });

}


// =============================================
// 7. COUNTER HELPER
// =============================================

function setCount(selector, count, label) {

    const node = $(selector);

    if (node) {
        node.textContent = `${count} ${label}`;
    }

}


// =============================================
// 8. LOAD DASHBOARD OVERVIEW
// =============================================

async function loadOverview() {

    const result = await api("overview");

    const stats = result.stats || {};

    [
        ["#statUsers", "users"],
        ["#statReports", "reports"],
        ["#statPending", "pending"],
        ["#statVerified", "verified"],
        ["#statSources", "sources"]

    ].forEach(([selector, key]) => {

        $(selector).textContent = Number(
            stats[key] ?? 0
        ).toLocaleString("vi-VN");

    });

}


// =============================================
// 9. SEARCH HELPER
// =============================================

function matches(value, query) {

    return String(value ?? "")
        .toLocaleLowerCase()
        .includes(query);

}


// =============================================
// 10. REPORTS MANAGEMENT
// =============================================

function renderReports() {

    const list = $("#reportsList");

    const query = $("#reportSearch")
        .value
        .trim()
        .toLocaleLowerCase();

    const statusFilter = $("#reportStatusFilter").value;

    const reports = cache.reports.filter(report => {

        const status = report.status || "Pending";

        const text = [
            report.target,
            report.reporterName,
            report.uid,
            report.reportType,
            report.description
        ].join(" ");

        return (
            (statusFilter === "all" || status === statusFilter) &&
            matches(text, query)
        );

    });

    list.replaceChildren();

    setCount(
        "#reportResultCount",
        reports.length,
        "reports"
    );

    if (!reports.length) {

        list.appendChild(
            el(
                "div",
                "empty-state",
                "No reports match the current search or filter."
            )
        );

        return;

    }

    reports.forEach(report => {

        const card = el("article", "record");

        const header = el("div", "record-header");

        const heading = el("div", "record-main");

        heading.appendChild(
            el(
                "h3",
                "",
                report.target || "Untitled report"
            )
        );

        const badge = el(
            "span",
            `status ${report.status || "Pending"}`,
            report.status || "Pending"
        );

        header.append(heading, badge);

        card.appendChild(header);


        // Reporter information

        const reporter = el("div", "reporter-row");

        if (report.reporterPhotoURL) {

            const avatar = el("img");

            avatar.src = report.reporterPhotoURL;

            avatar.alt = "";

            avatar.referrerPolicy = "no-referrer";

            avatar.onerror = () => avatar.remove();

            reporter.appendChild(avatar);

        }

        const reporterInfo = el("div", "reporter-info");

        reporterInfo.appendChild(
            el(
                "strong",
                "",
                report.reporterName || "Unknown reporter"
            )
        );

        reporterInfo.appendChild(
            el(
                "span",
                "",
                report.uid
                    ? `UID: ${report.uid}`
                    : "UID unavailable"
            )
        );

        reporter.appendChild(reporterInfo);

        card.appendChild(reporter);


        // Report metadata

        const meta = el("div", "record-meta");

        meta.append(

            el(
                "span",
                "",
                `Category · ${report.reportType || "Other"}`
            ),

            el(
                "span",
                "",
                `Submitted · ${formatDate(report.createdAt)}`
            )

        );

        card.appendChild(meta);


        // Report description

        card.appendChild(
            el(
                "p",
                "record-description",
                report.description || "No description provided."
            )
        );


        // Report actions

        const actions = el("div", "record-actions");

        if (report.status === "Pending") {

            addButton(
                actions,
                "✓ Approve",
                "approve",
                () => moderateReport(report.id, "approve")
            );

            addButton(
                actions,
                "× Reject",
                "reject",
                () => moderateReport(report.id, "reject")
            );

        }

        addButton(
            actions,
            "Delete report",
            "delete",
            async () => {

                if (
                    !confirm(
                        "Delete this report permanently? This action cannot be undone."
                    )
                ) {
                    return;
                }

                await api("reports", {
                    method: "DELETE",
                    body: JSON.stringify({
                        id: report.id
                    })
                });

                cache.reports = cache.reports.filter(
                    item => item.id !== report.id
                );

                renderReports();

                await Promise.all([
                    loadOverview()
                ]);

                showMessage(
                    "Report deleted.",
                    "success"
                );

            }
        );

        card.appendChild(actions);

        list.appendChild(card);

    });

}


// =============================================
// 11. LOAD REPORTS
// =============================================

async function loadReports() {

    $("#reportsList").innerHTML = `
        <div class="loading-state">
            <span class="loader"></span>
            Loading reports...
        </div>
    `;

    const result = await api("reports");

    cache.reports = Array.isArray(result.reports)
        ? result.reports
        : [];

    renderReports();

}


// =============================================
// 12. MODERATE REPORT
// =============================================

async function moderateReport(id, action) {

    await api("reports", {

        method: "PATCH",

        body: JSON.stringify({
            id,
            action
        })

    });

    await Promise.all([
        loadReports(),
        loadOverview()
    ]);

    showMessage(
        action === "approve"
            ? "Report approved successfully."
            : "Report rejected.",
        "success"
    );

}


// =============================================
// 13. USERS MANAGEMENT
// =============================================

function renderUsers() {

    const list = $("#usersList");

    const query = $("#userSearch")
        .value
        .trim()
        .toLocaleLowerCase();

    const filter = $("#userStatusFilter").value;

    const users = cache.users.filter(user => {

        const isAdmin = Boolean(user.isAdmin);

        const stateMatch =
            filter === "all" ||

            (
                filter === "active" &&
                !user.disabled &&
                !isAdmin
            ) ||

            (
                filter === "disabled" &&
                user.disabled
            ) ||

            (
                filter === "admin" &&
                isAdmin
            );

        return (
            stateMatch &&
            matches(
                [
                    user.displayName,
                    user.email,
                    user.uid
                ].join(" "),
                query
            )
        );

    });

    list.replaceChildren();

    setCount(
        "#userResultCount",
        users.length,
        "users"
    );

    if (!users.length) {

        list.appendChild(
            el(
                "div",
                "empty-state",
                "No users match the current search or filter."
            )
        );

        return;

    }

    users.forEach(user => {

        const card = el(
            "article",
            "record user-record"
        );

        const head = el("div", "user-head");

        const avatar = el(
            "div",
            "user-avatar",
            (
                user.displayName ||
                user.email ||
                "U"
            ).trim().charAt(0).toUpperCase()
        );

        const info = el("div", "user-main");

        info.appendChild(
            el(
                "h3",
                "",
                user.displayName || "Unnamed user"
            )
        );

        info.appendChild(
            el(
                "p",
                "",
                user.email || "No email address"
            )
        );

        head.append(avatar, info);


        // User status

        const statusText = user.isAdmin
            ? "Administrator"
            : user.disabled
                ? "Disabled"
                : "Active";

        head.appendChild(
            el(
                "span",
                `status ${user.disabled ? "Disabled" : "Active"}`,
                statusText
            )
        );

        card.appendChild(head);


        // User metadata

        const meta = el(
            "div",
            "record-meta user-meta"
        );

        meta.append(

            el(
                "span",
                "",
                `UID · ${user.uid || "Unavailable"}`
            ),

            el(
                "span",
                "",
                `Created · ${user.createdAt || "Unknown"}`
            )

        );

        card.appendChild(meta);


        // Protect administrator accounts

        if (user.isAdmin) {

            card.appendChild(
                el(
                    "p",
                    "admin-protected-note",
                    "◇ Privileged account — protected from user-management actions."
                )
            );

        } else {

            const actions = el(
                "div",
                "record-actions"
            );


            // Enable / Disable account

            addButton(
                actions,

                user.disabled
                    ? "Enable account"
                    : "Disable account",

                "secondary-button",

                async () => {

                    const action = user.disabled
                        ? "enable"
                        : "disable";

                    if (
                        !confirm(
                            `${action === "disable" ? "Disable" : "Enable"} this account?`
                        )
                    ) {
                        return;
                    }

                    await api("users", {

                        method: "PATCH",

                        body: JSON.stringify({
                            uid: user.uid,
                            action
                        })

                    });

                    await Promise.all([
                        loadUsers(),
                        loadOverview()
                    ]);

                    showMessage(
                        `Account ${action === "disable" ? "disabled" : "enabled"}.`,
                        "success"
                    );

                }
            );


            // Delete account

            addButton(
                actions,
                "Delete account",
                "delete",

                async () => {

                    if (
                        !confirm(
                            "Permanently delete this account? This action cannot be undone."
                        )
                    ) {
                        return;
                    }

                    await api("users", {

                        method: "DELETE",

                        body: JSON.stringify({
                            uid: user.uid
                        })

                    });

                    await Promise.all([
                        loadUsers(),
                        loadOverview()
                    ]);

                    showMessage(
                        "Account deleted.",
                        "success"
                    );

                }
            );

            card.appendChild(actions);

        }

        list.appendChild(card);

    });

}


// =============================================
// 14. LOAD USERS
// =============================================

async function loadUsers() {

    $("#usersList").innerHTML = `
        <div class="loading-state">
            <span class="loader"></span>
            Loading users...
        </div>
    `;

    const result = await api("users");

    cache.users = Array.isArray(result.users)
        ? result.users
        : [];

    renderUsers();

}


// =============================================
// 15. TRUSTED SOURCES MANAGEMENT
// =============================================

function renderSources() {

    const list = $("#sourcesList");

    const query = $("#sourceSearch")
        .value
        .trim()
        .toLocaleLowerCase();

    const filter = $("#sourceStatusFilter").value;

    const sources = cache.sources.filter(source => {

        const active = Boolean(source.active);

        return (

            (
                filter === "all" ||

                (
                    filter === "active" &&
                    active
                ) ||

                (
                    filter === "inactive" &&
                    !active
                )
            ) &&

            matches(
                [
                    source.name,
                    source.url,
                    source.category,
                    source.description
                ].join(" "),
                query
            )

        );

    });

    list.replaceChildren();

    setCount(
        "#sourceResultCount",
        sources.length,
        "sources"
    );

    if (!sources.length) {

        list.appendChild(
            el(
                "div",
                "empty-state",
                "No trusted sources match the current search or filter."
            )
        );

        return;

    }

    sources.forEach(source => {

        const card = el(
            "article",
            "record source-record"
        );

        const head = el(
            "div",
            "source-record-head"
        );

        const titleWrap = el(
            "div",
            "source-title-wrap"
        );

        titleWrap.appendChild(
            el(
                "div",
                "source-symbol",
                "◎"
            )
        );

        const titleInfo = el("div");

        titleInfo.appendChild(
            el(
                "h3",
                "",
                source.name || "Unnamed source"
            )
        );

        titleInfo.appendChild(
            el(
                "span",
                "source-category",
                source.category || "General"
            )
        );

        titleWrap.appendChild(titleInfo);

        head.append(

            titleWrap,

            el(
                "span",
                `status ${source.active ? "Active" : "Disabled"}`,
                source.active ? "Active" : "Inactive"
            )

        );

        card.appendChild(head);


        // Source URL

        const link = document.createElement("a");

        link.href = source.url;

        link.textContent = source.url;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        card.appendChild(link);


        // Source description

        if (source.description) {

            card.appendChild(
                el(
                    "p",
                    "record-description",
                    source.description
                )
            );

        }


        // Source actions

        const actions = el(
            "div",
            "record-actions"
        );


        // Edit source

        addButton(
            actions,
            "Edit details",
            "secondary-button",

            async () => {

                const name = prompt(
                    "Source name:",
                    source.name || ""
                );

                if (name === null) return;

                const url = prompt(
                    "HTTPS URL:",
                    source.url || ""
                );

                if (url === null) return;

                const category = prompt(
                    "Category:",
                    source.category || "General"
                );

                if (category === null) return;

                const description = prompt(
                    "Description:",
                    source.description || ""
                );

                if (description === null) return;

                await api("sources", {

                    method: "PATCH",

                    body: JSON.stringify({

                        id: source.id,
                        name,
                        url,
                        category,
                        description

                    })

                });

                await Promise.all([
                    loadSources(),
                    loadOverview()
                ]);

                showMessage(
                    "Trusted source updated.",
                    "success"
                );

            }
        );


        // Activate / Deactivate source

        addButton(
            actions,

            source.active
                ? "Deactivate"
                : "Activate",

            "secondary-button",

            async () => {

                await api("sources", {

                    method: "PATCH",

                    body: JSON.stringify({

                        id: source.id,
                        action: "toggle"

                    })

                });

                await Promise.all([
                    loadSources(),
                    loadOverview()
                ]);

                showMessage(
                    source.active
                        ? "Source deactivated."
                        : "Source activated.",
                    "success"
                );

            }
        );


        // Delete source

        addButton(
            actions,
            "Delete",
            "delete",

            async () => {

                if (
                    !confirm(
                        "Delete this trusted source? This action cannot be undone."
                    )
                ) {
                    return;
                }

                await api("sources", {

                    method: "DELETE",

                    body: JSON.stringify({
                        id: source.id
                    })

                });

                await Promise.all([
                    loadSources(),
                    loadOverview()
                ]);

                showMessage(
                    "Trusted source deleted.",
                    "success"
                );

            }
        );

        card.appendChild(actions);

        list.appendChild(card);

    });

}


// =============================================
// 16. LOAD TRUSTED SOURCES
// =============================================

async function loadSources() {

    $("#sourcesList").innerHTML = `
        <div class="loading-state">
            <span class="loader"></span>
            Loading trusted sources...
        </div>
    `;

    const result = await api("sources");

    cache.sources = Array.isArray(result.sources)
        ? result.sources
        : [];

    renderSources();

}


// =============================================
// 17. REFRESH OVERVIEW
// =============================================

async function refreshOverviewOnly() {

    try {

        await loadOverview();

    } catch (error) {

        showMessage(
            error.message,
            "error"
        );

    }

}


// =============================================
// 18. REFRESH ALL ADMIN DATA
// =============================================

async function refreshAll() {

    const sequence = ++refreshSequence;

    showMessage(
        "Refreshing administrative data..."
    );

    try {

        await Promise.all([

            loadOverview(),

            loadReports(),

            loadUsers(),

            loadSources()

        ]);

        if (sequence === refreshSequence) {

            showMessage(
                "Admin data refreshed.",
                "success"
            );

        }

    } catch (error) {

        if (sequence === refreshSequence) {

            showMessage(
                error.message,
                "error"
            );

        }

    }

}


// =============================================
// 19. TAB SWITCHING
// =============================================

function switchTab(name) {

    activeTab = name;

    document.querySelectorAll(".tab-button").forEach(button => {

        const selected = button.dataset.tab === name;

        button.classList.toggle(
            "active",
            selected
        );

        button.setAttribute(
            "aria-current",
            selected ? "page" : "false"
        );

    });

    [
        "reports",
        "users",
        "sources"
    ].forEach(key => {

        $(`#${key}Panel`).hidden = key !== name;

    });

}


// =============================================
// 20. TAB EVENT LISTENERS
// =============================================

document.querySelectorAll(".tab-button").forEach(button => {

    button.addEventListener("click", () => {

        switchTab(button.dataset.tab);

    });

});


// =============================================
// 21. SEARCH AND FILTER EVENTS
// =============================================

$("#reportSearch").addEventListener(
    "input",
    renderReports
);

$("#reportStatusFilter").addEventListener(
    "change",
    renderReports
);

$("#userSearch").addEventListener(
    "input",
    renderUsers
);

$("#userStatusFilter").addEventListener(
    "change",
    renderUsers
);

$("#sourceSearch").addEventListener(
    "input",
    renderSources
);

$("#sourceStatusFilter").addEventListener(
    "change",
    renderSources
);


// =============================================
// 22. REFRESH REPORTS BUTTON
// =============================================

$("#refreshReports").addEventListener(
    "click",
    async () => {

        try {

            await loadReports();

            await refreshOverviewOnly();

            showMessage(
                "Reports refreshed.",
                "success"
            );

        } catch (error) {

            showMessage(
                error.message,
                "error"
            );

        }

    }
);


// =============================================
// 23. REFRESH USERS BUTTON
// =============================================

$("#refreshUsers").addEventListener(
    "click",
    async () => {

        try {

            await loadUsers();

            await refreshOverviewOnly();

            showMessage(
                "Users refreshed.",
                "success"
            );

        } catch (error) {

            showMessage(
                error.message,
                "error"
            );

        }

    }
);


// =============================================
// 24. REFRESH SOURCES BUTTON
// =============================================

$("#refreshSources").addEventListener(
    "click",
    async () => {

        try {

            await loadSources();

            await refreshOverviewOnly();

            showMessage(
                "Trusted sources refreshed.",
                "success"
            );

        } catch (error) {

            showMessage(
                error.message,
                "error"
            );

        }

    }
);


// =============================================
// 25. ADD TRUSTED SOURCE
// =============================================

$("#sourceForm").addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();

        const button =
            event.submitter ||
            event.target.querySelector(
                'button[type="submit"]'
            );

        if (button) {
            button.disabled = true;
        }

        try {

            const url = $("#sourceUrl")
                .value
                .trim();

            if (!url.toLowerCase().startsWith("https://")) {

                throw new Error(
                    "Trusted source URL must start with https://"
                );

            }

            await api("sources", {

                method: "POST",

                body: JSON.stringify({

                    name: $("#sourceName").value.trim(),

                    url,

                    category: $("#sourceCategory")
                        .value
                        .trim(),

                    description: $("#sourceDescription")
                        .value
                        .trim()

                })

            });

            event.target.reset();

            await Promise.all([

                loadSources(),

                loadOverview()

            ]);

            showMessage(
                "Trusted source added successfully.",
                "success"
            );

        } catch (error) {

            showMessage(
                error.message,
                "error"
            );

        } finally {

            if (button) {
                button.disabled = false;
            }

        }

    }
);


// =============================================
// 26. ADMIN LOGOUT
// =============================================

$("#logoutButton").addEventListener(
    "click",
    async () => {

        const button = $("#logoutButton");

        button.disabled = true;

        try {

            await signOut(auth);

            window.location.replace(
                "admin-login.html"
            );

        } catch (error) {

            button.disabled = false;

            showMessage(
                error.message,
                "error"
            );

        }

    }
);


// =============================================
// 27. AUTHENTICATION & ADMIN ACCESS
// =============================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.replace(
            "admin-login.html"
        );

        return;

    }

    try {

        const token = await user.getIdTokenResult(true);

        if (
            token.claims.admin !== true ||
            token.claims.role !== "superadmin"
        ) {

            await signOut(auth);

            window.location.replace(
                "admin-login.html"
            );

            return;

        }

        currentUser = user;

        $("#adminEmail").textContent =
            user.email || "Administrator";

        await refreshAll();

    } catch (error) {

        console.error(
            "Admin session verification failed:",
            error
        );

        showMessage(
            "Unable to verify administrator access. Please sign in again.",
            "error"
        );

    }

});
