
import { auth, db } from "./firebase-config.js";
import { getUserProfile } from "./auth.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    addDoc,
    collection,
    onSnapshot,
    query,
    where,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* =========================================
   1. DOM ELEMENTS
========================================= */

const reportForm = document.getElementById("reportForm");
const reportTypeInput = document.getElementById("reportType");
const reportTargetInput = document.getElementById("reportTarget");
const reportDescriptionInput = document.getElementById("reportDescription");

const submitReportBtn = document.getElementById("submitReportBtn");
const reportError = document.getElementById("reportError");
const reportSuccess = document.getElementById("reportSuccess");

const reportList = document.getElementById("reportList");
const reportCount = document.getElementById("reportCount");

const reportsUserName = document.getElementById("reportsUserName");
const reportsAvatar = document.getElementById("reportsAvatar");

const descriptionCounter = document.getElementById("descriptionCounter");
const currentYear = document.getElementById("currentYear");


/* =========================================
   2. PAGE INITIALIZATION
========================================= */

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

setupMobileSidebar();
setupDescriptionCounter();


/* =========================================
   3. APPLICATION STATE
========================================= */

let currentUser = null;
let currentProfile = {};

let unsubscribeOwnReports = null;
let unsubscribeVerifiedReports = null;

let ownReports = [];
let verifiedReports = [];


/* =========================================
   4. AUTHENTICATION
========================================= */

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.replace("login.html");
        return;
    }

    currentUser = user;

    try {
        currentProfile = await getUserProfile(user.uid) || {};
    } catch (error) {
        console.error("Profile loading error:", error);
        currentProfile = {};
    }

    renderUser(user, currentProfile);
    loadCommunityReports(user.uid);

});


/* =========================================
   5. USER INFORMATION
========================================= */

function getUserName(user, profile = {}) {

    return (
        profile.name ||
        user.displayName ||
        user.email?.split("@")[0] ||
        "CyberGuard User"
    );

}


function getUserPhoto(user, profile = {}) {

    return (
        profile.photoURL ||
        user.photoURL ||
        ""
    );

}


function renderUser(user, profile = {}) {

    const displayName = getUserName(user, profile);
    const photoURL = getUserPhoto(user, profile);

    if (reportsUserName) {
        reportsUserName.textContent = displayName;
    }

    if (reportsAvatar) {

        reportsAvatar.textContent = "";

        if (photoURL) {

            reportsAvatar.style.backgroundImage =
                `url("${photoURL}")`;

            reportsAvatar.style.backgroundSize = "cover";
            reportsAvatar.style.backgroundPosition = "center";

        } else {

            reportsAvatar.style.backgroundImage = "none";
            reportsAvatar.textContent =
                displayName.charAt(0).toUpperCase();

        }

    }

}


/* =========================================
   6. DESCRIPTION COUNTER
========================================= */

function setupDescriptionCounter() {

    if (!reportDescriptionInput || !descriptionCounter) {
        return;
    }

    reportDescriptionInput.addEventListener("input", () => {

        descriptionCounter.textContent =
            `${reportDescriptionInput.value.length}/1000`;

    });

}


/* =========================================
   7. FORM MESSAGES
========================================= */

function showError(message) {

    if (!reportError || !reportSuccess) return;

    reportError.textContent = message;
    reportError.classList.add("visible");

    reportSuccess.textContent = "";
    reportSuccess.classList.remove("visible");

}


function showSuccess(message) {

    if (!reportError || !reportSuccess) return;

    reportSuccess.textContent = message;
    reportSuccess.classList.add("visible");

    reportError.textContent = "";
    reportError.classList.remove("visible");

}


function clearMessages() {

    if (reportError) {
        reportError.textContent = "";
        reportError.classList.remove("visible");
    }

    if (reportSuccess) {
        reportSuccess.textContent = "";
        reportSuccess.classList.remove("visible");
    }

}


/* =========================================
   8. VALIDATION
========================================= */

function validateReport(reportType, target, description) {

    const allowedTypes = [
        "phishing",
        "scam",
        "malware",
        "impersonation",
        "other"
    ];

    if (!allowedTypes.includes(reportType)) {
        return "Please select a valid report category.";
    }

    if (!target) {
        return "Please enter the suspicious target.";
    }

    if (target.length > 500) {
        return "The target must not exceed 500 characters.";
    }

    if (description.length > 1000) {
        return "The description must not exceed 1000 characters.";
    }

    return null;

}


