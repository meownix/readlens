(function () {
  const STORAGE_KEY = "read-along-presenter-pages-v1";
  const DEFAULT_PAGE_BACKGROUND_COLOR = "#0f1720";
  const DEFAULT_PAGE_TEXT_COLOR = "#ffffff";
  const WORD_PATTERN = /[\p{L}\p{N}]+(?:['.-][\p{L}\p{N}]+)*/gu;
  const ALLOWED_TAGS = new Set([
    "A",
    "B",
    "BLOCKQUOTE",
    "BR",
    "DIV",
    "EM",
    "H1",
    "H2",
    "H3",
    "I",
    "LI",
    "OL",
    "P",
    "S",
    "SPAN",
    "STRONG",
    "U",
    "UL",
  ]);
  const DROP_TAGS = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "META", "LINK"]);
  const LETTER_SPOKEN_ALIASES = {
    a: new Set(["a", "ay"]),
    b: new Set(["b", "be", "bee"]),
    c: new Set(["c", "sea", "see"]),
    d: new Set(["d", "dee"]),
    e: new Set(["e", "ee"]),
    f: new Set(["f", "eff"]),
    g: new Set(["g", "gee"]),
    h: new Set(["h", "aitch", "haitch"]),
    i: new Set(["i", "eye"]),
    j: new Set(["j", "jay"]),
    k: new Set(["k", "kay"]),
    l: new Set(["l", "el"]),
    m: new Set(["m", "em"]),
    n: new Set(["n", "en"]),
    o: new Set(["o", "oh"]),
    p: new Set(["p", "pee"]),
    q: new Set(["q", "cue", "queue"]),
    r: new Set(["r", "ar", "are"]),
    s: new Set(["s", "ess"]),
    t: new Set(["t", "tea", "tee"]),
    u: new Set(["u", "you"]),
    v: new Set(["v", "vee"]),
    w: new Set(["w"]),
    x: new Set(["x", "ex"]),
    y: new Set(["y", "why"]),
    z: new Set(["z", "zed", "zee"]),
  };
  const LANGUAGE_LABELS = {
    auto: "Auto detect",
    "en-US": "English (US)",
    "en-GB": "English (UK)",
    "id-ID": "Indonesian",
    "ms-MY": "Malay",
    "es-ES": "Spanish",
    "fr-FR": "French",
    "de-DE": "German",
  };
  const AUTO_LANGUAGE_CANDIDATES = [
    {
      code: "id-ID",
      label: LANGUAGE_LABELS["id-ID"],
      priority: 7,
      words: new Set([
        "ada",
        "adalah",
        "akan",
        "aku",
        "anda",
        "atau",
        "bagaimana",
        "baik",
        "belajar",
        "belum",
        "bermain",
        "bisa",
        "bukan",
        "dan",
        "dapat",
        "dari",
        "dengan",
        "di",
        "dalam",
        "hari",
        "ini",
        "itu",
        "juga",
        "kami",
        "kamu",
        "karena",
        "kasih",
        "ke",
        "keluarga",
        "kita",
        "lebih",
        "makan",
        "malam",
        "mereka",
        "membaca",
        "minum",
        "pada",
        "pagi",
        "pergi",
        "rumah",
        "saya",
        "sebagai",
        "sekolah",
        "selamat",
        "semua",
        "siang",
        "sudah",
        "telah",
        "terima",
        "tidak",
        "untuk",
        "yang",
      ]),
      strongWords: new Set([
        "aku",
        "bagaimana",
        "belajar",
        "bisa",
        "karena",
        "kamu",
        "membaca",
        "nggak",
        "tidak",
        "yang",
      ]),
    },
    {
      code: "ms-MY",
      label: LANGUAGE_LABELS["ms-MY"],
      priority: 2,
      words: new Set([
        "ada",
        "adalah",
        "akan",
        "anda",
        "atau",
        "awak",
        "baik",
        "belajar",
        "belum",
        "bermain",
        "boleh",
        "bukan",
        "dan",
        "daripada",
        "dari",
        "dengan",
        "di",
        "dalam",
        "hari",
        "ialah",
        "ini",
        "itu",
        "juga",
        "kami",
        "kasih",
        "ke",
        "keluarga",
        "kerana",
        "kita",
        "lebih",
        "makan",
        "malam",
        "mereka",
        "membaca",
        "minum",
        "pada",
        "pagi",
        "pergi",
        "rumah",
        "saya",
        "sebagai",
        "sekolah",
        "selamat",
        "semua",
        "sudah",
        "telah",
        "terima",
        "tidak",
        "tengahari",
        "untuk",
        "yang",
      ]),
      strongWords: new Set(["awak", "boleh", "daripada", "ialah", "kerana", "tengahari"]),
    },
    {
      code: "en-US",
      label: LANGUAGE_LABELS["en-US"],
      priority: 5,
      words: new Set([
        "about",
        "and",
        "are",
        "because",
        "book",
        "can",
        "day",
        "for",
        "from",
        "good",
        "have",
        "hello",
        "is",
        "morning",
        "night",
        "not",
        "page",
        "read",
        "school",
        "that",
        "the",
        "this",
        "to",
        "was",
        "we",
        "will",
        "with",
        "you",
      ]),
      strongWords: new Set(["because", "hello", "read", "school", "that", "the", "this", "will"]),
    },
    {
      code: "es-ES",
      label: LANGUAGE_LABELS["es-ES"],
      priority: 4,
      words: new Set([
        "buenos",
        "como",
        "con",
        "de",
        "del",
        "el",
        "en",
        "es",
        "esta",
        "este",
        "gracias",
        "hola",
        "la",
        "las",
        "los",
        "para",
        "por",
        "que",
        "una",
        "y",
      ]),
      strongWords: new Set(["buenos", "como", "gracias", "hola", "para", "que"]),
      pattern: /[¿¡ñ]/i,
    },
    {
      code: "fr-FR",
      label: LANGUAGE_LABELS["fr-FR"],
      priority: 4,
      words: new Set([
        "avec",
        "bonjour",
        "ce",
        "dans",
        "de",
        "des",
        "du",
        "est",
        "et",
        "la",
        "le",
        "les",
        "merci",
        "pas",
        "pour",
        "que",
        "qui",
        "une",
        "vous",
      ]),
      strongWords: new Set(["avec", "bonjour", "merci", "pour", "vous"]),
      pattern: /[àâçéèêëîïôùûüÿœ]/i,
    },
    {
      code: "de-DE",
      label: LANGUAGE_LABELS["de-DE"],
      priority: 4,
      words: new Set([
        "auf",
        "das",
        "der",
        "die",
        "ein",
        "eine",
        "guten",
        "hallo",
        "ich",
        "ist",
        "mit",
        "nicht",
        "und",
        "von",
        "wir",
        "zu",
      ]),
      strongWords: new Set(["das", "der", "die", "guten", "hallo", "ich", "nicht"]),
      pattern: /[äöüß]/i,
    },
  ];

  const editorView = document.getElementById("editor-view");
  const pageList = document.getElementById("page-list");
  const editor = document.getElementById("html-editor");
  const addPageButton = document.getElementById("add-page");
  const presentButton = document.getElementById("present");
  const toolbar = document.querySelector(".toolbar");
  const pageBackgroundColorInput = document.getElementById("page-background-color");
  const pageTextColorInput = document.getElementById("page-text-color");

  const presenter = document.getElementById("presenter");
  const slideStage = document.getElementById("slide-stage");
  const exitPresenterButton = document.getElementById("exit-presenter");
  const previousPageButton = document.getElementById("previous-page");
  const nextPageButton = document.getElementById("next-page");
  const resetPageButton = document.getElementById("reset-page");
  const fullscreenButton = document.getElementById("toggle-fullscreen");
  const toggleListeningButton = document.getElementById("toggle-listening");
  const pageCounter = document.getElementById("page-counter");
  const speechStatus = document.getElementById("speech-status");
  const languageSelect = document.getElementById("language");
  const allowSkipToggle = document.getElementById("allow-skip");

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  let pages = loadPages();
  let activePageIndex = 0;
  let presenterPageIndex = 0;
  let speechRecognition = null;
  let listening = false;
  let restartTimer = 0;
  let advanceTimer = 0;
  let pageWords = [];
  let currentWordIndex = 0;
  let processedResultIndexes = new Set();
  let suppressRestart = false;
  let currentRecognitionLanguage = "en-US";
  let currentRecognitionLanguageLabel = LANGUAGE_LABELS["en-US"];
  let currentRecognitionLanguageIsAuto = true;
  let autoLanguageFallbackUsed = false;
  let pendingLanguageFallback = false;

  function loadPages() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(stored) && stored.length) {
        return stored.map(normalizePage);
      }
    } catch (error) {
      console.warn("Could not load saved pages", error);
    }

    return [
      {
        id: createId(),
        html: "<h1>First page</h1><p>Type your text here, then press Present.</p>",
        backgroundColor: DEFAULT_PAGE_BACKGROUND_COLOR,
        textColor: DEFAULT_PAGE_TEXT_COLOR,
      },
    ];
  }

  function normalizePage(page) {
    return {
      id: page.id || createId(),
      html: sanitizeHtml(page.html || ""),
      backgroundColor: getSafeColor(page.backgroundColor, DEFAULT_PAGE_BACKGROUND_COLOR),
      textColor: getSafeColor(page.textColor, DEFAULT_PAGE_TEXT_COLOR),
    };
  }

  function getSafeColor(value, fallback) {
    return /^#[0-9a-f]{6}$/i.test(value || "") ? value : fallback;
  }

  function createId() {
    return `page-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function savePages() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
  }

  function saveCurrentPage() {
    pages[activePageIndex].html = sanitizeHtml(editor.innerHTML);
    pages[activePageIndex].backgroundColor = getSafeColor(
      pageBackgroundColorInput.value,
      DEFAULT_PAGE_BACKGROUND_COLOR,
    );
    pages[activePageIndex].textColor = getSafeColor(pageTextColorInput.value, DEFAULT_PAGE_TEXT_COLOR);
    savePages();
    renderPageList();
  }

  function sanitizeHtml(html) {
    const template = document.createElement("template");
    template.innerHTML = html;
    sanitizeChildren(template.content);
    return template.innerHTML;
  }

  function sanitizeChildren(parent) {
    Array.from(parent.childNodes).forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node;

        if (DROP_TAGS.has(element.tagName)) {
          element.remove();
          return;
        }

        sanitizeChildren(element);

        if (!ALLOWED_TAGS.has(element.tagName)) {
          unwrapElement(element);
          return;
        }

        cleanAttributes(element);
      }
    });
  }

  function unwrapElement(element) {
    const parent = element.parentNode;
    if (!parent) return;

    while (element.firstChild) {
      parent.insertBefore(element.firstChild, element);
    }

    element.remove();
  }

  function cleanAttributes(element) {
    Array.from(element.attributes).forEach((attribute) => {
      const name = attribute.name.toLowerCase();

      if (element.tagName === "A" && name === "href") {
        if (isSafeUrl(attribute.value)) {
          element.setAttribute("target", "_blank");
          element.setAttribute("rel", "noopener noreferrer");
          return;
        }
      }

      element.removeAttribute(attribute.name);
    });
  }

  function isSafeUrl(value) {
    try {
      const url = new URL(value, window.location.href);
      return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol);
    } catch {
      return false;
    }
  }

  function renderPageList() {
    pageList.innerHTML = "";

    pages.forEach((page, index) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      const number = document.createElement("span");
      const title = document.createElement("span");
      const canDeletePage = pages.length > 1;

      item.className = "page-row";

      button.type = "button";
      button.className = `page-tab${index === activePageIndex ? " active" : ""}`;
      button.addEventListener("click", () => switchPage(index));

      number.className = "page-number";
      number.textContent = String(index + 1);

      title.className = "page-title";
      title.textContent = getPageTitle(page.html, index);

      button.append(number, title);
      item.append(button);

      if (canDeletePage) {
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-page-button";
        deleteButton.title = `Delete page ${index + 1}`;
        deleteButton.setAttribute("aria-label", `Delete page ${index + 1}`);
        deleteButton.addEventListener("click", (event) => {
          event.stopPropagation();
          deletePage(index);
        });
        item.append(deleteButton);
      }

      pageList.append(item);
    });
  }

  function getPageTitle(html, index) {
    const template = document.createElement("template");
    template.innerHTML = html;
    const text = (template.content.textContent || "").replace(/\s+/g, " ").trim();
    return text ? text.slice(0, 56) : `Page ${index + 1}`;
  }

  function switchPage(index) {
    if (index === activePageIndex) return;
    saveCurrentPage();
    activePageIndex = index;
    loadActivePageIntoEditor();
    renderPageList();
    editor.focus();
  }

  function loadActivePageIntoEditor() {
    const page = pages[activePageIndex];
    editor.innerHTML = page.html;
    pageBackgroundColorInput.value = getSafeColor(page.backgroundColor, DEFAULT_PAGE_BACKGROUND_COLOR);
    pageTextColorInput.value = getSafeColor(page.textColor, DEFAULT_PAGE_TEXT_COLOR);
    applyEditorPageColors(page);
  }

  function addPage() {
    saveCurrentPage();
    pages.splice(activePageIndex + 1, 0, {
      id: createId(),
      html: "<p></p>",
      backgroundColor: DEFAULT_PAGE_BACKGROUND_COLOR,
      textColor: DEFAULT_PAGE_TEXT_COLOR,
    });
    activePageIndex += 1;
    loadActivePageIntoEditor();
    savePages();
    renderPageList();
    editor.focus();
  }

  function updateCurrentPageColors() {
    const page = pages[activePageIndex];
    page.backgroundColor = getSafeColor(pageBackgroundColorInput.value, DEFAULT_PAGE_BACKGROUND_COLOR);
    page.textColor = getSafeColor(pageTextColorInput.value, DEFAULT_PAGE_TEXT_COLOR);
    applyEditorPageColors(page);
    savePages();
  }

  function applyEditorPageColors(page) {
    editor.style.backgroundColor = getSafeColor(page.backgroundColor, DEFAULT_PAGE_BACKGROUND_COLOR);
    editor.style.color = getSafeColor(page.textColor, DEFAULT_PAGE_TEXT_COLOR);
  }

  function deletePage(index) {
    if (pages.length === 1) return;

    const title = getPageTitle(pages[index].html, index);
    const confirmed = window.confirm(`Delete page ${index + 1}: "${title}"?`);
    if (!confirmed) return;

    saveCurrentPage();
    pages.splice(index, 1);

    if (activePageIndex > index) {
      activePageIndex -= 1;
    } else if (activePageIndex >= pages.length) {
      activePageIndex = pages.length - 1;
    }

    activePageIndex = Math.max(0, Math.min(activePageIndex, pages.length - 1));
    loadActivePageIntoEditor();
    savePages();
    renderPageList();
    editor.focus();
  }

  function handleToolbarClick(event) {
    const button = event.target.closest("button");
    if (!button) return;

    editor.focus();

    if (button.dataset.block) {
      document.execCommand("formatBlock", false, button.dataset.block);
      saveCurrentPage();
      return;
    }

    const command = button.dataset.command;
    if (!command) return;

    if (command === "createLink") {
      const url = window.prompt("URL");
      if (url && isSafeUrl(url)) {
        document.execCommand(command, false, url);
      }
    } else if (command === "formatBlock") {
      document.execCommand(command, false, button.dataset.value);
    } else {
      document.execCommand(command, false, null);
    }

    saveCurrentPage();
  }

  function enterPresentation() {
    saveCurrentPage();
    presenterPageIndex = 0;
    editorView.setAttribute("aria-hidden", "true");
    presenter.classList.add("active");
    presenter.removeAttribute("aria-hidden");
    document.body.style.overflow = "hidden";
    renderPresenterPage();
    if (pageWords.length) {
      startListening();
    }
  }

  function exitPresentation() {
    clearTimeout(advanceTimer);
    stopListening({ keepIntent: false });
    exitPresenterFullscreen();
    presenter.classList.remove("active");
    presenter.setAttribute("aria-hidden", "true");
    editorView.removeAttribute("aria-hidden");
    document.body.style.overflow = "";
    renderPageList();
    editor.focus();
  }

  function renderPresenterPage() {
    clearTimeout(advanceTimer);
    currentWordIndex = 0;
    processedResultIndexes = new Set();
    pageWords = [];

    const page = pages[presenterPageIndex];
    const html = sanitizeHtml(page.html || "");
    applyPresenterPageColors(page);

    if (html.replace(/<[^>]*>/g, "").trim()) {
      slideStage.innerHTML = html;
      wrapWords(slideStage);
    } else {
      slideStage.innerHTML = '<p class="empty-slide">Empty page</p>';
    }

    resolvePageRecognitionLanguage();
    updatePresenterStatus();
    updateCurrentWord();

    previousPageButton.disabled = presenterPageIndex === 0;
    nextPageButton.disabled = presenterPageIndex === pages.length - 1;

    if (!pageWords.length) {
      stopListening({ keepIntent: false });
      setStatus("No readable text on this page");
      scheduleAdvance();
    }
  }

  function wrapWords(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.match(WORD_PATTERN)) {
          return NodeFilter.FILTER_REJECT;
        }

        if (node.parentElement && node.parentElement.closest(".spoken-word")) {
          return NodeFilter.FILTER_REJECT;
        }

        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const textNodes = [];
    while (walker.nextNode()) {
      textNodes.push(walker.currentNode);
    }

    textNodes.forEach((textNode) => {
      const text = textNode.nodeValue;
      const isBoldText = isBoldNode(textNode);
      const fragment = document.createDocumentFragment();
      let lastIndex = 0;

      WORD_PATTERN.lastIndex = 0;
      for (const match of text.matchAll(WORD_PATTERN)) {
        const word = match[0];
        const index = match.index || 0;

        if (index > lastIndex) {
          fragment.append(document.createTextNode(text.slice(lastIndex, index)));
        }

        const span = document.createElement("span");
        span.className = "spoken-word";
        span.dataset.wordIndex = String(pageWords.length);
        span.textContent = word;
        pageWords.push(createPageWord(word, span, isBoldText));
        fragment.append(span);
        lastIndex = index + word.length;
      }

      if (lastIndex < text.length) {
        fragment.append(document.createTextNode(text.slice(lastIndex)));
      }

      textNode.replaceWith(fragment);
    });
  }

  function applyPresenterPageColors(page) {
    const backgroundColor = getSafeColor(page.backgroundColor, DEFAULT_PAGE_BACKGROUND_COLOR);
    const textColor = getSafeColor(page.textColor, DEFAULT_PAGE_TEXT_COLOR);

    presenter.style.backgroundColor = backgroundColor;
    slideStage.style.backgroundColor = backgroundColor;
    slideStage.style.color = textColor;
  }

  function createPageWord(word, element, isBoldText) {
    const normalized = normalizeWord(word);
    const isAcronym = isBoldText && isAllCapsAcronym(word);

    return {
      original: word,
      normalized,
      element,
      isAcronym,
      acronymLetters: isAcronym ? normalized.split("") : [],
    };
  }

  function isBoldNode(textNode) {
    return Boolean(textNode.parentElement && textNode.parentElement.closest("b,strong"));
  }

  function isAllCapsAcronym(word) {
    return /^[A-Z]{2,}$/.test(word);
  }

  function normalizeWord(word) {
    return word
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\p{L}\p{N}]/gu, "");
  }

  function resolvePageRecognitionLanguage(options = {}) {
    const resetFallback = options.resetFallback !== false;
    const selectedLanguage = languageSelect.value;

    if (resetFallback) {
      autoLanguageFallbackUsed = false;
      pendingLanguageFallback = false;
    }

    if (selectedLanguage !== "auto") {
      currentRecognitionLanguage = selectedLanguage;
      currentRecognitionLanguageLabel = LANGUAGE_LABELS[selectedLanguage] || selectedLanguage;
      currentRecognitionLanguageIsAuto = false;
      return;
    }

    currentRecognitionLanguageIsAuto = true;

    if (autoLanguageFallbackUsed) {
      return;
    }

    const detected = detectLanguageFromText(pageWords.map((word) => word.original).join(" "));
    currentRecognitionLanguage = detected.code;
    currentRecognitionLanguageLabel = detected.label;
  }

  function detectLanguageFromText(text) {
    const words = wordsFromRawText(text);

    if (!words.length) {
      return getBrowserPreferredLanguage();
    }

    const wordCounts = words.reduce((counts, word) => {
      counts.set(word, (counts.get(word) || 0) + 1);
      return counts;
    }, new Map());

    const scoredLanguages = AUTO_LANGUAGE_CANDIDATES.map((candidate) => {
      let score = 0;

      wordCounts.forEach((count, word) => {
        if (candidate.words.has(word)) {
          score += count;
        }

        if (candidate.strongWords.has(word)) {
          score += count * 2;
        }
      });

      if (candidate.pattern && candidate.pattern.test(text)) {
        score += 3;
      }

      return { ...candidate, score };
    }).sort((a, b) => b.score - a.score || b.priority - a.priority);

    const best = scoredLanguages[0];
    if (!best || best.score < 2) {
      return getBrowserPreferredLanguage();
    }

    return best;
  }

  function wordsFromRawText(text) {
    WORD_PATTERN.lastIndex = 0;
    return Array.from(text.matchAll(WORD_PATTERN), (match) => normalizeWord(match[0])).filter(Boolean);
  }

  function getBrowserPreferredLanguage() {
    const browserLanguages = [navigator.language, ...(navigator.languages || [])].filter(Boolean);

    for (const browserLanguage of browserLanguages) {
      const normalizedLanguage = browserLanguage.toLowerCase();
      const exactMatch = AUTO_LANGUAGE_CANDIDATES.find(
        (candidate) => candidate.code.toLowerCase() === normalizedLanguage,
      );

      if (exactMatch) {
        return exactMatch;
      }

      const primarySubtag = normalizedLanguage.split("-")[0];
      const primaryMatch = AUTO_LANGUAGE_CANDIDATES.find((candidate) =>
        candidate.code.toLowerCase().startsWith(`${primarySubtag}-`),
      );

      if (primaryMatch) {
        return primaryMatch;
      }
    }

    return AUTO_LANGUAGE_CANDIDATES.find((candidate) => candidate.code === "en-US");
  }

  function getLanguageModeLabel() {
    if (currentRecognitionLanguageIsAuto) {
      return `Auto: ${currentRecognitionLanguageLabel}`;
    }

    return currentRecognitionLanguageLabel;
  }

  function startListening() {
    if (!SpeechRecognition) {
      setStatus("Speech recognition is not supported in this browser");
      toggleListeningButton.disabled = true;
      return;
    }

    if (listening) return;

    clearTimeout(restartTimer);
    suppressRestart = false;
    resolvePageRecognitionLanguage({ resetFallback: false });
    speechRecognition = new SpeechRecognition();
    speechRecognition.lang = currentRecognitionLanguage;
    speechRecognition.continuous = true;
    speechRecognition.interimResults = true;
    speechRecognition.maxAlternatives = 1;
    processedResultIndexes = new Set();

    speechRecognition.addEventListener("start", () => {
      listening = true;
      toggleListeningButton.textContent = "Stop";
      setStatus(`Listening - ${getLanguageModeLabel()}`);
    });

    speechRecognition.addEventListener("result", handleSpeechResult);

    speechRecognition.addEventListener("error", (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        suppressRestart = true;
        setStatus("Microphone permission is blocked");
      } else if (
        currentRecognitionLanguageIsAuto &&
        !autoLanguageFallbackUsed &&
        currentRecognitionLanguage !== "en-US" &&
        (event.error === "language-not-supported" || event.error === "language-unavailable")
      ) {
        pendingLanguageFallback = true;
        suppressRestart = true;
        setStatus(`${currentRecognitionLanguageLabel} unavailable; trying English (US)`);
      } else if (event.error === "no-speech") {
        setStatus(`Listening - ${getLanguageModeLabel()}`);
      } else {
        setStatus(`Speech error: ${event.error}`);
      }
    });

    speechRecognition.addEventListener("end", () => {
      const shouldRestart = listening && !suppressRestart;
      const shouldFallback = pendingLanguageFallback;
      listening = false;
      toggleListeningButton.textContent = "Listen";

      if (shouldFallback) {
        pendingLanguageFallback = false;
        autoLanguageFallbackUsed = true;
        currentRecognitionLanguage = "en-US";
        currentRecognitionLanguageLabel = LANGUAGE_LABELS["en-US"];
        restartTimer = window.setTimeout(startListening, 350);
        return;
      }

      if (shouldRestart) {
        restartTimer = window.setTimeout(startListening, 350);
      }
    });

    try {
      speechRecognition.start();
    } catch (error) {
      setStatus("Listening could not start");
    }
  }

  function stopListening(options = {}) {
    const keepIntent = Boolean(options.keepIntent);
    clearTimeout(restartTimer);
    suppressRestart = !keepIntent;

    if (speechRecognition) {
      try {
        speechRecognition.stop();
      } catch {
        speechRecognition.abort();
      }
    }

    listening = false;
    pendingLanguageFallback = false;
    toggleListeningButton.textContent = "Listen";
    clearPreview();
  }

  function toggleListening() {
    if (listening) {
      stopListening({ keepIntent: false });
      setStatus("Paused");
    } else {
      startListening();
    }
  }

  async function toggleFullscreen() {
    if (!canUseFullscreen()) {
      setStatus("Fullscreen is not supported in this browser");
      return;
    }

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await presenter.requestFullscreen();
      }
    } catch {
      setStatus("Fullscreen could not start");
    }

    updateFullscreenButton();
  }

  function canUseFullscreen() {
    return Boolean(presenter.requestFullscreen && document.exitFullscreen);
  }

  function exitPresenterFullscreen() {
    if (document.fullscreenElement === presenter && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function updateFullscreenButton() {
    const isFullscreen = document.fullscreenElement === presenter;
    fullscreenButton.disabled = !canUseFullscreen();
    fullscreenButton.classList.toggle("fullscreen-active", isFullscreen);
    fullscreenButton.title = isFullscreen ? "Restore display" : "Maximize display";
    fullscreenButton.setAttribute("aria-label", isFullscreen ? "Restore display" : "Maximize display");
  }

  function handleSpeechResult(event) {
    let interimTranscript = "";

    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const result = event.results[index];
      const transcript = result[0].transcript || "";

      if (result.isFinal) {
        if (!processedResultIndexes.has(index)) {
          processedResultIndexes.add(index);
          acceptTranscript(transcript);
        }
      } else {
        interimTranscript += ` ${transcript}`;
      }
    }

    previewTranscript(interimTranscript);
  }

  function wordsFromTranscript(transcript) {
    WORD_PATTERN.lastIndex = 0;
    return Array.from(transcript.matchAll(WORD_PATTERN), (match) => normalizeWord(match[0])).filter(Boolean);
  }

  function acceptTranscript(transcript) {
    if (!pageWords.length || currentWordIndex >= pageWords.length) return;

    const spokenWords = wordsFromTranscript(transcript);
    let spokenIndex = 0;

    while (spokenIndex < spokenWords.length && currentWordIndex < pageWords.length) {
      const expected = pageWords[currentWordIndex];
      const consumedWords = countExpectedMatch(expected, spokenWords, spokenIndex);

      if (consumedWords > 0) {
        markWordRead(expected);
        currentWordIndex += 1;
        spokenIndex += consumedWords;
        updateCurrentWord();
      } else {
        const skipMatch = findSkippedTextMatch(spokenWords, spokenIndex);

        if (skipMatch) {
          markWordsSkipped(currentWordIndex, skipMatch.wordIndex);
          markWordRead(pageWords[skipMatch.wordIndex]);
          currentWordIndex = skipMatch.wordIndex + 1;
          spokenIndex += skipMatch.consumedWords;
          updateCurrentWord();
        } else {
          spokenIndex += 1;
        }
      }
    }

    updatePresenterStatus();

    if (currentWordIndex >= pageWords.length) {
      completePage();
    }
  }

  function previewTranscript(transcript) {
    clearPreview();
    if (!transcript.trim()) return;

    let previewIndex = currentWordIndex;
    const spokenWords = wordsFromTranscript(transcript);
    let spokenIndex = 0;

    while (spokenIndex < spokenWords.length && previewIndex < pageWords.length) {
      const expected = pageWords[previewIndex];
      const consumedWords = countExpectedMatch(expected, spokenWords, spokenIndex);

      if (consumedWords > 0) {
        expected.element.classList.add("preview");
        previewIndex += 1;
        spokenIndex += consumedWords;
      } else {
        spokenIndex += 1;
      }
    }
  }

  function findSkippedTextMatch(spokenWords, spokenIndex) {
    if (!allowSkipToggle.checked) return null;

    for (let wordIndex = currentWordIndex + 1; wordIndex < pageWords.length; wordIndex += 1) {
      const consumedWords = countExpectedMatch(pageWords[wordIndex], spokenWords, spokenIndex);

      if (consumedWords > 0) {
        return { wordIndex, consumedWords };
      }
    }

    return null;
  }

  function markWordRead(word) {
    word.element.classList.add("read");
    word.element.classList.remove("current", "preview", "skipped");
  }

  function markWordsSkipped(startIndex, endIndex) {
    for (let index = startIndex; index < endIndex; index += 1) {
      const word = pageWords[index];
      word.element.classList.add("skipped");
      word.element.classList.remove("current", "preview", "read");
    }
  }

  function countExpectedMatch(expected, spokenWords, startIndex) {
    const spokenWord = spokenWords[startIndex];
    if (!spokenWord) return 0;

    if (spokenWord === expected.normalized) {
      return 1;
    }

    if (!expected.isAcronym) {
      return 0;
    }

    return countAcronymLetterMatch(expected, spokenWords, startIndex);
  }

  function countAcronymLetterMatch(expected, spokenWords, startIndex) {
    if (startIndex + expected.acronymLetters.length > spokenWords.length) {
      return 0;
    }

    const matchedAllLetters = expected.acronymLetters.every((letter, offset) =>
      spokenTokenMatchesLetter(spokenWords[startIndex + offset], letter),
    );

    return matchedAllLetters ? expected.acronymLetters.length : 0;
  }

  function spokenTokenMatchesLetter(spokenWord, letter) {
    const aliases = LETTER_SPOKEN_ALIASES[letter];
    return aliases ? aliases.has(spokenWord) : spokenWord === letter;
  }

  function clearPreview() {
    pageWords.forEach((word) => word.element.classList.remove("preview"));
  }

  function updateCurrentWord() {
    pageWords.forEach((word) => word.element.classList.remove("current"));

    if (currentWordIndex < pageWords.length) {
      const current = pageWords[currentWordIndex].element;
      current.classList.add("current");
      current.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
    }
  }

  function completePage() {
    clearPreview();
    updatePresenterStatus();
    setStatus("Page complete");
    stopListening({ keepIntent: false });
    scheduleAdvance();
  }

  function scheduleAdvance() {
    clearTimeout(advanceTimer);

    if (presenterPageIndex >= pages.length - 1) {
      setStatus("Presentation complete");
      stopListening({ keepIntent: false });
      return;
    }

    advanceTimer = window.setTimeout(() => {
      presenterPageIndex += 1;
      renderPresenterPage();
      if (!listening && pageWords.length) {
        startListening();
      }
    }, 900);
  }

  function goToPresenterPage(index) {
    if (index < 0 || index >= pages.length) return;
    const shouldResumeListening = listening;

    clearTimeout(advanceTimer);
    if (listening) {
      stopListening({ keepIntent: false });
    }

    presenterPageIndex = index;
    renderPresenterPage();
    if (shouldResumeListening && pageWords.length) {
      startListening();
    }
  }

  function resetCurrentPresenterPage() {
    const wasComplete = pageWords.length > 0 && currentWordIndex >= pageWords.length;
    const shouldResumeListening = listening || wasComplete;

    clearTimeout(advanceTimer);
    if (listening) {
      stopListening({ keepIntent: false });
    }

    renderPresenterPage();

    if (shouldResumeListening && pageWords.length) {
      startListening();
    }
  }

  function updatePresenterStatus() {
    const total = pageWords.length;
    const completed = Math.min(currentWordIndex, total);
    const skipped = countSkippedWords();
    pageCounter.textContent = `Page ${presenterPageIndex + 1} of ${pages.length}`;

    if (total) {
      const percent = Math.round((completed / total) * 100);
      const skippedText = skipped ? ` - ${skipped} skipped` : "";
      setStatus(`${completed}/${total} words complete (${percent}%)${skippedText} - ${getLanguageModeLabel()}`);
    }
  }

  function countSkippedWords() {
    return pageWords.filter((word) => word.element.classList.contains("skipped")).length;
  }

  function setStatus(message) {
    speechStatus.textContent = message;
  }

  addPageButton.addEventListener("click", addPage);
  presentButton.addEventListener("click", enterPresentation);
  toolbar.addEventListener("click", handleToolbarClick);
  editor.addEventListener("input", saveCurrentPage);
  pageBackgroundColorInput.addEventListener("input", updateCurrentPageColors);
  pageTextColorInput.addEventListener("input", updateCurrentPageColors);
  allowSkipToggle.addEventListener("change", clearPreview);

  exitPresenterButton.addEventListener("click", exitPresentation);
  previousPageButton.addEventListener("click", () => goToPresenterPage(presenterPageIndex - 1));
  nextPageButton.addEventListener("click", () => goToPresenterPage(presenterPageIndex + 1));
  resetPageButton.addEventListener("click", resetCurrentPresenterPage);
  fullscreenButton.addEventListener("click", toggleFullscreen);
  toggleListeningButton.addEventListener("click", toggleListening);
  languageSelect.addEventListener("change", () => {
    resolvePageRecognitionLanguage();
    updatePresenterStatus();

    if (listening) {
      stopListening({ keepIntent: false });
      startListening();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!presenter.classList.contains("active")) return;

    if (event.key === "Escape") {
      exitPresentation();
    } else if (event.key.toLowerCase() === "f") {
      toggleFullscreen();
    } else if (event.key.toLowerCase() === "r") {
      resetCurrentPresenterPage();
    } else if (event.key === "ArrowRight") {
      goToPresenterPage(presenterPageIndex + 1);
    } else if (event.key === "ArrowLeft") {
      goToPresenterPage(presenterPageIndex - 1);
    }
  });

  document.addEventListener("fullscreenchange", updateFullscreenButton);

  updateFullscreenButton();
  loadActivePageIntoEditor();
  renderPageList();
})();
