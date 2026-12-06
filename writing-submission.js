(function () {

    const editor = document.querySelector(".editor");

    const writingArea =
        document.querySelector(".rich-writing-area");

    const originalButton =
        document.getElementById("submit-button");

    if (!editor || !writingArea || !originalButton) {
        return;
    }

    const style = document.createElement("style");

    style.textContent = `
        .anonymous-submission {
            margin-top: 25px;
            padding-top: 20px;
            border-top: 1px solid #d6c9b7;
        }

        .anonymous-submit-button {
            display: block;
            width: 100%;
            padding: 17px 20px;
            background: #89735b;
            color: white;
            border: none;
            border-radius: 6px;
            font-family: Georgia, serif;
            font-size: 18px;
            cursor: pointer;
            transition: 0.2s;
        }

        .anonymous-submit-button:hover {
            background: #705b46;
        }

        .anonymous-submission-note {
            font-size: 13px;
            color: #796b5d;
            text-align: center;
            line-height: 1.7;
            margin: 12px 0;
        }

        .anonymous-submission-status {
            background: #eee5d7;
            border: 1px solid #d6c9b7;
            border-radius: 6px;
            padding: 18px;
            margin-top: 15px;
            font-size: 14px;
            line-height: 1.8;
            color: #40362e;
        }

        .anonymous-submission-status[hidden] {
            display: none !important;
        }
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

    note.textContent =
       "Writing must be reviewed and approved " +
    "before appearing publicly.";

    const status = document.createElement("div");

    status.className = "anonymous-submission-status";

    status.setAttribute("role", "status");

    status.hidden = true;

    button.addEventListener("click", () => {

        status.hidden = false;

        const category =
            document.querySelector(".category.active");

        const writing = writingArea.innerText.trim();

        if (!category) {

            status.textContent =
                "Please select a writing category first.";

            return;
        }

        if (!writing) {

            status.textContent =
                "Please write something before continuing.";

            return;
        }

        status.textContent =
            "Your piece is ready for review. " +
            "Submissions are currently paused, " +
            "so your writing has not been sent.";
    });

    writingArea.addEventListener("input", () => {

        status.hidden = true;

    });

    document.querySelectorAll(".category").forEach(category => {

        category.addEventListener("click", () => {

            status.hidden = true;

        });

    });

    section.append(
        button,
        note,
        status
    );

    editor.appendChild(section);

})();