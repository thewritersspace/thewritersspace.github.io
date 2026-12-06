
(function () {

    const editor = document.querySelector(".editor");
    const rich = document.querySelector(".rich-writing-area");
    const title = document.getElementById("writing-title");

    if (!editor || !rich || !title) return;

    const KEY = "writersSpaceDrafts_v1";

    let drafts = [];
    let currentId = null;
    let dirty = false;
    let timer;
    let loading = false;

    try {

        const stored = JSON.parse(
            localStorage.getItem(KEY) || "[]"
        );

        if (Array.isArray(stored)) drafts = stored;

    } catch (error) {
        console.error("Could not load drafts", error);
    }

    const style = document.createElement("style");

    style.textContent = `
        .draft-studio {
            background: #fffaf2;
            border: 1px solid #d6c9b7;
            border-radius: 8px;
            padding: 25px;
            margin: 25px 0;
        }

        .draft-studio h2 {
            margin: 0;
            font-weight: normal;
        }

        .draft-header,
        .draft-actions,
        .draft-card-actions {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 10px;
        }

        .draft-header {
            justify-content: space-between;
        }

        .draft-studio button,
        .draft-actions button {
            background: #fffaf2;
            color: #40362e;
            border: 1px solid #d6c9b7;
            border-radius: 5px;
            padding: 10px 14px;
            font-family: Georgia, serif;
            cursor: pointer;
        }

        .draft-studio button:hover,
        .draft-actions button:hover {
            background: #eee5d7;
        }

        .draft-studio .draft-primary,
        .draft-actions .draft-primary {
            background: #89735b;
            color: white;
        }

        .draft-search {
            width: 100%;
            padding: 12px;
            margin: 20px 0;
            background: #f7f2e9;
            border: 1px solid #d6c9b7;
            border-radius: 5px;
            font-family: Georgia, serif;
            font-size: 15px;
        }

        .draft-grid {
            display: grid;
            grid-template-columns:
                repeat(auto-fit, minmax(220px, 1fr));
            gap: 15px;
        }

        .draft-card {
            background: #f7f2e9;
            border: 1px solid #d6c9b7;
            border-radius: 6px;
            padding: 18px;
            overflow-wrap: anywhere;
        }

        .draft-card.selected {
            background: #eee5d7;
            border-color: #89735b;
        }

        .draft-card h3 {
            font-weight: normal;
            font-size: 20px;
            margin: 0 0 10px;
        }

        .draft-meta,
        .draft-privacy,
        .draft-status {
            color: #796b5d;
            font-size: 13px;
            line-height: 1.7;
        }

        .draft-card-actions {
            margin-top: 15px;
        }

        .draft-card-actions button {
            font-size: 12px;
            padding: 7px 10px;
        }

        .draft-actions {
            margin-top: 18px;
        }

        .draft-autosave {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-top: 15px;
            font-size: 14px;
            color: #796b5d;
        }

        .draft-autosave input {
            accent-color: #89735b;
        }

        .draft-empty {
            color: #89735b;
            text-align: center;
            padding: 20px;
            font-style: italic;
        }

        .draft-delete {
            color: #98574b !important;
        }

        @media(max-width:600px) {
            .draft-studio {
                padding: 18px;
            }

            .draft-grid {
                grid-template-columns: 1fr;
            }
        }
    `;

    document.head.appendChild(style);

    // CREATE DRAFT STUDIO

    const studio = document.createElement("section");

    studio.className = "draft-studio";

    studio.innerHTML = `
        <div class="draft-header">
            <div>
                <h2>Your Writing Studio</h2>
                <p class="draft-meta" id="draft-total">
                    0 saved drafts
                </p>
            </div>

            <div class="draft-header">
                <button type="button"
                    id="toggle-drafts"
                    aria-expanded="true">
                    Hide Drafts
                </button>

                <button type="button"
                    id="new-draft"
                    class="draft-primary">
                    + New Draft
                </button>
            </div>
        </div>

        <div id="draft-library">

            <input
                type="search"
                id="draft-search"
                class="draft-search"
                placeholder="Search drafts by title or category..."
                aria-label="Search drafts"
            >

            <div id="draft-list"
                class="draft-grid"></div>

        </div>

        <p class="draft-privacy">
            Drafts are stored only in this browser.
            They are not published, password-protected
            or synced across devices.
            Download important writing as a backup.
        </p>
    `;

    document.getElementById("writing-form")
        .before(studio);

    const actions = document.createElement("div");

    actions.className = "draft-actions";

    actions.innerHTML = `
        <button type="button"
            id="save-draft"
            class="draft-primary">
            Save Draft
        </button>

        <button type="button" id="download-text">
            Download Text
        </button>

        <button type="button" id="download-formatted">
            Download Formatted
        </button>
    `;

    editor.appendChild(actions);

    const autoLabel = document.createElement("label");

    autoLabel.className = "draft-autosave";

    autoLabel.innerHTML = `
        <input type="checkbox" id="draft-autosave">
        Automatically save my current draft
    `;

    editor.appendChild(autoLabel);

    const status = document.createElement("p");

    status.className = "draft-status";
    status.setAttribute("role", "status");
    status.textContent = "Not saved yet";

    editor.appendChild(status);

    const search = document.getElementById("draft-search");
    const list = document.getElementById("draft-list");
    const autoSave = document.getElementById("draft-autosave");

    // SAFE FORMATTING

    function cleanHTML(html) {

        const parsed = new DOMParser().parseFromString(
            String(html || ""),
            "text/html"
        );

        const allowed = new Set([
            "B", "STRONG", "I", "EM", "U",
            "DIV", "P", "BR", "SPAN",
            "UL", "OL", "LI", "BLOCKQUOTE"
        ]);

        const result = document.createElement("div");

        function copyNode(node, parent) {

            if (node.nodeType === Node.TEXT_NODE) {
                parent.appendChild(
                    document.createTextNode(node.textContent)
                );
                return;
            }

            if (node.nodeType !== Node.ELEMENT_NODE) return;

            if (["SCRIPT", "STYLE", "IFRAME", "OBJECT",
                 "EMBED", "SVG", "IMG"].includes(node.tagName)) {
                return;
            }

            if (!allowed.has(node.tagName)) {

                node.childNodes.forEach(child => {
                    copyNode(child, parent);
                });

                return;
            }

            const element = document.createElement(
                node.tagName.toLowerCase()
            );

            const alignment =
                node.style.textAlign ||
                node.getAttribute("align");

            if (["left", "center", "right",
                 "justify"].includes(alignment)) {
                element.style.textAlign = alignment;
            }

            if (["bold", "700"].includes(node.style.fontWeight)) {
                element.style.fontWeight = "bold";
            }

            if (node.style.fontStyle === "italic") {
                element.style.fontStyle = "italic";
            }

            if (node.style.textDecoration.includes("underline")) {
                element.style.textDecoration = "underline";
            }

            node.childNodes.forEach(child => {
                copyNode(child, element);
            });

            parent.appendChild(element);

        }

        parsed.body.childNodes.forEach(node => {
            copyNode(node, result);
        });

        return result.innerHTML;

    }

    // STORAGE

    function persist(nextDrafts) {

        try {

            localStorage.setItem(
                KEY,
                JSON.stringify(nextDrafts)
            );

            drafts = nextDrafts;

            return true;

        } catch (error) {

            status.textContent =
                "Could not save. Browser storage may be full " +
                "or unavailable. Please download your writing.";

            return false;

        }

    }

    function makeId() {

        if (window.crypto && crypto.randomUUID) {
            return crypto.randomUUID();
        }

        return Date.now().toString(36) +
            Math.random().toString(36).slice(2);

    }

    function getCategory() {

        const active =
            document.querySelector(".category.active");

        return active
            ? active.textContent.trim()
            : "";

    }

    function wordCount(text) {

        return text.trim()
            ? text.trim().split(/\s+/).length
            : 0;

    }

    // SAVE CURRENT DRAFT

    function saveDraft(automatic = false) {

        clearTimeout(timer);

        const text = rich.innerText;

        if (!text.trim() && !title.value.trim()) {

            if (!automatic) {
                status.textContent =
                    "Add a title or some writing first.";
            }

            return false;

        }

        const id = currentId || makeId();

        const previous = drafts.find(d => d.id === id);

        const draft = {
            id: id,
            title: title.value.trim(),
            category: getCategory(),
            html: cleanHTML(rich.innerHTML),
            text: text,
            words: wordCount(text),
            createdAt: previous
                ? previous.createdAt
                : new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        const next = drafts.filter(d => d.id !== id);

        next.unshift(draft);

        if (!persist(next)) return false;

        currentId = id;
        dirty = false;

        status.textContent =
            "✓ Saved locally at " +
            new Date().toLocaleTimeString([], {
                hour: "numeric",
                minute: "2-digit"
            });

        renderDrafts();

        return true;

    }

    // UNSAVED CHANGES

    function canLeaveDraft() {

        if (!dirty) return true;

        if (autoSave.checked && saveDraft(true)) {
            return true;
        }

        if (confirm(
            "Save your current writing before continuing?"
        )) {
            return saveDraft();
        }

        return confirm(
            "Continue without saving your changes?"
        );

    }

    function markChanged() {

        if (loading) return;

        dirty = true;

        status.textContent = "Unsaved changes";

        clearTimeout(timer);

        if (autoSave.checked) {

            timer = setTimeout(() => {

                saveDraft(true);

            }, 1000);

        }

    }

    rich.addEventListener("input", markChanged);
    title.addEventListener("input", markChanged);

    document.querySelectorAll(".category")
        .forEach(button => {
            button.addEventListener("click", markChanged);
        });

    document.querySelectorAll(".writing-toolbar button")
        .forEach(button => {
            button.addEventListener("click", markChanged);
        });

    autoSave.addEventListener("change", () => {

        clearTimeout(timer);

        if (autoSave.checked) {
            saveDraft(true);
        }

    });

    // LOAD DRAFT

    function loadDraft(id) {

        if (!canLeaveDraft()) return;

        const draft = drafts.find(d => d.id === id);

        if (!draft) return;

        clearTimeout(timer);

        loading = true;

        currentId = id;

        title.value = draft.title || "";

        rich.innerHTML = cleanHTML(draft.html);

        if (typeof selectedCategory !== "undefined") {
            selectedCategory = "";
        }

        document.querySelectorAll(".category")
            .forEach(button => {

                const active =
                    button.textContent.trim() ===
                    draft.category;

                button.classList.toggle("active", active);

                button.setAttribute(
                    "aria-pressed",
                    String(active)
                );

                if (active) button.click();

            });

        rich.dispatchEvent(
            new Event("input", { bubbles: true })
        );

        loading = false;
        dirty = false;

        status.textContent = "✓ Saved draft reopened";

        renderDrafts();

        editor.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }

    // CREATE NEW DRAFT

    function newDraft() {

        if (!canLeaveDraft()) return;

        clearTimeout(timer);

        loading = true;

        currentId = null;
        title.value = "";
        rich.textContent = "";

        if (typeof selectedCategory !== "undefined") {
            selectedCategory = "";
        }

        document.querySelectorAll(".category")
            .forEach(button => {

                button.classList.remove("active");

                button.setAttribute(
                    "aria-pressed",
                    "false"
                );

            });

        rich.dispatchEvent(
            new Event("input", { bubbles: true })
        );

        loading = false;
        dirty = false;

        status.textContent = "New draft — not saved yet";

        renderDrafts();

        editor.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        title.focus();

    }

    // RENAME DRAFT

    function renameDraft(id) {

        const draft = drafts.find(d => d.id === id);

        if (!draft) return;

        const name = prompt(
            "Enter a new title:",
            draft.title || "Untitled"
        );

        if (name === null) return;

        const newTitle = name.trim().slice(0, 150);

        const next = drafts.map(d => {

            if (d.id !== id) return d;

            return {
                ...d,
                title: newTitle,
                updatedAt: new Date().toISOString()
            };

        });

        if (!persist(next)) return;

        if (currentId === id) {
            title.value = newTitle;
        }

        renderDrafts();

    }

    // DUPLICATE DRAFT

    function duplicateDraft(id) {

        const draft = drafts.find(d => d.id === id);

        if (!draft) return;

        const copy = {
            ...draft,
            id: makeId(),
            title: ((draft.title || "Untitled") +
                " — Copy").slice(0, 150),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        if (persist([copy, ...drafts])) {
            renderDrafts();
        }

    }

    // DELETE DRAFT

    function deleteDraft(id) {

        const draft = drafts.find(d => d.id === id);

        if (!draft) return;

        if (!confirm(
            'Delete "' +
            (draft.title || "Untitled") +
            '" from your saved drafts?'
        )) return;

        if (!persist(
            drafts.filter(d => d.id !== id)
        )) return;

        if (currentId === id) {

            clearTimeout(timer);

            currentId = null;
            autoSave.checked = false;
            dirty = true;

            status.textContent =
                "Saved copy deleted. Your writing remains " +
                "in the editor until you clear or replace it.";

        }

        renderDrafts();

    }

    // DISPLAY DRAFT LIBRARY

    function makeButton(label, action, className = "") {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = label;
        button.className = className;

        button.addEventListener("click", action);

        return button;

    }

    function renderDrafts() {

        list.replaceChildren();

        document.getElementById("draft-total")
            .textContent = drafts.length +
                (drafts.length === 1
                    ? " saved draft"
                    : " saved drafts");

        const query = search.value.trim().toLowerCase();

        const filtered = drafts
            .filter(d => {

                return (
                    (d.title || "Untitled") + " " +
                    (d.category || "")
                ).toLowerCase().includes(query);

            })
            .sort((a, b) =>
                new Date(b.updatedAt) -
                new Date(a.updatedAt)
            );

        if (!filtered.length) {

            const empty = document.createElement("p");

            empty.className = "draft-empty";

            empty.textContent = query
                ? "No matching drafts."
                : "Your saved writing will appear here.";

            list.appendChild(empty);

            return;

        }

        filtered.forEach(draft => {

            const card = document.createElement("article");

            card.className = "draft-card";

            if (draft.id === currentId) {
                card.classList.add("selected");
            }

            const heading = document.createElement("h3");

            heading.textContent =
                draft.title || "Untitled";

            const meta = document.createElement("p");

            meta.className = "draft-meta";

            meta.textContent =
                (draft.category || "Uncategorized") +
                " · " + draft.words + " words";

            const date = document.createElement("p");

            date.className = "draft-meta";

            date.textContent =
                "Edited " +
                new Date(draft.updatedAt)
                    .toLocaleString();

            const buttons = document.createElement("div");

            buttons.className = "draft-card-actions";

            buttons.append(

                makeButton("Open", () =>
                    loadDraft(draft.id)),

                makeButton("Rename", () =>
                    renameDraft(draft.id)),

                makeButton("Duplicate", () =>
                    duplicateDraft(draft.id)),

                makeButton("Delete", () =>
                    deleteDraft(draft.id),
                    "draft-delete")

            );

            card.append(heading, meta, date, buttons);

            list.appendChild(card);

        });

    }

    // DOWNLOAD WRITING

    function downloadFile(content, filename, type) {

        const blob = new Blob(
            [content],
            { type: type }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = filename;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

    }

    function filename() {

        return (title.value.trim() || "Untitled")
            .replace(/[\\/:*?"<>|]/g, "-")
            .slice(0, 100);

    }

    document.getElementById("download-text")
        .addEventListener("click", () => {

            const text =
                (title.value.trim()
                    ? title.value.trim() + "\n\n"
                    : "") +
                rich.innerText;

            downloadFile(
                text,
                filename() + ".txt",
                "text/plain;charset=utf-8"
            );

        });

    document.getElementById("download-formatted")
        .addEventListener("click", () => {

            const safeTitle = document.createElement("div");

            safeTitle.textContent =
                title.value.trim() || "Untitled";

            const html = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${safeTitle.innerHTML}</title>
<style>
body {
    max-width: 800px;
    margin: 60px auto;
    padding: 25px;
    font-family: Georgia, serif;
    line-height: 1.9;
    color: #40362e;
}
h1 {
    font-weight: normal;
}
article {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}
</style>
</head>
<body>
<h1>${safeTitle.innerHTML}</h1>
<article>${cleanHTML(rich.innerHTML)}</article>
</body>
</html>`;

            downloadFile(
                html,
                filename() + ".html",
                "text/html;charset=utf-8"
            );

        });

    // BUTTON CONNECTIONS

    document.getElementById("save-draft")
        .addEventListener("click", () => saveDraft());

    document.getElementById("new-draft")
        .addEventListener("click", newDraft);

    search.addEventListener("input", renderDrafts);

    document.getElementById("toggle-drafts")
        .addEventListener("click", event => {

            const library =
                document.getElementById("draft-library");

            library.hidden = !library.hidden;

            event.currentTarget.textContent =
                library.hidden
                    ? "Show Drafts"
                    : "Hide Drafts";

            event.currentTarget.setAttribute(
                "aria-expanded",
                String(!library.hidden)
            );

        });

    // WARN BEFORE LOSING UNSAVED WORK

    window.addEventListener("beforeunload", event => {

        if (dirty) {

            event.preventDefault();
            event.returnValue = "";

        }

    });

    // UPDATE DEVELOPMENT NOTICES

    const note =
        document.querySelector(".writing-editor-note");

    if (note) {

        note.textContent =
            "Formatting is preserved in saved drafts. " +
            "Public submissions are currently paused.";

    }

    const development =
        document.querySelector(".development-notice");

    if (development) {

        development.innerHTML = `
            <strong>
                A little note from The Writer's Space
            </strong>

            <p>
                Your writing workspace now supports
                formatting, saved drafts and downloads.
            </p>

            <p>
                Saved drafts remain in your browser.
                Download important pieces as backups.
            </p>

            <p>
                Public submissions remain unavailable
                while community safety and moderation
                features are being completed.
            </p>
        `;

    }

    renderDrafts();

})();
