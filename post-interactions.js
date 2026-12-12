(() => {

    const reactions = [
        "This resonates with me",
        "Beautifully written",
        "Thank you for sharing",
        "This made me think",
        "I felt every word",
        "Truly inspiring"
    ];

    const appreciationKey =
        "writersSpaceAppreciations_v1";

    const feedbackKey =
        "writersSpaceTestFeedback_v1";


    // LOCAL STORAGE

    function loadStorage(key) {

        try {

            const data = JSON.parse(
                localStorage.getItem(key) || "{}"
            );

            return Object.assign(
                Object.create(null),
                data && typeof data === "object"
                    ? data : {}
            );

        } catch {

            return Object.create(null);

        }

    }

    function saveStorage(key, data) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(data)
            );

            return true;

        } catch {

            return false;

        }

    }

    const saved = loadStorage(appreciationKey);

    const savedFeedback = loadStorage(feedbackKey);


    // SHARED STYLING

    const style = document.createElement("style");

    style.textContent = `

        .ws-appreciations {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            border-top: 1px solid #d6c9b7;
            padding-top: 20px;
            margin-top: 25px;
        }

        .ws-reaction {
            background: transparent;
            border: 1px solid #c9b9a4;
            color: #796b5d;
            border-radius: 25px;
            padding: 10px 15px;
            font-family: Georgia, serif;
            font-size: 13px;
            cursor: pointer;
            transition: 0.2s;
        }

        .ws-reaction:hover {
            background: #eee5d7;
        }

        .ws-reaction.selected {
            background: #e4d7c3;
            border-color: #89735b;
            color: #66523e;
        }

        .ws-message {
            color: #89735b;
            font-size: 13px;
            font-style: italic;
            line-height: 1.6;
        }

        .ws-post-bottom {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 15px;
            margin-top: 20px;
        }

        .ws-feedback-button {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            background: #eee5d7;
            color: #66523e;
            border: 1px solid #d6c9b7;
            border-radius: 6px;
            padding: 12px 20px;
            font-family: Georgia, serif;
            font-size: 14px;
            cursor: pointer;
        }

        .ws-feedback-button:hover {
            background: #e4d7c3;
        }

        .ws-report {
            color: #89735b;
            font-size: 12px;
        }

        .ws-overlay {
            position: fixed;
            inset: 0;
            background: rgba(40,30,20,0.35);
            opacity: 0;
            visibility: hidden;
            transition: 0.3s;
            z-index: 2000;
        }

        .ws-overlay.open {
            opacity: 1;
            visibility: visible;
        }

        .ws-drawer {
            position: fixed;
            top: 0;
            right: 0;
            width: 470px;
            max-width: 100%;
            height: 100%;
            background: #f7f2e9;
            box-shadow: -8px 0 35px rgba(0,0,0,0.12);
            display: flex;
            flex-direction: column;
            transform: translateX(100%);
            visibility: hidden;
            transition: transform 0.35s ease,
                        visibility 0.35s;
            z-index: 2001;
            color: #40362e;
            font-family: Georgia, serif;
        }

        .ws-drawer.open {
            transform: translateX(0);
            visibility: visible;
        }

        .ws-drawer-header {
            padding: 25px;
            border-bottom: 1px solid #d6c9b7;
            flex-shrink: 0;
        }

        .ws-heading-row {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 15px;
        }

        .ws-drawer h2 {
            margin: 0;
            font-size: 26px;
            font-weight: normal;
        }

        .ws-close {
            background: transparent;
            border: none;
            color: #89735b;
            font-size: 28px;
            padding: 0 8px;
            cursor: pointer;
        }

        .ws-close:hover {
            background: #eee5d7;
        }

        .ws-subtitle {
            color: #89735b;
            font-size: 14px;
            font-style: italic;
            line-height: 1.6;
        }

        .ws-post-title {
            font-size: 13px;
            color: #796b5d;
            overflow-wrap: anywhere;
        }

        .ws-tabs {
            display: flex;
            border-bottom: 1px solid #d6c9b7;
            padding: 0 20px;
            flex-shrink: 0;
        }

        .ws-tab {
            flex: 1;
            background: transparent;
            border: none;
            border-radius: 0;
            border-bottom: 2px solid transparent;
            padding: 17px 8px;
            color: #89735b;
            font-family: Georgia, serif;
            font-size: 14px;
            cursor: pointer;
        }

        .ws-tab.active {
            color: #40362e;
            border-bottom-color: #89735b;
        }

        .ws-tab:hover {
            background: #eee5d7;
        }

        .ws-drawer-body {
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            padding: 25px;
            overscroll-behavior: contain;
        }

        .ws-feedback-card {
            background: #fffaf2;
            border: 1px solid #d6c9b7;
            border-radius: 8px;
            padding: 18px;
            margin-bottom: 15px;
            line-height: 1.8;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
        }

        .ws-reader-label {
            font-size: 12px;
            color: #89735b;
            margin-bottom: 10px;
        }

        .ws-guidelines {
            background: #eee5d7;
            border-radius: 6px;
            padding: 15px;
            font-size: 13px;
            line-height: 1.8;
            color: #796b5d;
        }

        .ws-feedback-form label {
            display: block;
            margin: 20px 0 10px;
            font-size: 16px;
        }

        .ws-feedback-form textarea {
            box-sizing: border-box;
            width: 100%;
            min-height: 120px;
            resize: vertical;
            padding: 15px;
            background: #fffaf2;
            border: 1px solid #c9b9a4;
            border-radius: 6px;
            color: #40362e;
            font-family: Georgia, serif;
            font-size: 16px;
            line-height: 1.7;
        }

        .ws-submit {
            width: 100%;
            margin-top: 15px;
            padding: 15px;
            background: #89735b;
            color: white;
            border: none;
            border-radius: 6px;
            font-family: Georgia, serif;
            font-size: 15px;
            cursor: pointer;
        }

        .ws-submit:hover {
            background: #66523e;
        }

        .ws-secondary {
            background: transparent;
            border: 1px solid #c9b9a4;
            color: #796b5d;
            border-radius: 6px;
            padding: 12px;
            width: 100%;
            margin-top: 10px;
            font-family: Georgia, serif;
            cursor: pointer;
        }

        .ws-secondary:hover {
            background: #eee5d7;
        }

        .ws-delete {
            background: transparent;
            color: #89735b;
            border: none;
            text-decoration: underline;
            font-family: Georgia, serif;
            font-size: 12px;
            cursor: pointer;
            padding: 0;
            margin-top: 12px;
        }

        .ws-test-label {
            font-size: 11px;
            letter-spacing: 1.5px;
            color: #89735b;
            margin-bottom: 20px;
        }

        .ws-handle {
            display: none;
        }

        .ws-drawer [hidden] {
            display: none !important;
        }

        @media (max-width: 600px) {

            .ws-drawer {
                top: auto;
                bottom: 0;
                width: 100%;
                height: 85vh;
                height: 85dvh;
                border-radius: 20px 20px 0 0;
                transform: translateY(100%);
            }

            .ws-drawer.open {
                transform: translateY(0);
            }

            .ws-handle {
                display: block;
                width: 40px;
                height: 4px;
                border-radius: 10px;
                background: #c9b9a4;
                margin: 12px auto 0;
            }

            .ws-drawer-header,
            .ws-drawer-body {
                padding: 20px;
            }

        }

        @media (prefers-reduced-motion: reduce) {

            .ws-drawer,
            .ws-overlay,
            .ws-reaction {
                transition: none;
            }

        }

    `;

    document.head.appendChild(style);


    // CREATE FEEDBACK PANEL

    const overlay = document.createElement("div");

    overlay.className = "ws-overlay";

    overlay.setAttribute("aria-hidden", "true");

    const drawer = document.createElement("aside");

    drawer.className = "ws-drawer";

    drawer.inert = true;

    drawer.setAttribute("role", "dialog");

    drawer.setAttribute("aria-modal", "true");

    drawer.setAttribute(
        "aria-labelledby",
        "ws-feedback-heading"
    );

    drawer.innerHTML = `

        <div class="ws-handle"></div>

        <div class="ws-drawer-header">

            <div class="ws-heading-row">

                <h2 id="ws-feedback-heading">
                    Between Readers &amp; Writers
                </h2>

                <button
                    type="button"
                    class="ws-close"
                    aria-label="Close feedback"
                >×</button>

            </div>

            <p class="ws-subtitle">
                Thoughtful words help other words grow.
            </p>

            <p class="ws-post-title"></p>

        </div>

        <div class="ws-tabs">

            <button
                type="button"
                class="ws-tab active"
                id="ws-read-tab"
                aria-pressed="true"
            >
                Read Feedback
            </button>

            <button
                type="button"
                class="ws-tab"
                id="ws-give-tab"
                aria-pressed="false"
            >
                Give Feedback
            </button>

        </div>

        <div class="ws-drawer-body">

            <div id="ws-read-content"></div>

            <div id="ws-give-content" hidden>

                <div class="ws-guidelines">

                    <strong>
                        A little kindness goes a long way.
                    </strong>

                    <p>
                        Be specific, respectful and encouraging.
                        Focus on the writing, not the writer.
                        Respect their individual creative voice.
                    </p>

                    Please do not include personal
                    information or contact details.

                </div>

                <form class="ws-feedback-form">

                    <label for="ws-positive">
                        What stood out to you?
                    </label>

                    <textarea
                        id="ws-positive"
                        maxlength="1500"
                        placeholder="Perhaps the imagery, the emotion, or a particular line..."
                        required
                    ></textarea>

                    <label for="ws-improvement">
                        What could the writer improve?
                    </label>

                    <textarea
                        id="ws-improvement"
                        maxlength="1500"
                        placeholder="Offer a thoughtful, constructive suggestion..."
                    ></textarea>

                    <p class="ws-message">
                        Suggestions are optional.
                        Feedback should encourage creativity,
                        not discourage it.
                    </p>

                    <button
                        class="ws-submit"
                        type="submit"
                    >
                        Preview Feedback
                    </button>

                    <p
                        id="ws-form-message"
                        class="ws-message"
                        role="status"
                    >
                        Testing mode. Use fictional feedback only.
                    </p>

                    <div id="ws-preview"></div>

                    <button
                        type="button"
                        class="ws-submit"
                        id="ws-save-feedback"
                        hidden
                    >
                        Save Test Feedback
                    </button>

                    <button
                        type="button"
                        class="ws-secondary"
                        id="ws-edit-feedback"
                        hidden
                    >
                        Edit Feedback
                    </button>

                </form>

            </div>

        </div>

    `;

    document.body.append(overlay, drawer);


    // FEEDBACK ELEMENTS

    const closeButton =
        drawer.querySelector(".ws-close");

    const readTab =
        drawer.querySelector("#ws-read-tab");

    const giveTab =
        drawer.querySelector("#ws-give-tab");

    const readContent =
        drawer.querySelector("#ws-read-content");

    const giveContent =
        drawer.querySelector("#ws-give-content");

    const form =
        drawer.querySelector(".ws-feedback-form");

    const formMessage =
        drawer.querySelector("#ws-form-message");

    const preview =
        drawer.querySelector("#ws-preview");

    const saveButton =
        drawer.querySelector("#ws-save-feedback");

    const editButton =
        drawer.querySelector("#ws-edit-feedback");

    const positiveInput =
        drawer.querySelector("#ws-positive");

    const improvementInput =
        drawer.querySelector("#ws-improvement");

    let activePost = null;

    let previousFocus = null;

    let previousOverflow = "";

    let backgroundElements = [];

    let pendingFeedback = null;
    let savingFeedback = false;

    const feedbackDraftKey = "writersSpaceFeedbackDrafts_v1";