/* =========================================
   9. SUBMIT REPORT
========================================= */

reportForm?.addEventListener("submit", async (event) => {

    event.preventDefault();
    clearMessages();

    if (!currentUser) {
        showError("Please sign in again.");
        return;
    }

    const reportType = reportTypeInput.value;
    const target = reportTargetInput.value.trim();
    const description = reportDescriptionInput.value.trim();

    const validationError = validateReport(
        reportType,
        target,
        description
    );

    if (validationError) {
        showError(validationError);
        return;
    }

    submitReportBtn.disabled = true;
    submitReportBtn.innerHTML = "<span>Submitting...</span>";

    try {

        const reporterName = getUserName(
            currentUser,
            currentProfile
        );

        const reporterPhotoURL = getUserPhoto(
            currentUser,
            currentProfile
        );

        await addDoc(collection(db, "reports"), {

            uid: currentUser.uid,

            reporterName: reporterName,

            reporterPhotoURL: reporterPhotoURL,

            reportType: reportType,

            target: target,

            description: description,

            status: "Pending",

            createdAt: serverTimestamp()

        });

        reportForm.reset();

        if (descriptionCounter) {
            descriptionCounter.textContent = "0/1000";
        }

        showSuccess(
            "Your report has been submitted successfully. Its status is Pending."
        );

    } catch (error) {

        console.error("Report submission error:", error);

        if (error.code === "permission-denied") {

            showError(
                "Permission denied. Please check your Firestore security rules."
            );

        } else {

            showError(
                "Unable to submit your report. Please try again later."
            );

        }

    } finally {

        submitReportBtn.disabled = false;

        submitReportBtn.innerHTML =
            "<span>Submit Report</span><span>→</span>";

    }

});


/* =========================================
   10. LOAD COMMUNITY REPORTS
========================================= */

function loadCommunityReports(uid) {

    if (unsubscribeOwnReports) {
        unsubscribeOwnReports();
    }

    if (unsubscribeVerifiedReports) {
        unsubscribeVerifiedReports();
    }

    ownReports = [];
    verifiedReports = [];

    showLoading();

    // Reports belonging to the signed-in user.
    const ownQuery = query(
        collection(db, "reports"),
        where("uid", "==", uid)
    );

    // Reports approved for the community.
    const verifiedQuery = query(
        collection(db, "reports"),
        where("status", "==", "Verified")
    );

    unsubscribeOwnReports = onSnapshot(
        ownQuery,
        (snapshot) => {

            ownReports = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data()
            }));

            combineAndRenderReports();

        },
        handleReportsError
    );


    unsubscribeVerifiedReports = onSnapshot(
        verifiedQuery,
        (snapshot) => {

            verifiedReports = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data()
            }));

            combineAndRenderReports();

        },
        handleReportsError
    );

}


function showLoading() {

    if (!reportList) return;

    reportList.replaceChildren();

    const loading = document.createElement("div");
    loading.className = "report-loading";
    loading.textContent = "Loading community reports...";

    reportList.appendChild(loading);

}


function handleReportsError(error) {

    console.error("Loading community reports error:", error);

    if (!reportList) return;

    reportList.replaceChildren();

    const container = document.createElement("div");
    container.className = "report-empty";

    const title = document.createElement("h3");
    title.textContent = "Unable to load reports";

    const message = document.createElement("p");
    message.textContent =
        "Please check your connection and Firestore security rules.";

    container.append(title, message);
    reportList.appendChild(container);

}


function combineAndRenderReports() {

    const reportMap = new Map();

    // Add verified community reports.
    verifiedReports.forEach((report) => {
        reportMap.set(report.id, report);
    });

    // Add the signed-in user's own reports,
    // including Pending and Rejected reports.
    ownReports.forEach((report) => {
        reportMap.set(report.id, report);
    });

    const reports = Array.from(reportMap.values());

    reports.sort((a, b) => {

        const dateA = a.createdAt?.toMillis?.() || 0;
        const dateB = b.createdAt?.toMillis?.() || 0;

        return dateB - dateA;

    });

    renderReports(reports);

}


/* =========================================
   11. CATEGORY LABELS
========================================= */

