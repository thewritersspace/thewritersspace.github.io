
(function () {

    const editor = document.querySelector(".editor");
    const rich = document.querySelector(".rich-writing-area");

    if (!editor || !rich) return;

    // DESIGN

    const style = document.createElement("style");

    style.textContent = `
        .insights-panel {
            background: #fffaf2;
            border: 1px solid #d6c9b7;
            border-radius: 8px;
            padding: 28px;
            margin: 30px 0;
        }

        .insights-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 15px;
        }

        .insights-header h2 {
            margin: 0;
            font-size: 28px;
            font-weight: normal;
        }

        .insights-subtitle {
            color: #89735b;
            font-style: italic;
            line-height: 1.7;
        }

        .insights-panel button {
            background: transparent;
            color: #40362e;
            border: 1px solid #d6c9b7;
            border-radius: 5px;
            padding: 10px 15px;
            font-family: Georgia, serif;
            cursor: pointer;
        }

        .insights-panel button:hover {
            background: #eee5d7;
        }

        .insights-panel .analyze-button {
            background: #89735b;
            color: white;
        }

        .insights-stats {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
            margin: 25px 0;
        }

        .insight-stat {
            background: #f7f2e9;
            border: 1px solid #d6c9b7;
            border-radius: 6px;
            padding: 20px 10px;
            text-align: center;
        }

        .insight-number {
            font-size: 30px;
            color: #40362e;
        }

        .insight-label {
            color: #89735b;
            font-size: 13px;
            margin-top: 8px;
        }

        .insight-section {
            background: #f7f2e9;
            border: 1px solid #d6c9b7;
            border-radius: 7px;
            padding: 22px;
            margin: 18px 0;
        }

        .insight-section h3 {
            font-size: 22px;
            font-weight: normal;
            margin: 0 0 12px;
        }

        .insight-section p {
            color: #796b5d;
            line-height: 1.8;
            font-size: 15px;
        }

        .repetition-row {
            display: grid;
            grid-template-columns: minmax(80px, 120px)
                1fr 65px;
            align-items: center;
            gap: 12px;
            margin: 15px 0;
            font-size: 14px;
        }

        .repetition-word {
            overflow-wrap: anywhere;
        }

        .repetition-track {
            height: 8px;
            background: #e4d8c7;
            border-radius: 10px;
            overflow: hidden;
        }

        .repetition-fill {
            height: 100%;
            background: #89735b;
            border-radius: 10px;
        }

        .sentence-chart {
            display: flex;
            align-items: flex-end;
            gap: 5px;
            height: 100px;
            padding: 10px 0;
            border-bottom: 1px solid #d6c9b7;
            margin: 20px 0;
        }

        .sentence-bar {
            flex: 1;
            background: #b7a38a;
            border-radius: 3px 3px 0 0;
            min-width: 3px;
        }

        .suggestion-card {
            background: #fffaf2;
            border: 1px solid #d6c9b7;
            border-radius: 6px;
            padding: 18px;
            margin: 15px 0;
        }

        .suggestion-type {
            text-transform: uppercase;
            font-size: 11px;
            letter-spacing: 2px;
            color: #89735b;
        }

        .suggestion-example {
            color: #40362e;
            font-size: 17px;
            line-height: 1.7;
            margin: 12px 0;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
        }

        .suggestion-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 12px;
        }

        .suggestion-actions button {
            font-size: 13px;
        }

        .insights-note {
            color: #89735b;
            font-size: 13px;
            line-height: 1.7;
        }

        .insights-message {
            color: #796b5d;
            line-height: 1.7;
        }

        .insights-panel[hidden],
        .insights-panel [hidden] {
            display: none !important;
        }

        @media(max-width: 700px) {

            .insights-stats {
                grid-template-columns: repeat(2, 1fr);
            }

            .insights-panel {
                padding: 18px;
            }

            .insight-section {
                padding: 16px;
            }

        }
    `;

    document.head.appendChild(style);

    // CREATE WRITING INSIGHTS PANEL

    const panel = document.createElement("section");

    panel.className = "insights-panel";
    panel.id = "writing-insights";

    panel.innerHTML = `
        <div class="insights-header">

            <h2>✧ Writing Insights</h2>

            <button
                type="button"
                id="analyze-writing"
                class="analyze-button">
                Analyze Writing
            </button>

        </div>

        <p class="insights-subtitle">
            Strengthen your writing without losing your voice.
        </p>

        <p id="insights-message"
            class="insights-message"
            role="status">
            Analyze your current piece to discover
            patterns, writing habits and possible improvements.
        </p>

        <div id="insights-results" hidden>

            <div class="insights-stats">

                <div class="insight-stat">
                    <div class="insight-number"
                        id="insight-words">0</div>
                    <div class="insight-label">Words</div>
                </div>

                <div class="insight-stat">
                    <div class="insight-number"
                        id="insight-sentences">0</div>
                    <div class="insight-label">Sentence Units</div>
                </div>

                <div class="insight-stat">
                    <div class="insight-number"
                        id="insight-average">0</div>
                    <div class="insight-label">Average Sentence Length</div>
                </div>

                <div class="insight-stat">
                    <div class="insight-number"
                        id="insight-reading">0</div>
                    <div class="insight-label">Minutes to Read</div>
                </div>

            </div>

            <div class="insight-section">

                <h3>Word Repetition</h3>

                <p>
                    Notice words that appear frequently
                    throughout your piece.
                </p>

                <div id="repetition-results"></div>

            </div>

            <div class="insight-section">

                <h3>Sentence Variety</h3>

                <p id="sentence-description"></p>

                <div id="sentence-chart"
                    class="sentence-chart"
                    role="img"
                    aria-label="Sentence length chart">
                </div>

                <p id="sentence-details"></p>

            </div>

            <div class="insight-section">

                <h3>Readability</h3>

                <p id="readability-result"></p>

                <p class="insights-note">
                    Readability is an estimate,
                    not a grade or measure of writing quality.
                </p>

            </div>

            <div class="insight-section">

                <h3>Writing Suggestions</h3>

                <p>
                    Consider these suggestions only when
                    they suit your intended meaning and style.
                </p>

                <div id="suggestion-results"></div>

            </div>

        </div>

        <p class="insights-note">
            Analysis is performed locally using writing rules.
            Your draft is not sent to an external AI service.
            Suggestions may miss errors or flag intentional
            creative choices.
        </p>
    `;

    const form = document.getElementById("writing-form");

    form.after(panel);

    // EDITOR SHORTCUT

    const shortcut = document.createElement("button");

    shortcut.type = "button";
    shortcut.textContent = "✧ Analyze Writing";

    const actionArea =
        editor.querySelector(".draft-actions") ||
        editor.querySelector(".writing-actions");

    if (actionArea) {
        actionArea.appendChild(shortcut);
    }

    shortcut.addEventListener("click", () => {

        if (editor.classList.contains("writing-focus")) {

            const focusButton =
                editor.querySelector(".writing-actions button");

            if (focusButton) focusButton.click();

        }

        analyzeWriting();

        panel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

    // COMMON WORDS TO EXCLUDE FROM REPETITION

    const stopWords = new Set(`
        the a an and or but if so because as at by
        for from in into of on onto to with without
        is am are was were be been being have has had
        do does did can could would should will shall
        may might must not no yes it its this that
        these those there here then than when where
        who whom whose which what why how i me my
        mine myself you your yours yourself he him
        his she her hers they them their theirs we
        us our ours all some any each every both
        either neither one two more most other
        another such up down out over under again
        only just also about through while until
        before after
    `.trim().split(/\s+/));

    // VOCABULARY SUGGESTIONS

    const vocabulary = {

        "very happy":
            "delighted, joyful, elated",

        "very sad":
            "sorrowful, heartbroken, melancholy",

        "very tired":
            "exhausted, weary, drained",

        "very dark":
            "pitch-black, dim, shadowy",

        "very bright":
            "radiant, brilliant, luminous",

        "very quiet":
            "hushed, silent, still",

        "very loud":
            "thunderous, deafening, booming",

        "very cold":
            "freezing, bitter, icy",

        "very hot":
            "scorching, sweltering, burning",

        "very beautiful":
            "striking, exquisite, breathtaking",

        "very small":
            "tiny, miniature, delicate",

        "very big":
            "enormous, immense, vast",

        "very scared":
            "terrified, frightened, alarmed",

        "very angry":
            "furious, enraged, indignant",

        "very confused":
            "bewildered, puzzled, uncertain",

        "very important":
            "essential, significant, crucial",

        "very strange":
            "peculiar, unusual, uncanny",

        "very fast":
            "swift, rapid, speedy",

        "very slow":
            "gradual, unhurried, sluggish",

        "very old":
            "ancient, aged, weathered",

        "very good":
            "excellent, remarkable, impressive",

        "very bad":
            "terrible, dreadful, unpleasant"

    };

    const fillerWords = [
        "really",
        "very",
        "basically",
        "actually",
        "literally",
        "somewhat",
        "kind of",
        "sort of",
        "a little bit",
        "in a way"
    ];

    // TEXT PROCESSING

    function getWords(text) {

        return text.match(
            /[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu
        ) || [];

    }

    function getSentences(text) {

        if (
            typeof Intl !== "undefined" &&
            typeof Intl.Segmenter === "function"
        ) {

            const segmenter = new Intl.Segmenter(
                "en",
                { granularity: "sentence" }
            );

            return Array.from(segmenter.segment(text))
                .map(item => item.segment.trim())
                .filter(item => getWords(item).length);

        }

        return (
            text.match(/[^.!?]+[.!?]*/g) || []
        )
            .map(sentence => sentence.trim())
            .filter(sentence => getWords(sentence).length);

    }

    function getCategory() {

        const active =
            document.querySelector(".category.active");

        return active
            ? active.textContent.trim()
            : "Other";

    }

    function countSyllables(word) {

        word = word.toLowerCase()
            .replace(/[^a-z]/g, "");

        if (!word) return 0;

        if (word.length <= 3) return 1;

        word = word.replace(
            /(?:[^laeiouy]es|ed|[^laeiouy]e)$/,
            ""
        );

        word = word.replace(/^y/, "");

        const groups = word.match(/[aeiouy]+/g);

        return Math.max(
            1,
            groups ? groups.length : 1
        );

    }

    function escapeRegex(text) {

        return text.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

    }

    function makeElement(tag, text, className) {

        const element = document.createElement(tag);

        if (text !== undefined) {
            element.textContent = text;
        }

        if (className) {
            element.className = className;
        }

        return element;

    }

    // WORD REPETITION

    function analyzeRepetition(words, poetry) {

        const container =
            document.getElementById("repetition-results");

        container.replaceChildren();

        const frequencies = new Map();

        words.forEach(word => {

            const normalized = word.toLowerCase();

            if (
                normalized.length < 3 ||
                stopWords.has(normalized) ||
                !/\p{L}/u.test(normalized)
            ) return;

            frequencies.set(
                normalized,
                (frequencies.get(normalized) || 0) + 1
            );

        });

        const repeated = Array.from(frequencies.entries())
            .filter(item => item[1] >= 3)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        if (!repeated.length) {

            container.appendChild(makeElement(
                "p",
                "No content words repeated three or more times."
            ));

            return;

        }

        const highest = repeated[0][1];

        repeated.forEach(([word, count]) => {

            const row = makeElement(
                "div", undefined, "repetition-row"
            );

            const label = makeElement(
                "span", word, "repetition-word"
            );

            const track = makeElement(
                "div", undefined, "repetition-track"
            );

            const fill = makeElement(
                "div", undefined, "repetition-fill"
            );

            fill.style.width =
                (count / highest * 100) + "%";

            track.appendChild(fill);

            row.append(
                label,
                track,
                makeElement("span", count + " times")
            );

            container.appendChild(row);

        });

        container.appendChild(makeElement(
            "p",
            poetry
                ? "Repetition can create rhythm, emphasis and meaning in poetry."
                : "Repeated words may be intentional. Consider alternatives only when repetition feels distracting.",
            "insights-note"
        ));

    }

    // SENTENCE VARIETY

    function analyzeSentences(sentences, poetry) {

        const chart =
            document.getElementById("sentence-chart");

        const description =
            document.getElementById("sentence-description");

        const details =
            document.getElementById("sentence-details");

        chart.replaceChildren();

        if (poetry) {

            chart.hidden = true;

            description.textContent =
                "Poetry is not evaluated using conventional sentence-length expectations.";

            details.textContent =
                "Line breaks, fragments and repetition can be deliberate artistic choices.";

            return;

        }

        chart.hidden = false;

        const lengths = sentences.map(
            sentence => getWords(sentence).length
        );

        if (!lengths.length) return;

        const displayed = lengths.slice(0, 40);

        const maximum = Math.max(...displayed, 1);

        displayed.forEach((length, index) => {

            const bar = makeElement(
                "div", undefined, "sentence-bar"
            );

            bar.style.height =
                Math.max(5, length / maximum * 100) + "%";

            bar.title =
                "Sentence " + (index + 1) +
                ": " + length + " words";

            chart.appendChild(bar);

        });

        chart.setAttribute(
            "aria-label",
            "Sentence lengths in words: " +
            displayed.join(", ")
        );

        const average =
            lengths.reduce((a, b) => a + b, 0) /
            lengths.length;

        const deviation = Math.sqrt(
            lengths.reduce(
                (sum, length) =>
                    sum + Math.pow(length - average, 2),
                0
            ) / lengths.length
        );

        if (lengths.length < 4) {

            description.textContent =
                "Write a few more sentences for a more useful comparison.";

        } else if (deviation < 4) {

            description.textContent =
                "Your sentences have similar lengths. Consider varying their rhythm if the passage feels repetitive.";

        } else {

            description.textContent =
                "Your writing contains a mixture of sentence lengths.";

        }

        details.textContent =
            "Shortest: " + Math.min(...lengths) +
            " words · Longest: " + Math.max(...lengths) +
            " words" +
            (lengths.length > 40
                ? " · Chart shows the first 40 sentences."
                : "");

    }

    // READABILITY

    function analyzeReadability(words, sentences, poetry) {

        const result =
            document.getElementById("readability-result");

        if (poetry) {

            result.textContent =
                "Readability scoring is disabled for poetry because poetic structure does not follow ordinary prose conventions.";

            return;

        }

        if (words.length < 50 || sentences.length < 3) {

            result.textContent =
                "Add at least 50 words and three sentences for a preliminary readability estimate.";

            return;

        }

        const syllables = words.reduce(
            (total, word) =>
                total + countSyllables(word),
            0
        );

        const score =
            206.835 -
            1.015 * (words.length / sentences.length) -
            84.6 * (syllables / words.length);

        let description;

        if (score >= 80) {
            description = "Relatively easy to read";
        } else if (score >= 60) {
            description = "Generally accessible prose";
        } else if (score >= 40) {
            description = "More complex prose";
        } else {
            description = "Dense or demanding prose";
        }

        result.textContent =
            "Estimated Flesch Reading Ease: " +
            Math.round(score) +
            " — " + description + ".";

    }

    // SUGGESTION CARDS

    function addSuggestion(type, example, explanation, term) {

        const container =
            document.getElementById("suggestion-results");

        const card = makeElement(
            "article", undefined, "suggestion-card"
        );

        const label = makeElement(
            "div", type, "suggestion-type"
        );

        const quote = makeElement(
            "div", example, "suggestion-example"
        );

        const reason = makeElement("p", explanation);

        const actions = makeElement(
            "div", undefined, "suggestion-actions"
        );

        if (term) {

            const copy = makeElement(
                "button", "Copy Word for Toolkit"
            );

            copy.type = "button";

            copy.addEventListener("click", async () => {

                try {

                    await navigator.clipboard.writeText(term);

                    copy.textContent = "Copied!";

                } catch (error) {

                    window.prompt(
                        "Copy this word into the Toolkit:",
                        term
                    );

                }

            });

            actions.appendChild(copy);

        }

        const dismiss = makeElement("button", "Dismiss");

        dismiss.type = "button";

        dismiss.addEventListener("click", () => {

            card.remove();

            if (!container.children.length) {

                container.appendChild(makeElement(
                    "p",
                    "All suggestions have been dismissed."
                ));

            }

        });

        actions.appendChild(dismiss);

        card.append(label, quote, reason, actions);

        container.appendChild(card);

    }

    // GENERATE WRITING SUGGESTIONS

    function analyzeSuggestions(text, sentences, poetry) {

        const container =
            document.getElementById("suggestion-results");

        container.replaceChildren();

        let suggestions = 0;

        // VOCABULARY

        Object.entries(vocabulary).forEach(
            ([phrase, alternatives]) => {

                const pattern = new RegExp(
                    "\\b" + escapeRegex(phrase) + "\\b",
                    "i"
                );

                const match = text.match(pattern);

                if (match && suggestions < 12) {

                    addSuggestion(
                        "Vocabulary",
                        match[0],
                        "Possible alternatives: " +
                        alternatives +
                        ". Choose only what preserves your intended meaning.",
                        phrase.replace(/^very /, "")
                    );

                    suggestions++;

                }

            }
        );

        // LONG SENTENCES

        if (!poetry) {

            sentences.filter(sentence =>
                getWords(sentence).length > 35
            ).slice(0, 3).forEach(sentence => {

                addSuggestion(
                    "Sentence Structure",
                    sentence,
                    "This sentence contains " +
                    getWords(sentence).length +
                    " words. Consider whether a shorter sentence or a deliberate pause would improve clarity."
                );

                suggestions++;

            });

        }

        // REPETITIVE SENTENCE BEGINNINGS

        if (!poetry) {

            const beginnings = new Map();

            sentences.forEach(sentence => {

                const words = getWords(sentence);

                if (!words.length) return;

                const first = words[0].toLowerCase();

                beginnings.set(
                    first,
                    (beginnings.get(first) || 0) + 1
                );

            });

            Array.from(beginnings.entries())
                .filter(([word, count]) =>

                    count >= 3 &&
                    count / sentences.length >= 0.3

                )
                .slice(0, 3)
                .forEach(([word, count]) => {

                    addSuggestion(
                        "Sentence Beginnings",
                        '"' + word + '"',
                        count + " sentences begin with this word. Consider varying your openings if the repetition is unintentional."
                    );

                    suggestions++;

                });

        }

        // FILLER WORDS

        fillerWords.forEach(word => {

            const pattern = new RegExp(
                "\\b" + escapeRegex(word) + "\\b",
                "gi"
            );

            const matches = text.match(pattern) || [];

            if (matches.length >= 3 && suggestions < 20) {

                addSuggestion(
                    "Word Choice",
                    word + " — " + matches.length + " uses",
                    "Check whether this expression adds emphasis, meaning or character voice. If not, you could remove some instances."
                );

                suggestions++;

            }

        });

        // BASIC PUNCTUATION AND SPACING

        if (!poetry) {

            const spacing = text.match(
                /[ \t]+[,.;!?]/g
            );

            if (spacing) {

                addSuggestion(
                    "Punctuation",
                    spacing.length + " possible spacing issues",
                    "English punctuation usually does not require a space before a comma, period, semicolon, question mark or exclamation mark."
                );

                suggestions++;

            }

            const repeatedPunctuation = text.match(
                /[!?]{3,}/g
            );

            if (repeatedPunctuation) {

                addSuggestion(
                    "Punctuation",
                    repeatedPunctuation[0],
                    "Multiple punctuation marks may be intentional, especially in dialogue. Check whether they fit your desired tone."
                );

                suggestions++;

            }

            const lowercase = sentences.filter(sentence =>
                /^[a-z]/.test(sentence.trim())
            );

            if (lowercase.length) {

                addSuggestion(
                    "Capitalization",
                    lowercase[0].slice(0, 200),
                    "This sentence begins with a lowercase letter. Check whether capitalization is needed."
                );

                suggestions++;

            }

        }

        // ACCIDENTALLY REPEATED WORDS

        const duplicates = text.match(
            /\b([a-z]+)[ \t]+\1\b/gi
        );

        if (duplicates && !poetry) {

            Array.from(new Set(duplicates))
                .slice(0, 3)
                .forEach(duplicate => {

                    addSuggestion(
                        "Repeated Words",
                        duplicate,
                        "Check whether this consecutive repetition is intentional."
                    );

                    suggestions++;

                });

        }

        if (!suggestions) {

            container.appendChild(makeElement(
                "p",
                "No suggestions were identified by the current writing rules. This does not guarantee that the piece is error-free."
            ));

        }

    }

    // MAIN ANALYSIS

    function analyzeWriting() {

        const text = rich.innerText.trim();

        const message =
            document.getElementById("insights-message");

        const results =
            document.getElementById("insights-results");

        const words = getWords(text);

        if (!words.length) {

            results.hidden = true;

            message.textContent =
                "Write something in the editor before analyzing your piece.";

            return;

        }

        const category = getCategory();

        const poetry = category === "Poems";

        const sentences = getSentences(text);

        const average = sentences.length
            ? words.length / sentences.length
            : 0;

        document.getElementById("insight-words")
            .textContent = words.length;

        document.getElementById("insight-sentences")
            .textContent = poetry ? "—" : sentences.length;

        document.getElementById("insight-average")
            .textContent = poetry ? "—" : average.toFixed(1);

        document.getElementById("insight-reading")
            .textContent = Math.ceil(words.length / 200);

        analyzeRepetition(words, poetry);

        analyzeSentences(sentences, poetry);

        analyzeReadability(words, sentences, poetry);

        analyzeSuggestions(text, sentences, poetry);

        results.hidden = false;

        message.textContent = poetry
            ? "Poetry analysis complete. Creative structure and intentional repetition are respected."
            : "Analysis complete. Explore the suggestions below at your own pace.";

    }

    document.getElementById("analyze-writing")
        .addEventListener("click", analyzeWriting);

    // MARK RESULTS AS OUTDATED WHEN WRITING CHANGES

    function markOutdated() {

        const results =
            document.getElementById("insights-results");

        if (!results.hidden) {

            results.hidden = true;

            document.getElementById("insights-message")
                .textContent =
                    "Your writing has changed. Analyze again for updated insights.";

        }

    }

    rich.addEventListener("input", markOutdated);

    document.querySelectorAll(".category")
        .forEach(button => {

            button.addEventListener(
                "click",
                markOutdated
            );

        });

})();