const feedbackDrafts = loadStorage(feedbackDraftKey);

form.addEventListener("input", () => {

    if (!activePost) return;

    feedbackDrafts[String(activePost.id)] = {
        positive: positiveInput.value,
        improvement: improvementInput.value
    };

    saveStorage(feedbackDraftKey, feedbackDrafts);

});

    let requestVersion = 0;


    // SWITCH TABS

    function switchTab(tab) {

        const reading = tab === "read";

        readTab.classList.toggle("active", reading);

        giveTab.classList.toggle("active", !reading);

        readTab.setAttribute(
            "aria-pressed",
            String(reading)
        );

        giveTab.setAttribute(
            "aria-pressed",
            String(!reading)
        );

        readContent.hidden = !reading;

        giveContent.hidden = reading;

        drawer.querySelector(".ws-drawer-body")
            .scrollTop = 0;

    }

    readTab.addEventListener("click", () => {

        switchTab("read");

        if (activePost) {
            loadTestFeedback(activePost);
        }

    });

    giveTab.addEventListener("click", () => {

        switchTab("give");

    });


    // CREATE FEEDBACK CARDS

    function feedbackCard(labelText, contentText) {

        const card = document.createElement("div");

        card.className = "ws-feedback-card";

        const label = document.createElement("div");

        label.className = "ws-reader-label";

        label.textContent = labelText;

        const content = document.createElement("div");

        content.textContent = contentText;

        card.append(label, content);

        return card;

    }

    function formatFeedback(positive, improvement) {

        let text = "What stood out:\n" + positive;

        if (improvement) {

            text +=
                "\n\nSuggested improvement:\n" +
                improvement;

        }

        return text;

    }

    function addNotice(container, text) {

        const notice = document.createElement("p");

        notice.className = "ws-message";

        notice.textContent = text;

        container.appendChild(notice);

        return notice;

    }


    // LOAD DATABASE TEST FEEDBACK

    async function fetchTestFeedback(post) {

        if (post.sample) return [];
        if ((await WSCommunity.status()).feedback) {
            return WSCommunity.rpc("get_public_feedback", {target_post_id: post.id});
        }

        const response = await fetch(

            SUPABASE_URL +
            "/rest/v1/rpc/get_test_feedback",

            {

                method: "POST",

                headers: {

                    "apikey": SUPABASE_KEY,

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    target_post_id: post.id

                })

            }

        );

        if (!response.ok) {

            throw new Error(
                "Feedback request failed: " +
                response.status
            );

        }

        return await response.json();

    }


    // DISPLAY SAVED FEEDBACK

    async function loadTestFeedback(post) {

        const version = ++requestVersion;

        const postId = String(post.id);
        const live = !post.sample && (await WSCommunity.status()).feedback;
        if (version !== requestVersion || activePost !== post) return;

        readContent.replaceChildren();

        const testLabel = document.createElement("p");

        testLabel.className = "ws-test-label";

        testLabel.textContent = live ? "READER FEEDBACK" : "FEEDBACK TEST MODE";

        readContent.appendChild(testLabel);


        // DISPLAY LOCAL TEST COMMENTS

        const localComments =
            !live && Array.isArray(savedFeedback[postId])
                ? savedFeedback[postId]
                : [];

        localComments.forEach((item, index) => {

            const card = feedbackCard(

                "Your Test Feedback — Private",

                formatFeedback(
                    item.positive,
                    item.improvement
                )

            );

            const deleteButton =
                document.createElement("button");

            deleteButton.type = "button";

            deleteButton.className = "ws-delete";

            deleteButton.textContent =
                "Remove test feedback";

            deleteButton.addEventListener("click", () => {

                if (!confirm("Remove this test feedback?")) {
                    return;
                }

                savedFeedback[postId] =
                    localComments.filter(
                        (_, i) => i !== index
                    );

                const persisted = saveStorage(
                    feedbackKey,
                    savedFeedback
                );

                loadTestFeedback(post);

                if (!persisted) {

                    addNotice(
                        readContent,
                        "Removed for this session only. Browser storage is unavailable."
                    );

                }

            });

            card.appendChild(deleteButton);

            readContent.appendChild(card);

        });


        // DATABASE EXAMPLES

        const loadingNotice = addNotice(

            readContent,

            live ? "Loading reader feedback…" : "Loading example feedback..."

        );

        try {

            const comments =
                await fetchTestFeedback(post);

            if (
                version !== requestVersion ||
                activePost !== post
            ) return;

            loadingNotice.remove();

            comments.forEach(item => {
                const card = feedbackCard(
                    live ? "Anonymous Reader" : "Example Reader — Fictional",
                    formatFeedback(item.positive_feedback, item.improvement)
                );
                if (live && item.id) {
                    const link = document.createElement("a");
                    link.className = "ws-report";
                    link.textContent = "Report this comment";
                    link.href = "contact.html?type=report&post=" +
                        encodeURIComponent(postId) + "&feedback=" + encodeURIComponent(item.id);
                    card.appendChild(link);
                }
                readContent.appendChild(card);
            });

            if (
                comments.length === 0 &&
                localComments.length === 0
            ) {

                addNotice(

                    readContent,

                    "No feedback for this piece yet."

                );

            }

        } catch (error) {

            if (
                version !== requestVersion ||
                activePost !== post
            ) return;

            loadingNotice.textContent =

                live ? "Reader feedback could not be loaded. Please try again." :
                "Database examples could not be loaded. Your local test feedback is still available.";

            console.error(error);

        }

        if (!live) addNotice(

            readContent,

            "Test feedback is private to this browser. " +
            "Database examples are fictional. " +
            "Public feedback submissions are not enabled."

        );

    }


    // RESET PREVIEW

    function resetPreview() {

        pendingFeedback = null;

        preview.replaceChildren();

        saveButton.hidden = true;

        editButton.hidden = true;

    }


    // OPEN FEEDBACK

    function openFeedback(post) {

        if (drawer.classList.contains("open")) return;

        activePost = post;

        previousFocus = document.activeElement;

        previousOverflow =
            document.body.style.overflow;

        drawer.querySelector(".ws-post-title")
            .textContent =
            "Discussing: " + (post.title || "Untitled");

        form.reset();

        const draft = feedbackDrafts[String(post.id)];

if (draft) {
    positiveInput.value = draft.positive || "";
    improvementInput.value = draft.improvement || "";
}

        resetPreview();

        formMessage.textContent =
            "Testing mode. Use fictional feedback only.";

        saveButton.textContent = "Save Test Feedback";
        WSCommunity.status().then(features => {
            if (activePost !== post) return;
            if (features.feedback && !post.sample) {
                formMessage.textContent = "Share thoughtful feedback anonymously.";
                saveButton.textContent = "Submit Feedback";
            }
        });
        switchTab("read");

        backgroundElements = [

            ...document.body.children

        ].filter(element =>

            element !== drawer &&
            element !== overlay &&
            element.tagName !== "SCRIPT" &&
            element.tagName !== "STYLE"

        ).map(element => ({

            element,

            previousInert: element.inert

        }));

        backgroundElements.forEach(item => {

            item.element.inert = true;

        });

        drawer.inert = false;

        overlay.classList.add("open");

        drawer.classList.add("open");

        document.body.style.overflow = "hidden";

        closeButton.focus();

        loadTestFeedback(post);

    }


    // CLOSE FEEDBACK

    function closeFeedback() {

        if (!drawer.classList.contains("open") || savingFeedback) return;

        requestVersion++;

        overlay.classList.remove("open");

        drawer.classList.remove("open");

        drawer.inert = true;

        document.body.style.overflow =
            previousOverflow;

        backgroundElements.forEach(item => {

            item.element.inert =
                item.previousInert;

        });

        backgroundElements = [];

        activePost = null;



        form.reset();

        resetPreview();

        if (previousFocus && previousFocus.isConnected) {

            previousFocus.focus();

        }

    }

    closeButton.addEventListener(
        "click",
        closeFeedback
    );

    overlay.addEventListener(
        "click",
        closeFeedback
    );


    // KEYBOARD ACCESSIBILITY

    document.addEventListener("keydown", event => {

        if (!drawer.classList.contains("open")) return;

        if (event.key === "Escape") {

            closeFeedback();

            return;

        }

        if (event.key === "Tab") {

            const focusable = [

                ...drawer.querySelectorAll(
                    "button, textarea, input, a[href]"
                )

            ].filter(element =>

                !element.disabled &&
                element.getClientRects().length > 0

            );

            const first = focusable[0];

            const last =
                focusable[focusable.length - 1];

            if (
                event.shiftKey &&
                document.activeElement === first
            ) {

                event.preventDefault();

                last.focus();

            } else if (
                !event.shiftKey &&
                document.activeElement === last
            ) {

                event.preventDefault();

                first.focus();

            }

        }

    });


    // PREVIEW FEEDBACK

    form.addEventListener("submit", event => {

        event.preventDefault();

        if (!activePost || savingFeedback) return;

        resetPreview();

        const positive =
            positiveInput.value.trim();

        const improvement =
            improvementInput.value.trim();

        if (!positive) {

            formMessage.textContent =
                "Please share something you appreciated.";

            return;

        }

        if (
            positive.length > 1500 ||
            improvement.length > 1500
        ) {

            formMessage.textContent =
                "Please keep each response under 1500 characters.";

            return;

        }

        const combined = positive + " " + improvement;

        const containsContactDetails =

            /https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i
                .test(combined) ||

            /(?:\+?\d[\s().-]*){7,}/
                .test(combined);

        if (containsContactDetails) {

            formMessage.textContent =
                "Please remove links or contact information.";

            return;

        }

        pendingFeedback = {

            postId: String(activePost.id),

            positive,

            improvement,

            createdAt: new Date().toISOString()

        };

        preview.appendChild(

            feedbackCard(

                "Your Feedback — Private Preview",

                formatFeedback(positive, improvement)

            )

        );

        saveButton.hidden = false;

        editButton.hidden = false;

        formMessage.textContent =

            "Review your feedback below before saving.";

        saveButton.scrollIntoView({

            block: "nearest"

        });

    });


    // INVALIDATE PREVIEW WHEN EDITED

    form.addEventListener("input", () => {

        if (pendingFeedback) {

            resetPreview();

            formMessage.textContent =
                "Feedback updated. Preview it again before saving.";

        }

    });

    editButton.addEventListener("click", () => {

        if (savingFeedback) return;
        resetPreview();

        positiveInput.focus();

        formMessage.textContent =
            "You can edit your feedback now.";

    });


    // SAVE TEST FEEDBACK LOCALLY

    saveButton.addEventListener("click", async () => {

    if (!activePost || !pendingFeedback || savingFeedback) return;

    const confirmed = window.confirm(
        "Before you share your words...\n\n" +
        "Behind every piece of writing is a person.\n\n" +
        "Is your feedback respectful, constructive, " +
        "and free from bullying or personal attacks?\n\n" +
        "Select OK to continue or Cancel to reconsider."
    );

    if (!confirmed) return;
        const postId = String(activePost.id);

        if (pendingFeedback.postId !== postId) return;

        savingFeedback = true;
        saveButton.disabled = true;
        editButton.disabled = true;
        positiveInput.disabled = true;
        improvementInput.disabled = true;
        try {
            const live = !activePost.sample && (await WSCommunity.status()).feedback;
            if (live) {
                const result = WSCommunity.confirmed(await WSCommunity.send("feedback", "submit_feedback", {
                    target_post_id: postId,
                    positive_feedback: pendingFeedback.positive,
                    improvement: pendingFeedback.improvement,
                    browser_token: WSCommunity.token()
                }));
                delete feedbackDrafts[postId];
                saveStorage(feedbackDraftKey, feedbackDrafts);
                form.reset();
                resetPreview();
                formMessage.textContent = result.status === "published"
                    ? "Your feedback has been published."
                    : "Your feedback has been submitted for review.";
                if (result.status === "published") loadTestFeedback(activePost);
                return;
            }
        } catch(error) {
            console.error(error);
            formMessage.textContent = "Feedback could not be confirmed. Your draft remains here.";
            return;
        } finally {
            savingFeedback = false;
            saveButton.disabled = false;
            editButton.disabled = false;
            positiveInput.disabled = false;
            improvementInput.disabled = false;
        }

        const comments =
            Array.isArray(savedFeedback[postId])
                ? savedFeedback[postId]
                : [];

        const duplicate = comments.some(item =>

            item.positive === pendingFeedback.positive &&

            item.improvement === pendingFeedback.improvement

        );

        if (duplicate) {

            formMessage.textContent =
                "You have already saved this test feedback.";

            return;

        }

        if (comments.length >= 50) {

            formMessage.textContent =
                "Please remove an older test comment before adding another.";

            return;

        }

        savedFeedback[postId] = [

            pendingFeedback,

            ...comments

        ];

        const persisted = saveStorage(

            feedbackKey,

            savedFeedback

        );

        if (!persisted) {

            savedFeedback[postId] = comments;

            formMessage.textContent =
                "Feedback could not be saved. Browser storage is unavailable.";

            return;

        }

        delete feedbackDrafts[postId];
        saveStorage(feedbackDraftKey, feedbackDrafts);
        form.reset();

        resetPreview();

        formMessage.textContent =
            "Your test feedback was saved on this browser.";

        switchTab("read");

        loadTestFeedback(activePost);

        readTab.focus();

    });


    // ADD INTERACTIONS TO ANY POST

