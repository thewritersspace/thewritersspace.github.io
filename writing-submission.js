(function () {
    const editor = document.querySelector(".editor");
    const writingArea = document.querySelector(".rich-writing-area");
    const titleInput = document.getElementById("writing-title");
    if (!editor || !writingArea || !titleInput) return;

    const style = document.createElement("style");
    style.textContent = `
        .anonymous-submission {
            margin-top: 25px; padding-top: 20px;
            border-top: 1px solid #d6c9b7;
        }
        .anonymous-submit-button {
            display: block; width: 100%; padding: 17px 20px;
            background: #89735b; color: white; border: none;
            border-radius: 6px; font: 18px Georgia, serif;
            cursor: pointer; transition: 0.2s;
        }
        .anonymous-submit-button:hover { background: #705b46; }
        .anonymous-submit-button:disabled { opacity: .65; cursor: not-allowed; }
        .anonymous-submission-note {
            font-size: 13px; color: #796b5d; text-align: center;
            line-height: 1.7; margin: 12px 0;
        }
        .anonymous-submission-status {
            background: #eee5d7; border: 1px solid #d6c9b7;
            border-radius: 6px; padding: 18px; margin-top: 15px;
            font-size: 14px; line-height: 1.8; color: #40362e;
        }
        .anonymous-submission-status[hidden] { display: none !important; }
    `;
    document.head.appendChild(style);
    const section = document.createElement("div");
    section.className = "anonymous-submission";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "anonymous-submit-button";
    button.textContent = "Submit Anonymously";
    const note = document.createElement("p");
    note.className = "anonymous-submission-note";
    note.textContent = "Checking submission availability…";
    const status = document.createElement("div");
    status.className = "anonymous-submission-status";
    status.setAttribute("role", "status");
    status.hidden = true;
    let busy = false;
    let enabled = false;
    let sentContent = null;
    const categories = ["Poems", "Narratives", "Thoughts", "Short Stories", "Other"];

    function show(message) {
        status.hidden = false;
        status.textContent = message;
    }

    function updateNotice() {
        note.textContent = enabled
            ? "Share your writing anonymously. Please omit personal or contact information."
            : "Public submissions are not connected yet. Your writing and saved drafts remain available.";
        const editorNote = document.querySelector(".writing-editor-note");
        if (editorNote) editorNote.textContent = "Formatting is preserved in saved drafts.";
        const development = document.querySelector(".development-notice");
        if (development) {
            development.hidden = enabled;
            if (!enabled) development.textContent =
                "Write and save drafts on this device. Public submission will be available after setup is complete.";
        }
    }

    window.WSCommunity.status().then(features => {
        enabled = features.writing;
        updateNotice();
    });

    button.addEventListener("click", async () => {
        if (busy) return;
        const category = document.querySelector(".category.active")?.textContent.trim();
        const title = titleInput.value.trim();
        const writing = writingArea.innerText.trim();
        if (!categories.includes(category)) return show("Please select a writing category first.");
        if (!title || title.length > 150) return show("Please enter a title of 1–150 characters.");
        if (!writing || writing.length > 30000) return show("Please enter 1–30,000 characters of writing.");
        if (!enabled) return show("Your piece is ready, but has not been sent. Public submissions are not connected yet.");
        const fingerprint = JSON.stringify({category, title, writing});
        if (sentContent === fingerprint) return show("This version has already been submitted.");
        if (!window.confirm(
            "Submit this piece anonymously?\n\n" +
            "Your writing may become public immediately. Make sure it contains no private personal details " +
            "and that it follows the community guidelines."
        )) return;
        busy = true;
        button.disabled = true;
        show("Sending your writing…");
        try {
            const result = window.WSCommunity.confirmed(await window.WSCommunity.send(
                "writing", "submit_writing", {
                    writing_category: category,
                    writing_title: title,
                    writing_content: writing,
                    browser_token: window.WSCommunity.token()
                }
            ));
            sentContent = fingerprint;
            show(result.status === "published"
                ? "Your writing is published. You can find it on the Read page."
                : "Your writing has been submitted and is awaiting review.");
        } catch (error) {
            console.error(error);
            show("Your submission could not be confirmed. Your writing is still here. Please try again later.");
        } finally {
            busy = false;
            button.disabled = false;
        }
    });
    [writingArea, titleInput].forEach(element => element.addEventListener("input", () => {
        if (!busy) status.hidden = true;
    }));
    document.querySelectorAll(".category").forEach(category => category.addEventListener("click", () => {
        if (!busy) status.hidden = true;
    }));
    section.append(button, note, status);
    editor.appendChild(section);
})();