function getCategoryLabel(type) {

    const labels = {

        phishing: "Phishing / Fake website",
        scam: "Online scam",
        malware: "Malicious software",
        impersonation: "Impersonation",
        other: "Other suspicious activity"

    };

    return labels[type] || "Unknown category";

}


/* =========================================
   12. DATE FORMAT
========================================= */

function formatDate(timestamp) {

    if (!timestamp || typeof timestamp.toDate !== "function") {
        return "Just submitted";
    }

    return timestamp.toDate().toLocaleString("vi-VN", {

        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"

    });

}


/* =========================================
   13. CREATE REPORT AVATAR
========================================= */

function createReportAvatar(report) {

    const avatar = document.createElement("div");
    avatar.className = "report-author-avatar";

    const name = report.reporterName || "CyberGuard User";
    const photoURL = report.reporterPhotoURL || "";

    if (photoURL) {

        const image = document.createElement("img");

        image.src = photoURL;
        image.alt = `${name}'s avatar`;
        image.loading = "lazy";

        image.addEventListener("error", () => {

            avatar.replaceChildren();

            avatar.textContent =
                name.charAt(0).toUpperCase();

        });

        avatar.appendChild(image);

    } else {

        avatar.textContent =
            name.charAt(0).toUpperCase();

    }

    return avatar;

}


/* =========================================
   14. RENDER REPORT HISTORY
========================================= */

function renderReports(reports) {

    if (!reportList) return;

    reportList.replaceChildren();

    if (reportCount) {
        reportCount.textContent = `${reports.length} reports`;
    }

    if (reports.length === 0) {

        const empty = document.createElement("div");
        empty.className = "report-empty";

        const icon = document.createElement("div");
        icon.className = "empty-icon";
        icon.textContent = "▤";

        const title = document.createElement("h3");
        title.textContent = "No reports yet";

        const message = document.createElement("p");
        message.textContent =
            "Verified community reports and your own submissions will appear here.";

        empty.append(icon, title, message);
        reportList.appendChild(empty);

        return;

    }

    reports.forEach((report) => {

        const item = document.createElement("article");
        item.className = "report-item";

        // Author
        const author = document.createElement("div");
        author.className = "report-author";

        const avatar = createReportAvatar(report);

        const authorInfo = document.createElement("div");
        authorInfo.className = "report-author-info";

        const authorName = document.createElement("strong");
        authorName.textContent =
            report.reporterName || "CyberGuard User";

        const authorDate = document.createElement("span");
        authorDate.textContent = formatDate(report.createdAt);

        authorInfo.append(authorName, authorDate);
        author.append(avatar, authorInfo);


        // Category and status
        const top = document.createElement("div");
        top.className = "report-item-top";

        const information = document.createElement("div");

        const category = document.createElement("div");
        category.className = "report-item-category";
        category.textContent = getCategoryLabel(report.reportType);

        const target = document.createElement("div");
        target.className = "report-item-target";
        target.textContent = report.target || "No target provided";

        information.append(category, target);

        const status = document.createElement("span");
        status.className =
            `report-status ${String(report.status || "Pending").toLowerCase()}`;

        status.textContent =
            String(report.status || "Pending").toUpperCase();

        top.append(information, status);


        // Description
        const description = document.createElement("p");
        description.className = "report-item-description";
        description.textContent =
            report.description || "No description provided.";


        item.append(author, top, description);

        reportList.appendChild(item);

    });

}


/* =========================================
   15. MOBILE SIDEBAR
========================================= */

function setupMobileSidebar() {

    const sidebar = document.getElementById("sidebar");
    const menuButton = document.getElementById("mobileMenuBtn");
    const overlay = document.getElementById("sidebarOverlay");

    if (!sidebar || !menuButton || !overlay) {
        return;
    }

    function openSidebar() {

        sidebar.classList.add("open");
        overlay.classList.add("show");

    }

    function closeSidebar() {

        sidebar.classList.remove("open");
        overlay.classList.remove("show");

    }

    menuButton.addEventListener("click", () => {

        if (sidebar.classList.contains("open")) {
            closeSidebar();
        } else {
            openSidebar();
        }

    });

    overlay.addEventListener("click", closeSidebar);

    sidebar.querySelectorAll(".nav-link").forEach((link) => {
        link.addEventListener("click", closeSidebar);
    });

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {
            closeSidebar();
        }

    });

}
