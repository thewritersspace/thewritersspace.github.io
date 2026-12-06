(function () {

    const style = document.createElement("style");

    style.textContent = `
        body {
            background: #f7f2e9;
            color: #40362e;
            font-family: Georgia, serif;
        }

        #ws-header {
            display: block;
            background: #f7f2e9;
            border-bottom: 1px solid #d6c9b7;
            padding: 0;
            letter-spacing: normal;
        }

        .ws-navigation {
            max-width: 1350px;
            margin: auto;
            padding: 20px 35px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 25px;
        }

        .ws-brand {
            display: flex;
            align-items: center;
            gap: 12px;
            text-decoration: none;
            color: #40362e;
            font-size: 13px;
            letter-spacing: 2px;
        }

        .ws-logo {
            width: 43px;
            height: 43px;
            flex-shrink: 0;
            color: #89735b;
        }

        #ws-header nav {
            display: flex;
            align-items: center;
            gap: 28px;
        }

        #ws-header nav a {
            text-decoration: none;
            color: #40362e;
            font-size: 15px;
            letter-spacing: normal;
            margin: 0;
            padding: 8px 0;
            border-bottom: 1px solid transparent;
        }

        #ws-header nav a:hover,
        #ws-header nav a.active {
            color: #70583f;
            border-bottom-color: #89735b;
        }

      body .hero {
    background-color: #f7f2e9;

    background-image: linear-gradient(
        to bottom,
        #f7f2e9 0%,
        rgba(247, 242, 233, 0.60) 22%,
        rgba(247, 242, 233, 0.60) 78%,
        #f7f2e9 100%
    ), url("homepage.jpg") !important;

    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    text-align: center;
    padding: 65px 25px;
}

        body .hero h1 {
            font-size: clamp(38px, 6vw, 65px);
            font-weight: normal;
        }

        body .hero .motto {
            color: #594735;
            font-style: italic;
            line-height: 1.7;
        }

        #ws-footer {
            border-top: 1px solid #d6c9b7;
            background: #f1e9dc;
            padding: 35px 25px;
            text-align: center;
            color: #40362e;
        }

        .ws-footer-title {
            font-size: 22px;
            margin: 5px 0 12px;
        }

        .ws-footer-motto {
            font-size: 14px;
            font-style: italic;
            color: #796b5d;
        }

        .ws-footer-links {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 12px 25px;
            margin: 25px 0;
        }

        #ws-footer a {
            color: #705b46;
            font-size: 13px;
            text-decoration: none;
        }

        #ws-footer a:hover {
            text-decoration: underline;
        }

        .ws-footer-policies {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            align-items: center;
            gap: 12px 25px;
            max-width: 500px;
            margin: 20px auto 0;
            padding-top: 18px;
            border-top: 1px solid #d6c9b7;
        }

        #ws-footer .ws-footer-policies a {
            font-size: 12px;
            color: #705b46;
            padding: 0;
            margin: 0;
            border-bottom: none;
        }

        #ws-footer a[aria-current="page"] {
            text-decoration: underline;
            text-underline-offset: 4px;
        }

        .ws-copyright {
            font-size: 12px;
            color: #796b5d;
            margin-top: 25px;
        }

        a:focus-visible,
        button:focus-visible {
            outline: 3px solid #89735b;
            outline-offset: 4px;
        }

        @media (max-width: 800px) {

            .ws-navigation {
                flex-direction: column;
                padding: 18px 15px;
                gap: 14px;
            }

            #ws-header nav {
                justify-content: center;
                flex-wrap: wrap;
                gap: 8px 20px;
            }

            #ws-header nav a {
                font-size: 13px;
            }

            body .hero {
                padding: 45px 20px;
            }

            body .hero .motto {
                font-size: 18px;
            }

            .ws-footer-policies {
                gap: 10px 18px;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            html {
                scroll-behavior: auto;
            }

            * {
                transition: none !important;
            }
        }
    `;

    function initializeDesign() {

        const parameters = new URLSearchParams(
            window.location.search
        );

        // Preserve the compact embedded toolkit.

        if (parameters.get("embedded") === "true") {
            return;
        }

        const currentPage =
            window.location.pathname.split("/").pop()
            || "index.html";

        // The homepage has its own matching footer.
        // Preserve the administrator dashboard.

        if (
            currentPage === "index.html" ||
            currentPage === "admin.html"
        ) {
            return;
        }

        document.head.appendChild(style);

        const navigation = [
            ["index.html", "Home"],
            ["read.html", "Read"],
            ["write.html", "Write"],
            ["help.html", "Help Creating"],
            ["contact.html", "Contact"]
        ];

        const creativePages = [
            "toolkit.html",
            "journal.html",
            "prompts.html",
            "unwritten.html",
            "writersblock.html"
        ];

        let activePage = currentPage;

        if (currentPage === "category.html") {
            activePage = "read.html";
        }

        if (creativePages.includes(currentPage)) {
            activePage = "help.html";
        }

        const header =
            document.querySelector("body > header");

        if (header) {

            header.id = "ws-header";

            header.innerHTML = `
                <div class="ws-navigation">

                    <a href="index.html" class="ws-brand">

                        <svg class="ws-logo"
                             viewBox="0 0 48 48"
                             fill="none"
                             stroke="currentColor"
                             stroke-width="1.4"
                             stroke-linecap="round"
                             stroke-linejoin="round"
                             aria-hidden="true">

                            <circle cx="24" cy="24" r="22"/>

                            <path d="M9 17 Q17 13 24 20
                                     Q31 13 39 17
                                     V33 Q31 29 24 36
                                     Q17 29 9 33 Z"/>

                            <path d="M24 20 V36"/>

                            <path d="M24 18
                                     Q20 8 33 6
                                     Q33 14 24 18"/>

                            <path d="M24 18 L30 10"/>

                        </svg>

                        <span>THE WRITER'S SPACE</span>

                    </a>

                    <nav aria-label="Main navigation"></nav>

                </div>
            `;

            const nav = header.querySelector("nav");

            navigation.forEach(([href, label]) => {

                const link = document.createElement("a");

                link.href = href;
                link.textContent = label;

                if (href === activePage) {

                    link.classList.add("active");

                    if (href === currentPage) {
                        link.setAttribute(
                            "aria-current", "page"
                        );
                    }
                }

                nav.appendChild(link);

            });
        }

        const footer =
            document.querySelector("body > footer");

        if (footer) {

            footer.id = "ws-footer";

            footer.innerHTML = `
                <p class="ws-footer-title">
                    The Writer’s Space
                </p>

                <p class="ws-footer-motto">
                    Made for writers, by writers.
                </p>

                <div class="ws-footer-links">

                    <a href="index.html">Home</a>

                    <a href="read.html">Read</a>

                    <a href="write.html">Write</a>

                    <a href="help.html">
                        Creative Resources
                    </a>

                    <a href="contact.html">
                        Contact &amp; Support
                    </a>

                </div>

                <nav class="ws-footer-policies"
                     aria-label="Website policies">

                    <a href="privacy.html">
                        Privacy Policy
                    </a>

                    <a href="guidelines.html">
                        Community Guidelines
                    </a>

                </nav>

                <p class="ws-copyright">
                    © ${new Date().getFullYear()}
                    The Writer’s Space
                </p>
            `;

            footer.querySelectorAll("a").forEach(link => {

                if (
                    link.getAttribute("href") === currentPage
                ) {
                    link.setAttribute(
                        "aria-current", "page"
                    );
                }

            });
        }
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeDesign
        );

    } else {

        initializeDesign();

    }

})();