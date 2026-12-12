(function () {

    const original = document.getElementById("writing-content");
    const editor = document.querySelector(".editor");

    if (!original || !editor) return;

    const style = document.createElement("style");

    style.textContent = `
        .writing-toolbar {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 6px;
            padding: 14px 0;
            border-bottom: 1px solid #d6c9b7;
        }

        .writing-toolbar button,
        .writing-actions button {
            background: transparent;
            border: 1px solid #d6c9b7;
            border-radius: 5px;
            color: #40362e;
            padding: 9px 12px;
            font-family: Georgia, serif;
            font-size: 15px;
            cursor: pointer;
        }

        .writing-toolbar button:hover,
        .writing-actions button:hover {
            background: #eee5d7;
        }

        .writing-toolbar button.active {
            background: #89735b;
            color: white;
        }

        .toolbar-divider {
            width: 1px;
            height: 25px;
            background: #d6c9b7;
            margin: 0 4px;
        }

        .rich-writing-area {
            min-height: 480px;
            padding: 25px 5px;
            font-family: Georgia, serif;
            font-size: 18px;
            line-height: 1.9;
            color: #40362e;
            overflow-wrap: anywhere;
            white-space: pre-wrap;
            outline: none;
        }

        .rich-writing-area:empty::before {
            content: attr(data-placeholder);
            color: #a59787;
            pointer-events: none;
        }

        .writing-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 20px;
        }

        .writing-editor-note {
            font-size: 13px;
            color: #796b5d;
            line-height: 1.7;
        }

        .editor.writing-focus {
            position: fixed !important;
            inset: 0 !important;
            width: 100% !important;
            max-width: none !important;
            height: 100dvh;
            overflow-y: auto;
            z-index: 99999;
            border: none;
            border-radius: 0;
            padding: 35px max(25px, calc((100vw - 850px) / 2));
            background: #fffaf2;
        }

        .writing-focus .rich-writing-area {
            min-height: 65vh;
        }

        .fullscreen-toolkit-controls {
            display: flex;
            justify-content: flex-end;
            flex-wrap: wrap;
            gap: 10px;
            margin-bottom: 20px;
        }

        .fullscreen-toolkit-controls[hidden] {
            display: none !important;
        }

        .fullscreen-toolkit-controls button {
            background: transparent;
            border: 1px solid #d6c9b7;
            border-radius: 5px;
            color: #40362e;
            padding: 10px 15px;
            font-family: Georgia, serif;
            font-size: 14px;
            cursor: pointer;
        }

        .fullscreen-toolkit-controls button:hover {
            background: #eee5d7;
        }

        .fullscreen-toolkit-panel {
    position: fixed;
    top: 90px;
    right: 20px;
    bottom: 20px;
    width: 340px;
    max-width: calc(100vw - 40px);
    background: #eee5d7;
    border: 1px solid #d6c9b7;
    border-radius: 8px;
    overflow: hidden;
    margin: 0;
    z-index: 100000;
    box-shadow: 0 4px 18px rgba(0,0,0,0.08);
}

.editor.writing-focus:has(
    .fullscreen-toolkit-panel:not([hidden])
) {
    padding-right: 380px;
    padding-left: 35px;
}

.fullscreen-toolkit-controls {
    position: sticky;
    top: 0;
    background: #fffaf2;
    z-index: 100001;
}
        

        .fullscreen-toolkit-panel[hidden] {
            display: none !important;
        }

        .fullscreen-toolkit-panel iframe {
            display: block;
            width: 100%;
            height: 100%;
            border: none;
            background: #f7f2e9;
        }

        @media(max-width: 600px) {
            .rich-writing-area {
                min-height: 330px;
            }

            .writing-toolbar button {
                padding: 8px;
            }

            .editor.writing-focus {
                padding: 20px;
            }

            .fullscreen-toolkit-panel iframe {
    height: 100%;
}

.editor.writing-focus:has(
    .fullscreen-toolkit-panel:not([hidden])
) {
    padding: 20px;
}
        }
    `;

    document.head.appendChild(style);

    // CREATE RICH TEXT EDITOR

    const richEditor = document.createElement("div");

    richEditor.className = "rich-writing-area";

    richEditor.contentEditable = "true";

    richEditor.spellcheck = true;

    richEditor.lang = "en";

    richEditor.setAttribute("role", "textbox");

    richEditor.setAttribute("aria-multiline", "true");

    richEditor.setAttribute("aria-label", "Your writing");

    richEditor.dataset.placeholder =
        "It all begins with a word...";

    richEditor.textContent = original.value;

    original.required = false;

    original.hidden = true;

    original.style.display = "none";

    original.before(richEditor);

    // WRITING STATISTICS

    const statistics = document.createElement("span");

    const bottom = editor.querySelector(".editor-bottom");

    bottom.appendChild(statistics);

    function updateWriting() {

        const text = richEditor.innerText;

        original.value = text;

        original.dispatchEvent(
            new Event("input", { bubbles: true })
        );

        const words = text.trim()
            ? text.trim().split(/\s+/).length
            : 0;

        const characters = text.length;

        const readingTime = words
            ? Math.ceil(words / 200)
            : 0;

        statistics.textContent =
            characters + " characters · " +
            readingTime + " min read";

    }

    richEditor.addEventListener("input", updateWriting);

    // FORMATTING TOOLBAR

    const toolbar = document.createElement("div");

    toolbar.className = "writing-toolbar";

    toolbar.setAttribute("role", "toolbar");

    toolbar.setAttribute("aria-label", "Text formatting");

    richEditor.before(toolbar);

    const tools = [

        ["↶", "undo", "Undo"],
        ["↷", "redo", "Redo"],

        ["divider"],

        ["B", "bold", "Bold"],
        ["I", "italic", "Italic"],
        ["U", "underline", "Underline"],

        ["divider"],

        ["Left", "justifyLeft", "Align left"],
        ["Center", "justifyCenter", "Align center"],
        ["Right", "justifyRight", "Align right"],

        ["divider"],

        ["• List", "insertUnorderedList", "Bullet list"],
        ["1. List", "insertOrderedList", "Numbered list"],
        ["Clear", "removeFormat", "Clear formatting"]

    ];

    let savedSelection = null;

    function rememberSelection() {

        const selection = window.getSelection();

        if (
            selection.rangeCount &&
            richEditor.contains(selection.anchorNode) &&
            richEditor.contains(selection.focusNode)
        ) {

            savedSelection =
                selection.getRangeAt(0).cloneRange();

        }

    }

    document.addEventListener(
        "selectionchange",
        rememberSelection
    );

    function restoreSelection() {

        richEditor.focus();

        if (
            savedSelection &&
            richEditor.contains(
                savedSelection.commonAncestorContainer
            )
        ) {

            const selection = window.getSelection();

            selection.removeAllRanges();

            selection.addRange(savedSelection);

        }

    }

    tools.forEach(tool => {

        if (tool[0] === "divider") {

            const divider = document.createElement("span");

            divider.className = "toolbar-divider";

            toolbar.appendChild(divider);

            return;

        }

        const [label, command, description] = tool;

        const button = document.createElement("button");

        button.type = "button";

        button.textContent = label;

        button.title = description;

        button.setAttribute("aria-label", description);

        button.dataset.command = command;

        if (command === "bold") {
            button.style.fontWeight = "bold";
        }

        if (command === "italic") {
            button.style.fontStyle = "italic";
        }

        if (command === "underline") {
            button.style.textDecoration = "underline";
        }

        button.addEventListener("mousedown", event => {
            event.preventDefault();
        });

        button.addEventListener("click", () => {

            restoreSelection();

            document.execCommand(command, false, null);

            rememberSelection();

            updateWriting();

            updateToolbar();

        });

        toolbar.appendChild(button);

    });

    function updateToolbar() {

        toolbar.querySelectorAll("button").forEach(button => {

            const command = button.dataset.command;

            if (
                ["bold", "italic", "underline",
                 "justifyLeft", "justifyCenter",
                 "justifyRight", "insertUnorderedList",
                 "insertOrderedList"].includes(command)
            ) {

                const active =
                    document.queryCommandState(command);

                button.classList.toggle("active", active);

                button.setAttribute(
                    "aria-pressed",
                    String(active)
                );

            }

        });

    }

    document.addEventListener("selectionchange", () => {

        const selection = window.getSelection();

        if (richEditor.contains(selection.anchorNode)) {

            updateToolbar();

        }

    });

    // PASTE AS PLAIN TEXT

    richEditor.addEventListener("paste", event => {

        event.preventDefault();

        const text =
            event.clipboardData.getData("text/plain");

        document.execCommand(
            "insertText",
            false,
            text
        );

        updateWriting();

    });

    richEditor.addEventListener("drop", event => {
        event.preventDefault();
    });

    // FULL SCREEN MODE

    const actions = document.createElement("div");

    actions.className = "writing-actions";

    const focusButton = document.createElement("button");

    focusButton.type = "button";

    focusButton.textContent = "⛶ Full Screen";

    focusButton.setAttribute("aria-pressed", "false");

    // FULL SCREEN TOOLKIT CONTROLS

    const fullscreenControls =
        document.createElement("div");

    fullscreenControls.className =
        "fullscreen-toolkit-controls";

    fullscreenControls.hidden = true;

    const toolkitToggle =
        document.createElement("button");

    toolkitToggle.type = "button";

    toolkitToggle.textContent = "Use Toolkit";

    toolkitToggle.setAttribute(
        "aria-expanded",
        "false"
    );

    toolkitToggle.setAttribute(
        "aria-controls",
        "fullscreen-toolkit-panel"
    );

    fullscreenControls.appendChild(toolkitToggle);

    editor.prepend(fullscreenControls);

    // FULL SCREEN TOOLKIT PANEL

    const fullscreenToolkit =
        document.createElement("div");

    fullscreenToolkit.className =
        "fullscreen-toolkit-panel";

    fullscreenToolkit.id =
        "fullscreen-toolkit-panel";

    fullscreenToolkit.hidden = true;

    const toolkitFrame =
        document.createElement("iframe");

    toolkitFrame.title = "Writer's Toolkit";

    fullscreenToolkit.appendChild(toolkitFrame);

    fullscreenControls.after(fullscreenToolkit);

    let toolkitLoaded = false;

    toolkitToggle.addEventListener("click", () => {

        const opening = fullscreenToolkit.hidden;

        if (opening && !toolkitLoaded) {

            toolkitFrame.src =
                "toolkit.html?embedded=true";

            toolkitLoaded = true;

        }

        fullscreenToolkit.hidden = !opening;

        toolkitToggle.textContent = opening
            ? "Hide Toolkit"
            : "Use Toolkit";

        toolkitToggle.setAttribute(
            "aria-expanded",
            String(opening)
        );

    });

    let focusMode = false;

    let previousOverflow = "";

    function toggleFocus() {

        focusMode = !focusMode;

        editor.classList.toggle(
            "writing-focus",
            focusMode
        );

        focusButton.textContent = focusMode
            ? "Exit Full Screen"
            : "⛶ Full Screen";

        focusButton.setAttribute(
            "aria-pressed",
            String(focusMode)
        );

        fullscreenControls.hidden = !focusMode;

        if (focusMode) {

            previousOverflow =
                document.body.style.overflow;

            document.body.style.overflow = "hidden";

        } else {

            document.body.style.overflow =
                previousOverflow;

            fullscreenToolkit.hidden = true;

            toolkitToggle.textContent =
                "Use Toolkit";

            toolkitToggle.setAttribute(
                "aria-expanded",
                "false"
            );

        }

        restoreSelection();

    }

    focusButton.addEventListener("click", toggleFocus);

    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && focusMode) {

            toggleFocus();

        }

    });

    actions.appendChild(focusButton);

    editor.appendChild(actions);

    // DEVELOPMENT NOTICE

    const notice = document.createElement("p");

    notice.className = "writing-editor-note";

    notice.textContent =
        "Formatting is preserved in saved drafts. " +
        "Use Submit Anonymously when you are ready to share.";

    editor.appendChild(notice);

    // Keep the legacy form controls hidden; writing-submission.js owns submission.

    const form = document.getElementById("writing-form");

    const submit = document.getElementById("submit-button");

    const agreement = document.querySelector(".agreement");

    if (agreement) agreement.hidden = true;

    if (submit) {

        submit.hidden = true;

        submit.style.display = "none";

    }

    if (form) {

        form.addEventListener("submit", event => {

            event.preventDefault();

            event.stopImmediatePropagation();

        }, true);

    }

    updateWriting();

})();