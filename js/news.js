
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. SAMPLE ARTICLES
    // =====================================

    const articles = [

        {
            id: "news-001",
            title: "How phishing attacks manipulate online users",
            category: "Phishing",
            date: "2026-12-08",
            readTime: "5 min read",
            icon: "bi-envelope-exclamation",
            visual: "visual-phishing",
            description: "Learn how phishing messages imitate trusted organizations and attempt to manipulate users.",
            sections: [
                {
                    heading: "What is phishing?",
                    text: "Phishing is a form of social engineering in which someone attempts to trick people into revealing sensitive information or performing an unsafe action by pretending to be a trustworthy person or organization."
                },
                {
                    heading: "Common warning signs",
                    list: [
                        "Unexpected requests for personal information.",
                        "Messages that create unnecessary urgency.",
                        "Links that do not match the claimed organization.",
                        "Unexpected attachments or unusual requests."
                    ]
                },
                {
                    heading: "How to stay safe",
                    text: "Verify unexpected requests through an independent official channel. Avoid opening suspicious links and never share passwords or verification codes in response to unsolicited messages."
                }
            ]
        },

        {
            id: "news-002",
            title: "Understanding malware and its impact on devices",
            category: "Malware",
            date: "2026-12-07",
            readTime: "6 min read",
            icon: "bi-bug-fill",
            visual: "visual-malware",
            description: "An introduction to malware, common categories and why keeping software updated matters.",
            sections: [
                {
                    heading: "What is malware?",
                    text: "Malware is software designed to perform harmful or unauthorized actions on a computer or other digital device."
                },
                {
                    heading: "Common categories",
                    list: [
                        "Viruses: malicious code that can attach itself to other files.",
                        "Ransomware: malware that restricts access to data or systems.",
                        "Spyware: software that secretly collects information.",
                        "Trojans: programs that disguise their true purpose."
                    ]
                },
                {
                    heading: "Basic protection",
                    text: "Keep your operating system and applications updated, use reputable security software, and only install programs from trusted sources."
                }
            ]
        },

        {
            id: "news-003",
            title: "Why personal data protection is essential",
            category: "Data Security",
            date: "2026-12-06",
            readTime: "4 min read",
            icon: "bi-database-lock",
            visual: "visual-data",
            description: "Explore the importance of protecting personal information in an increasingly connected world.",
            sections: [
                {
                    heading: "Understanding personal data",
                    text: "Personal data includes information that identifies or relates to an individual, such as contact details, account information and other identifying records."
                },
                {
                    heading: "Why protection matters",
                    text: "Poor data protection can expose individuals to impersonation, fraud and unwanted disclosure of private information."
                },
                {
                    heading: "Good data habits",
                    list: [
                        "Use unique passwords for important accounts.",
                        "Enable multi-factor authentication where available.",
                        "Limit the personal information shared publicly.",
                        "Review privacy settings regularly."
                    ]
                }
            ]
        },

        {
            id: "news-004",
            title: "The importance of understanding cyber attacks",
            category: "Cyber Attacks",
            date: "2026-12-05",
            readTime: "7 min read",
            icon: "bi-shield-exclamation",
            visual: "visual-attack",
            description: "Understand the general impact of cyber attacks on individuals and organizations.",
            sections: [
                {
                    heading: "What is a cyber attack?",
                    text: "A cyber attack is an attempt to gain unauthorized access to digital systems, disrupt services or compromise information."
                },
                {
                    heading: "Possible consequences",
                    list: [
                        "Loss of access to important information.",
                        "Disruption of digital services.",
                        "Exposure of confidential information.",
                        "Financial and reputational damage."
                    ]
                },
                {
                    heading: "Reducing risks",
                    text: "Organizations and individuals can reduce exposure through security updates, access controls, backups, awareness training and incident response planning."
                }
            ]
        },

        {
            id: "news-005",
            title: "Five habits that improve your online safety",
            category: "Security Tips",
            date: "2026-12-04",
            readTime: "3 min read",
            icon: "bi-lightbulb-fill",
            visual: "visual-tips",
            description: "Simple habits that can help make everyday internet use safer.",
            sections: [
                {
                    heading: "Build safer digital habits",
                    list: [
                        "Use strong and unique passwords.",
                        "Enable multi-factor authentication.",
                        "Think carefully before clicking unfamiliar links.",
                        "Keep your devices and applications updated.",
                        "Back up important files regularly."
                    ]
                },
                {
                    heading: "Consistency matters",
                    text: "Cybersecurity is not a single action. Small, consistent habits can help reduce common online risks."
                }
            ]
        },

        {
            id: "news-006",
            title: "Why multi-factor authentication matters",
            category: "Security Tips",
            date: "2026-12-03",
            readTime: "4 min read",
            icon: "bi-key-fill",
            visual: "visual-password",
            description: "Discover how an additional verification step can strengthen account security.",
            sections: [
                {
                    heading: "What is multi-factor authentication?",
                    text: "Multi-factor authentication (MFA) requires more than one type of verification before granting access to an account."
                },
                {
                    heading: "Why use it?",
                    text: "MFA can provide an additional layer of protection when a password is exposed or reused."
                },
                {
                    heading: "Recommended habits",
                    list: [
                        "Enable MFA on important accounts.",
                        "Use an authenticator app or passkey when supported.",
                        "Never share one-time verification codes.",
                        "Review account recovery options."
                    ]
                }
            ]
        }

    ];

    // =====================================
    // 2. ELEMENTS
    // =====================================

    const newsGrid = document.getElementById("newsGrid");
    const newsSearch = document.getElementById("newsSearch");
    const categoryList = document.getElementById("categoryList");
    const articleCount = document.getElementById("articleCount");
    const emptyState = document.getElementById("emptyState");
    const clearSearch = document.getElementById("clearSearch");

    let activeCategory = "all";

    // =====================================
    // 3. RENDER ARTICLES
    // =====================================

    function renderArticles() {

        const keyword = newsSearch.value.trim().toLowerCase();

        const filteredArticles = articles.filter(article => {

            const matchesCategory =
                activeCategory === "all" ||
                article.category === activeCategory;

            const searchableText = (
                article.title + " " +
                article.category + " " +
                article.description
            ).toLowerCase();

            const matchesSearch = searchableText.includes(keyword);

            return matchesCategory && matchesSearch;
        });

        newsGrid.replaceChildren();

        filteredArticles.forEach(article => {

            const card = document.createElement("article");
            card.className = "news-card";

            const visual = document.createElement("div");
            visual.className = `news-card-visual ${article.visual}`;

            const icon = document.createElement("i");
            icon.className = `bi ${article.icon}`;

            visual.appendChild(icon);

            const body = document.createElement("div");
            body.className = "news-card-body";

            const meta = document.createElement("div");
            meta.className = "news-card-meta";

            const category = document.createElement("span");
            category.className = "category-tag";
            category.textContent = article.category;

            const date = document.createElement("span");
            date.className = "news-date";
            date.textContent = article.date;

            meta.append(category, date);

            const title = document.createElement("h3");
            title.textContent = article.title;

            const description = document.createElement("p");
            description.textContent = article.description;

            const footer = document.createElement("div");
            footer.className = "news-card-footer";

            const readTime = document.createElement("span");
            readTime.className = "read-time";
            readTime.textContent = article.readTime;

            const readButton = document.createElement("button");
            readButton.className = "article-link";
            readButton.type = "button";
            readButton.textContent = "Read more →";

            readButton.addEventListener("click", () => {
                openArticle(article);
            });

            footer.append(readTime, readButton);

            body.append(meta, title, description, footer);

            card.append(visual, body);

            newsGrid.appendChild(card);

        });

        articleCount.textContent =
            `${filteredArticles.length} Articles`;

        emptyState.style.display =
            filteredArticles.length === 0 ? "block" : "none";
    }

    // =====================================
    // 4. CATEGORY FILTER
    // =====================================

    categoryList.addEventListener("click", event => {

        const button = event.target.closest(".category-button");

        if (!button) return;

        document.querySelectorAll(".category-button").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        activeCategory = button.dataset.category;

        renderArticles();

    });

    // =====================================
    // 5. SEARCH
    // =====================================

    newsSearch.addEventListener("input", renderArticles);

    clearSearch.addEventListener("click", () => {

        newsSearch.value = "";

        renderArticles();

        newsSearch.focus();

    });

    // =====================================
    // 6. OPEN ARTICLE MODAL
    // =====================================

    function openArticle(article) {

        document.getElementById("modalTitle").textContent =
            article.title;

        document.getElementById("modalMeta").textContent =
            `${article.category} · ${article.date} · ${article.readTime}`;

        const content = document.getElementById("modalContent");

        content.replaceChildren();

        article.sections.forEach(section => {

            const heading = document.createElement("h3");
            heading.textContent = section.heading;

            content.appendChild(heading);

            if (section.text) {

                const paragraph = document.createElement("p");
                paragraph.textContent = section.text;

                content.appendChild(paragraph);

            }

            if (section.list) {

                const list = document.createElement("ul");

                section.list.forEach(item => {

                    const listItem = document.createElement("li");
                    listItem.textContent = item;

                    list.appendChild(listItem);

                });

                content.appendChild(list);

            }

        });

        const modalElement = document.getElementById("articleModal");

        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

        modal.show();

    }

    // =====================================
    // 7. FEATURED ARTICLE
    // =====================================

    const featuredButton = document.querySelector(
        '[data-article="featured"]'
    );

    featuredButton.addEventListener("click", () => {

        openArticle({
            title: "Why cybersecurity awareness matters more than ever",
            category: "Cybersecurity",
            date: "Educational content",
            readTime: "6 min read",
            sections: [
                {
                    heading: "The digital world is changing",
                    text: "People use online services for communication, education, entertainment and everyday activities. As digital dependence increases, understanding basic cybersecurity becomes increasingly important."
                },
                {
                    heading: "Awareness helps prevent common mistakes",
                    list: [
                        "Recognize suspicious messages.",
                        "Check website addresses before sharing information.",
                        "Protect account credentials.",
                        "Keep software updated.",
                        "Know how to report suspicious activity."
                    ]
                },
                {
                    heading: "Make security part of everyday life",
                    text: "Cybersecurity awareness is not limited to technical experts. Everyone can develop safer online habits through education, careful decisions and regular practice."
                }
            ]
        });

    });

    // =====================================
    // 8. MOBILE SIDEBAR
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
    // 9. FOOTER YEAR
    // =====================================

    document.getElementById("currentYear").textContent =
        new Date().getFullYear();

    // INITIAL RENDER

    renderArticles();

});
