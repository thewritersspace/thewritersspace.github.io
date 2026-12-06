
(() => {
    const editor = document.querySelector(".editor");
    if (!editor) return;

    const style = document.createElement("style");

    style.textContent = `
        .ws-layout {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 320px;
            gap: 20px;
            align-items: start;
            margin: 15px 0;
        }

        .ws-layout.ws-closed {
            grid-template-columns: minmax(0, 1fr);
        }

        .ws-layout > .editor {
            min-width: 0;
            margin: 0;
        }

        .ws-panel {
            min-width: 0;
            background: #eee5d7;
            border: 1px solid #d6c9b7;
            border-radius: 8px;
            overflow: hidden;
        }

        .ws-bar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 14px;
            gap: 8px;
        }

        .ws-bar a {
            color: #89735b;
            font-size: 12px;
        }

        .ws-toggle {
            background: #89735b;
            color: white;
            border: none;
            border-radius: 6px;
            padding: 9px 12px;
            font: 14px Georgia;
            cursor: pointer;
        }

        .ws-panel iframe {
            display: block;
            width: 100%;
            height: 620px;
            border: 0;
            background: #f7f2e9;
        }

        .ws-panel[hidden] {
            display: none !important;
        }

        body .container {
            max-width: 1350px;
        }

        @media (max-width: 760px) {
            .ws-layout {
                grid-template-columns: 1fr;
            }

            .ws-panel iframe {
                height: 480px;
            }
        }
    `;

    document.head.append(style);

    const layout = document.createElement("div");
    layout.className = "ws-layout";

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "ws-toggle";
    toggle.textContent = "Hide Toolkit";
    toggle.setAttribute("aria-expanded", "true");

    editor.before(toggle, layout);
    layout.append(editor);

    const panel = document.createElement("aside");
    panel.className = "ws-panel";
    panel.id = "ws-panel";

    toggle.setAttribute("aria-controls", panel.id);

    panel.innerHTML = `
        <div class="ws-bar">
            <strong>Writer’s Toolkit</strong>
            <a href="toolkit.html"
               target="_blank"
               rel="noopener">
                Full Toolkit
            </a>
        </div>

        <iframe
            title="Writer’s Toolkit"
            src="toolkit.html?embedded=true">
        </iframe>
    `;

    layout.append(panel);

    toggle.addEventListener("click", () => {
        panel.hidden = !panel.hidden;

        layout.classList.toggle(
            "ws-closed",
            panel.hidden
        );

        toggle.textContent = panel.hidden
            ? "Open Toolkit"
            : "Hide Toolkit";

        toggle.setAttribute(
            "aria-expanded",
            String(!panel.hidden)
        );
    });
})();