async function getAppreciationCounts(postId) {
    const response = await fetch(
        SUPABASE_URL +
        "/rest/v1/rpc/get_appreciation_counts",
        {
            method: "POST",
            headers: {
                "apikey": SUPABASE_KEY,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                target_post_id: postId
            })
        }
    );

    if (!response.ok) {
        throw new Error("Could not load appreciations");
    }

    const rows = await response.json();

    return Object.fromEntries(
        rows.map(row => [
            row.reaction,
            Number(row.total)
        ])
    );
}

    function attach(article, post) {

        if (article.dataset.wsInteractions === "true") {

            return;

        }

        article.dataset.wsInteractions = "true";

        const postId = String(post.id);

        let appreciationCounts = {};
        let live = false;
        let ready = false;
        let busy = false;
        let liveSelected = [];
        const reactionButtons = [];
const reactionUpdates = [];

        const actions = document.createElement("div");

        actions.className = "ws-appreciations";

        const message = document.createElement("p");

        message.className = "ws-message";

        message.setAttribute("role", "status");

        message.textContent =

            "Appreciation test mode — saved on this browser only.";

        reactions.forEach(reaction => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "ws-reaction";

            function getSelected() {

                if (live) return liveSelected;
                return Array.isArray(saved[postId])

                    ? saved[postId].filter(
                        value => reactions.includes(value)
                    )

                    : [];

            }

            function updateButton() {

                const selected =
                    getSelected().includes(reaction);

                button.classList.toggle(
                    "selected",
                    selected
                );

                const count = appreciationCounts[reaction] || 0;

button.textContent =
    (selected ? "♥ " : "♡ ") +
    reaction +
    (count > 0 ? " · " + count : "");

                button.setAttribute(
                    "aria-pressed",
                    String(selected)
                );

            }

            updateButton();
            button.disabled = true;
            reactionButtons.push(button);
            reactionUpdates.push(updateButton);

            button.addEventListener("click", async () => {
                if (!ready || busy) return;
                if (live) {
                    busy = true;
                    reactionButtons.forEach(b => b.disabled = true);
                    try {
                        WSCommunity.confirmed(await WSCommunity.send("appreciations", "set_appreciation", {
                            target_post_id: postId,
                            reaction_name: reaction,
                            browser_token: WSCommunity.token(),
                            selected: !getSelected().includes(reaction)
                        }));
                        await refreshAppreciations();
                        message.textContent = "Your appreciation has been updated.";
                    } catch(error) {
                        message.textContent = "Could not confirm your appreciation. Reload to check its status.";
                        ready = false;
                        console.error(error);
                    } finally {
                        busy = false;
                        reactionButtons.forEach(b => b.disabled = !ready);
                    }
                    return;
                }

                let selected = getSelected();

                const alreadySelected =
                    selected.includes(reaction);

                if (alreadySelected) {

                    selected = selected.filter(

                        item => item !== reaction

                    );

                } else {

                    selected.push(reaction);

                }

                saved[postId] = selected;

                const persisted = saveStorage(

                    appreciationKey,

                    saved

                );

                updateButton();

                if (!persisted) {

                    message.textContent =

                        "Selection updated, but browser " +
                        "storage is unavailable.";

                } else if (alreadySelected) {

                    message.textContent =
                        "Your appreciation has been removed.";

                } else {

                    message.textContent =

                        "Thank you for your appreciation. " +
                        "Saved on this browser only.";

                }

            });

            actions.appendChild(button);

        });

        async function refreshAppreciations() {
            const [counts, selections] = await Promise.all([
                getAppreciationCounts(postId),
                WSCommunity.rpc("get_my_appreciations", {
                    target_post_id: postId, browser_token: WSCommunity.token()
                })
            ]);
            appreciationCounts = counts;
            liveSelected = selections.filter(value => reactions.includes(value));
            reactionUpdates.forEach(update => update());
        }

        WSCommunity.status().then(async features => {
            live = !post.sample && features.appreciations;
            if (live) {
                try {
                    await refreshAppreciations();
                    message.textContent = "Appreciations are shared with all readers.";
                } catch(error) {
                    message.textContent = "Appreciations could not be loaded. Please refresh.";
                    console.error(error);
                    return;
                }
            }
            ready = true;
            reactionButtons.forEach(b => b.disabled = false);
        });

        // FEEDBACK BUTTON

        const bottom = document.createElement("div");

        bottom.className = "ws-post-bottom";

        const feedbackButton =
            document.createElement("button");

        feedbackButton.type = "button";

        feedbackButton.className =
            "ws-feedback-button";

        feedbackButton.setAttribute(
            "aria-haspopup",
            "dialog"
        );

        feedbackButton.innerHTML = `

            <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
            >
                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8
                8.5 8.5 0 0 1-7.6 4.7
                8.4 8.4 0 0 1-3.8-.9L3 21
                l1.9-5.7a8.4 8.4 0 0 1-.9-3.8
                8.5 8.5 0 0 1 4.7-7.6
                8.4 8.4 0 0 1 3.8-.9h.5
                a8.5 8.5 0 0 1 8 8z"/>
            </svg>

            Feedback

        `;

        feedbackButton.addEventListener("click", () => {

            openFeedback(post);

        });

        bottom.appendChild(feedbackButton);

const safetyNotice = document.createElement("p");

safetyNotice.className = "ws-message";

safetyNotice.textContent =
    "Every voice deserves respect. If you encounter " +
    "bullying, harassment or inappropriate content, " +
    "please use our reporting option.";

article.appendChild(safetyNotice);

        // REPORT LINK

        if (!post.sample) {

            const report = document.createElement("a");

            report.className = "ws-report";

            report.textContent = "Report this piece";

            report.href =

                "contact.html?type=report&post=" +

                encodeURIComponent(postId);

            bottom.appendChild(report);

        }

        article.append(

            actions,

            message,

            bottom

        );

    }


    // EXPOSE SHARED FUNCTIONS

    window.WriterPostInteractions = {

        attach,

        openFeedback,

        closeFeedback

    };

})();
