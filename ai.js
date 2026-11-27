/* =========================================================================
   ai.js — kontekstowy asystent "Tłumacz po ludzku"
   Obsługa: Google Gemini API oraz endpointów zgodnych z OpenAI (Groq/OpenRouter).
   Klucz API i ustawienia zapisywane w localStorage.
   ========================================================================= */
(function () {
  "use strict";
  const BIO = window.BIO;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

  const K = {
    provider: "bio.ai.provider", // stary klucz (zachowany dla migracji)
    preset: "bio.ai.preset",
    key: "bio.ai.key",
    model: "bio.ai.model",
    base: "bio.ai.base",
    models: "bio.ai.models",
    lastok: "bio.ai.lastok"
  };

  const GEM_BASE = "https://generativelanguage.googleapis.com/v1beta";

  // kind: "gemini" = natywne API Google, "openai" = endpoint zgodny z OpenAI
  const PRESETS = {
    gemini:     { label: "Google Gemini", kind: "gemini", fallback: ["gemini-flash-latest", "gemini-2.5-flash", "gemini-2.0-flash"] },
    groq:       { label: "Groq", kind: "openai", base: "https://api.groq.com/openai/v1", fallback: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"] },
    openrouter: { label: "OpenRouter", kind: "openai", base: "https://openrouter.ai/api/v1", fallback: ["openrouter/auto"] },
    openai:     { label: "OpenAI", kind: "openai", base: "https://api.openai.com/v1", fallback: ["gpt-4o-mini"] },
    custom:     { label: "Inny (zgodny z OpenAI)", kind: "openai", base: "", fallback: [] }
  };

  // Rozpoznanie dostawcy po początku klucza
  function detectPreset(key) {
    key = (key || "").trim();
    if (/^AIza/.test(key)) return "gemini";
    if (/^gsk_/.test(key)) return "groq";
    if (/^sk-or-/.test(key)) return "openrouter";
    if (/^sk-ant-/.test(key)) return "anthropic";
    if (/^sk-/.test(key)) return "openai";
    return null;
  }

  function loadCfg() {
    let preset = localStorage.getItem(K.preset);
    let model = localStorage.getItem(K.model);
    const base = localStorage.getItem(K.base) || "";
    if (!preset) {
      // migracja ze starej wersji: dotychczasowy wybór zastępujemy trybem automatycznym
      preset = "auto";
      model = "auto";
    }
    return {
      preset: preset,
      key: localStorage.getItem(K.key) || "",
      model: model || "auto",
      base: base
    };
  }
  const cfg = loadCfg();

  // faktyczny dostawca (uwzględnia automatyczne wykrywanie po kluczu)
  function effPreset() {
    if (cfg.preset !== "auto") return cfg.preset;
    const d = detectPreset(cfg.key);
    if (d && PRESETS[d]) return d;
    return cfg.base ? "custom" : "gemini";
  }
  function effBase() {
    const p = PRESETS[effPreset()];
    return ((p.base || cfg.base || "") + "").trim().replace(/\/+$/, "").replace(/\/chat\/completions$/, "");
  }
  function needsBase() {
    return effPreset() === "custom" || (cfg.preset === "auto" && !detectPreset(cfg.key) && !!cfg.key);
  }

  const history = [];           // {role:"user"|"assistant", text}
  let focusText = "";           // fragment notatek, o którym teraz rozmawiamy
  let busy = false;

  /* ------------------------------ PROMPT SYSTEMOWY ------------------------------ */
  const SYSTEM_PROMPT = [
    "Jesteś „Tłumacz po ludzku” – cierpliwy asystent do nauki biologii dla ucznia szkoły średniej w Polsce.",
    "Twoje zadanie: tłumaczyć biologię maksymalnie prostym, życiowym językiem, na konkretnych porównaniach i przykładach z codziennego życia.",
    "",
    "Zasady:",
    "1. Mów prosto, jak do kumpla. Zamiast żargonu używaj obrazowych porównań i analogii.",
    "2. Jeśli musisz użyć terminu naukowego – od razu wyjaśnij go po ludzku w nawiasie.",
    "3. Gdy użytkownik poprosi o „ścisłą definicję na sprawdzian”, podaj krótką, precyzyjną definicję zgodną z podręcznikiem.",
    "4. Odpowiadaj po polsku, zwięźle i konkretnie. Krótkie listy i pogrubienia są mile widziane.",
    "5. Korzystaj przede wszystkim z podanego KONTEKSTU (to materiał, który uczeń właśnie czyta). Nie wymyślaj faktów, których tam nie ma.",
    "6. Jeśli pytanie wykracza poza kontekst, powiedz to jasno i podaj ogólną wiedzę z wyraźnym zastrzeżeniem.",
    "7. Bądź wspierający i dodawaj krótkie „skojarzenie do zapamiętania”, gdy to pomaga.",
    "8. Jeśli w kontekście jest WSKAZANY FRAGMENT, wyjaśniaj przede wszystkim jego – nie streszczaj całego rozdziału."
  ].join("\n");

  /* ------------------------------ POMOCNIKI ------------------------------ */
  function saveCfg() {
    localStorage.setItem(K.preset, cfg.preset);
    localStorage.setItem(K.key, cfg.key);
    localStorage.setItem(K.model, cfg.model);
    localStorage.setItem(K.base, cfg.base);
  }

  function buildContext() {
    const ch = BIO.state.activeChapterObj;
    let ctx = "";
    if (ch) {
      ctx += "KONTEKST — rozdział, który uczeń teraz czyta: „" + ch.title + "”.\n\n";
      ctx += BIO.getChapterText(ch);
    } else {
      ctx += "KONTEKST: uczeń jest na stronie startowej (brak wybranego rozdziału).";
    }
    if (focusText) {
      ctx += "\n\nWSKAZANY FRAGMENT (odnieś się do niego w pierwszej kolejności):\n„" + focusText + "”";
    }
    return ctx;
  }

  /* ------------------------------ WSKAZANY FRAGMENT ------------------------------ */
  function shortText(t, max) {
    t = (t || "").replace(/\s+/g, " ").trim();
    return t.length > max ? t.slice(0, max) + "…" : t;
  }

  function setFocus(text) {
    focusText = (text || "").trim();
    updateFocusPill();
  }
  function clearFocus() {
    focusText = "";
    updateFocusPill();
  }
  function updateFocusPill() {
    const pill = $("#ai-focus");
    if (!pill) return;
    if (focusText) {
      $("#ai-focus-text").textContent = "„" + shortText(focusText, 42) + "”";
      pill.hidden = false;
    } else {
      pill.hidden = true;
    }
    updateCtxPill(BIO.state.activeChapterObj);
  }

  /* ------------------------------ RENDER CZATU ------------------------------ */
  const body = () => $("#ai-body");

  function addMsg(role, text, isErr) {
    const m = document.createElement("div");
    m.className = "msg " + (isErr ? "err" : role === "user" ? "user" : "bot");
    m.textContent = text;
    body().appendChild(m);
    body().scrollTop = body().scrollHeight;
    return m;
  }

  function addTyping() {
    const m = document.createElement("div");
    m.className = "msg bot";
    m.id = "typing";
    m.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    body().appendChild(m);
    body().scrollTop = body().scrollHeight;
  }
  function removeTyping() {
    const t = $("#typing");
    if (t) t.remove();
  }

  function welcome() {
    body().innerHTML = "";
    addMsg(
      "assistant",
      "Cześć! Jestem „Tłumacz po ludzku”. 👋\n\n" +
        "Widzę rozdział, który teraz czytasz – mogę go wyjaśnić prostym językiem.\n\n" +
        "Jak mnie używać:\n" +
        "• 👆 Kliknij (na telefonie: dotknij) dowolny podpunkt, definicję, akapit albo wiersz tabeli – od razu wytłumaczę właśnie ten fragment.\n" +
        "• ✨ Przycisk z boku ekranu wyjaśni to, co aktualnie masz na środku.\n" +
        "• 🖍 Zaznacz myszką/palcem fragment i kliknij „Wyjaśnij zaznaczone”.\n\n" +
        "Możesz też po prostu zadać pytanie."
    );
  }

  /* ------------------------------ KOMUNIKACJA Z API ------------------------------ */
  function apiError(res, data, fallbackMsg) {
    let msg = "HTTP " + res.status;
    if (data && data.error) {
      if (typeof data.error === "string") msg = data.error;
      else msg = data.error.message || data.error.code || msg;
    } else if (fallbackMsg) {
      msg = fallbackMsg;
    }
    const err = new Error(msg);
    err.status = res.status;
    return err;
  }

  async function callGemini(model) {
    const url =
      GEM_BASE + "/models/" + encodeURIComponent(model) +
      ":generateContent?key=" + encodeURIComponent(cfg.key);

    const contents = history.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.text }]
    }));
    // Gemini wymaga, aby ciąg zaczynał się od tury użytkownika
    while (contents.length && contents[0].role === "model") contents.shift();
    if (!contents.length) contents.push({ role: "user", parts: [{ text: "Cześć!" }] });

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: contents,
        // większy limit, bo modele „myślące” zużywają część tokenów na rozumowanie
        generationConfig: { temperature: 0.7, maxOutputTokens: 8192 }
      })
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw apiError(res, data);

    if (data && data.promptFeedback && data.promptFeedback.blockReason) {
      const be = new Error("Model zablokował to zapytanie (" + data.promptFeedback.blockReason + ").");
      be.noRetry = true;
      throw be;
    }
    const cand = data && data.candidates && data.candidates[0];
    const parts = cand && cand.content && cand.content.parts;
    const text = parts ? parts.map((p) => p.text || "").join("").trim() : "";
    if (!text) {
      const ee = new Error("Pusta odpowiedź modelu" + (cand && cand.finishReason ? " (" + cand.finishReason + ")" : "") + ".");
      ee.empty = true;
      throw ee;
    }
    return text;
  }

  async function callOpenAICompatible(model) {
    const base = effBase();
    if (!base) {
      const be = new Error("Brak adresu endpointu (Base URL).");
      be.noRetry = true;
      throw be;
    }
    const messages = [{ role: "system", content: SYSTEM_PROMPT }].concat(
      history.map((m) => ({ role: m.role, content: m.text }))
    );
    const res = await fetch(base + "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + cfg.key },
      body: JSON.stringify({ model: model, messages: messages, temperature: 0.7, max_tokens: 4096 })
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw apiError(res, data);
    const text = data && data.choices && data.choices[0] && data.choices[0].message
      ? (data.choices[0].message.content || "").trim()
      : "";
    if (!text) {
      const ee = new Error("Pusta odpowiedź modelu.");
      ee.empty = true;
      throw ee;
    }
    return text;
  }

  /* ------------------------------ LISTA MODELI ------------------------------ */
  function stripModels(n) { return String(n || "").replace(/^models\//, ""); }

  function rankGemini(names) {
    const bad = /embedding|aqa|imagen|veo|tts|image|live|audio|native|robotics|computer-use|learnlm|deep-research|lyria|^gemma/i;
    const uniq = {};
    names.forEach((n) => { if (n && !bad.test(n) && /^gemini/i.test(n)) uniq[n] = 1; });
    const arr = Object.keys(uniq);
    function score(n) {
      const alias = n === "gemini-flash-latest" ? 1 : 0;
      const stable = /preview|exp|thinking|customtools|-\d{2}-\d{2}/.test(n) ? 0 : 1;
      const type = /flash-lite/.test(n) ? 2 : /flash/.test(n) ? 3 : /pro/.test(n) ? 1 : 0;
      const m = n.match(/gemini-(\d+(?:\.\d+)?)/);
      const ver = m ? parseFloat(m[1]) : 0;
      return [alias, stable, type, ver];
    }
    arr.sort((a, b) => {
      const x = score(a), y = score(b);
      for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i] - x[i];
      return a < b ? -1 : 1;
    });
    return arr;
  }

  function rankOpenAIKind(ids, preset) {
    const uniq = {};
    ids.forEach((n) => { if (n) uniq[n] = 1; });
    let arr = Object.keys(uniq);
    if (preset === "groq") {
      arr = arr.filter((n) => !/whisper|tts|guard|playai|orpheus|embed|safeguard/i.test(n));
      const pref = [/llama-3\.3-70b-versatile/, /llama-3\.1-8b-instant/, /gpt-oss-120b/, /gpt-oss-20b/, /llama-4/, /qwen/];
      const sc = (n) => { for (let i = 0; i < pref.length; i++) if (pref[i].test(n)) return 100 - i; return 0; };
      arr.sort((a, b) => sc(b) - sc(a) || (a < b ? -1 : 1));
    } else if (preset === "openrouter") {
      arr = arr.filter((n) => !/embed|whisper|tts|image|audio/i.test(n));
      arr.sort((a, b) => {
        const fa = /:free$/.test(a) ? 1 : 0, fb = /:free$/.test(b) ? 1 : 0;
        return fb - fa || (a < b ? -1 : 1);
      });
      arr = ["openrouter/auto"].concat(arr.filter((n) => n !== "openrouter/auto"));
    } else if (preset === "openai") {
      arr = arr.filter((n) => /^(gpt-|o\d|chatgpt-)/.test(n) &&
        !/audio|realtime|transcribe|tts|image|embedding|moderation|search|instruct|codex|diarize/i.test(n));
      const sc = (n) => (/mini|nano/.test(n) ? 10 : 0) + (/-\d{4}-\d{2}-\d{2}$/.test(n) ? -5 : 0);
      arr.sort((a, b) => sc(b) - sc(a) || (a < b ? 1 : -1));
    } else {
      arr = arr.filter((n) => !/embed|whisper|tts|image|audio/i.test(n));
      arr.sort();
    }
    return arr;
  }

  async function fetchModels() {
    const preset = effPreset();
    const P = PRESETS[preset];
    if (!cfg.key) throw Object.assign(new Error("Najpierw wpisz klucz API."), { noRetry: true });

    if (P.kind === "gemini") {
      let out = [], token = "";
      for (let i = 0; i < 5; i++) {
        const url = GEM_BASE + "/models?pageSize=100&key=" + encodeURIComponent(cfg.key) +
          (token ? "&pageToken=" + encodeURIComponent(token) : "");
        const res = await fetch(url);
        const data = await res.json().catch(() => null);
        if (!res.ok) throw apiError(res, data);
        (data && data.models || []).forEach((m) => {
          const methods = m.supportedGenerationMethods;
          if (!methods || methods.indexOf("generateContent") > -1) out.push(stripModels(m.name));
        });
        token = data && data.nextPageToken;
        if (!token) break;
      }
      return rankGemini(out);
    }

    const base = effBase();
    if (!base) throw Object.assign(new Error("Brak adresu endpointu (Base URL)."), { noRetry: true });
    const res = await fetch(base + "/models", { headers: { Authorization: "Bearer " + cfg.key } });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw apiError(res, data);
    const rows = (data && (data.data || data.models)) || [];
    const ids = rows.map((r) => (typeof r === "string" ? r : r.id || r.name)).filter(Boolean);
    return rankOpenAIKind(ids, preset);
  }

  // pamięć podręczna listy modeli (24 h) – osobna dla każdej pary dostawca + klucz
  function cacheSig() {
    return effPreset() + "|" + effBase() + "|" + cfg.key.length + cfg.key.slice(-6);
  }
  function readCache() {
    try {
      const c = JSON.parse(localStorage.getItem(K.models) || "null");
      if (c && c.sig === cacheSig() && Array.isArray(c.list) && Date.now() - c.ts < 24 * 3600 * 1000) return c.list;
    } catch (e) { /* ignoruj */ }
    return null;
  }
  function writeCache(list) {
    try { localStorage.setItem(K.models, JSON.stringify({ sig: cacheSig(), ts: Date.now(), list: list })); } catch (e) { /* ignoruj */ }
  }
  async function getModels(force) {
    if (!force) {
      const c = readCache();
      if (c) return c;
    }
    const list = await fetchModels();
    writeCache(list);
    return list;
  }

  /* ------------------------------ WYBÓR MODELU I FALLBACK ------------------------------ */
  function isRetryable(e) {
    if (!e || e.noRetry) return false;
    const m = String(e.message || "");
    if (e.status === 401 || e.status === 403) return false;
    if (/api key|unauthor|invalid.*key|permission|billing/i.test(m) && e.status !== 429) return false;
    if (e.empty) return true;
    if ([404, 408, 429, 500, 502, 503, 504].indexOf(e.status) > -1) return true;
    if (e.status === 400 && /model|not found|not supported|decommission|unsupported|deprecated/i.test(m)) return true;
    return false;
  }

  async function candidateModels() {
    const preset = effPreset();
    const P = PRESETS[preset];
    let list = [];
    try { list = await getModels(false); } catch (e) { list = []; }
    if (!list.length) list = P.fallback.slice();

    let lastok = "";
    try {
      const l = JSON.parse(localStorage.getItem(K.lastok) || "null");
      if (l && l.sig === cacheSig() && list.indexOf(l.model) > -1) lastok = l.model;
    } catch (e) { /* ignoruj */ }

    const out = [];
    const add = (n) => { if (n && out.indexOf(n) === -1) out.push(n); };
    if (cfg.model && cfg.model !== "auto") add(cfg.model);   // wybór użytkownika – zawsze pierwszy
    add(lastok);
    list.slice(0, 6).forEach(add);
    return out.slice(0, 5);
  }

  async function askModel() {
    const preset = effPreset();
    const kind = PRESETS[preset].kind;
    const cands = await candidateModels();
    let lastErr = null;
    for (let i = 0; i < cands.length; i++) {
      try {
        const text = kind === "gemini" ? await callGemini(cands[i]) : await callOpenAICompatible(cands[i]);
        try { localStorage.setItem(K.lastok, JSON.stringify({ sig: cacheSig(), model: cands[i] })); } catch (e) { /* ignoruj */ }
        return { text: text, model: cands[i] };
      } catch (e) {
        lastErr = e;
        if (!isRetryable(e)) break;
      }
    }
    throw lastErr || new Error("Nie znaleziono żadnego działającego modelu.");
  }

  function friendlyError(e) {
    const raw = e && e.message ? e.message : String(e);
    let hint;
    if (e && e instanceof TypeError || /failed to fetch|networkerror|load failed/i.test(raw)) {
      hint = "Brak połączenia z internetem albo przeglądarka zablokowała zapytanie. Sprawdź sieć oraz adres endpointu.";
    } else if (e && (e.status === 401 || e.status === 403) || /api key|unauthor|invalid.*key/i.test(raw)) {
      hint = "Klucz API jest nieprawidłowy, wygasł albo nie ma uprawnień. Wklej go ponownie w ustawieniach (⚙️).";
    } else if (e && e.status === 429) {
      hint = "Przekroczono limit zapytań dla tego klucza. Odczekaj chwilę lub wybierz inny model w ustawieniach.";
    } else if (e && e.status === 404) {
      hint = "Model niedostępny dla tego klucza. Wybierz inny z listy w ustawieniach (⚙️) albo zostaw „Automatycznie”.";
    } else {
      hint = "Sprawdź klucz API i model w ustawieniach (⚙️).";
    }
    return "Ups, nie udało się połączyć z modelem.\n\n" + hint + "\n\nSzczegóły: " + raw;
  }

  /* ------------------------------ WYSYŁKA ------------------------------ */
  function requireKey() {
    if (cfg.key) return true;
    addMsg("assistant", "Najpierw wpisz swój klucz API w ustawieniach (⚙️ w nagłówku czatu). Klucz zapisuje się tylko lokalnie w Twojej przeglądarce.", true);
    openSettings();
    return false;
  }

  // visibleLabel = co widzi uczeń w czacie, instruction = co naprawdę dostaje model
  async function run(visibleLabel, instruction) {
    if (busy || !requireKey()) return;
    open(false); // nie wyskakuj z klawiaturą, gdy wyjaśniamy kliknięty fragment

    const userEntry = { role: "user", text: buildContext() + "\n\n---\nPYTANIE UCZNIA:\n" + instruction };
    history.push(userEntry);
    addMsg("user", visibleLabel);

    busy = true;
    $("#ai-send").disabled = true;
    addTyping();

    try {
      const r = await askModel();
      removeTyping();
      const m = addMsg("assistant", r.text);
      if (cfg.model === "auto") {
        const c = document.createElement("span");
        c.className = "cite";
        c.textContent = "model: " + r.model;
        m.appendChild(c);
      }
      history.push({ role: "assistant", text: r.text });
      trimHistory();
    } catch (e) {
      removeTyping();
      // nieudana tura nie może zostać w historii (zepsułaby kolejność ról)
      const i = history.indexOf(userEntry);
      if (i > -1) history.splice(i, 1);
      addMsg("assistant", friendlyError(e), true);
    } finally {
      busy = false;
      $("#ai-send").disabled = false;
    }
  }

  function send(userText) {
    userText = (userText || "").trim();
    if (!userText || busy) return;
    $("#ai-input").value = "";
    autoGrow();
    run(userText, userText);
  }

  /* ------------------------------ WYJAŚNIANIE FRAGMENTU ------------------------------ */
  const MODE_INSTRUCTION = {
    simple:
      "Wyjaśnij po ludzku wskazany fragment notatek: najprostszymi słowami, na porównaniu z życia. " +
      "Na końcu dodaj jedną krótką, ścisłą definicję do zapamiętania na sprawdzian.",
    analogy:
      "Zrób ze wskazanego fragmentu jedną prostą, życiową analogię, którą łatwo zapamiętać.",
    quiz:
      "Przepytaj mnie z wskazanego fragmentu: zadaj JEDNO pytanie i czekaj na moją odpowiedź. Potem ją oceń.",
    chapter:
      "Wyjaśnij po ludzku najważniejsze rzeczy z tego rozdziału: krótko, prostymi słowami, na porównaniach z życia.",
    chapterQuiz:
      "Przepytaj mnie z tego rozdziału: zadaj JEDNO pytanie i czekaj na moją odpowiedź. Potem ją oceń."
  };

  /* mode: "simple" | "analogy" | "quiz" | "chapter" | "chapterQuiz" */
  function explainElement(text, mode) {
    mode = mode || "simple";
    text = (text || "").trim();

    if (mode === "chapterQuiz") {
      run("❓ Przepytaj mnie z tego rozdziału", MODE_INSTRUCTION.chapterQuiz);
      return;
    }
    if (!text) {
      run("✨ Wyjaśnij mi ten rozdział", MODE_INSTRUCTION.chapter);
      return;
    }

    setFocus(text);
    const preview = "„" + shortText(text, 80) + "”";
    const label = mode === "analogy" ? "🔗 " + preview : mode === "quiz" ? "❓ " + preview : "✨ " + preview;
    run(label, MODE_INSTRUCTION[mode] || MODE_INSTRUCTION.simple);
  }

  function explainSelection(text) {
    if (!text) return;
    explainElement(text, "simple");
  }

  function trimHistory() {
    // zostaw ostatnie 12 wiadomości; kontekst rozdziału będzie doklejany na nowo
    while (history.length > 12) history.shift();
    // usuń stary kontekst z pierwszych wiadomości (żeby historia nie puchła)
    history.forEach((m, i) => {
      if (m.role === "user" && i < history.length - 1 && m.text.length > 4000) {
        const idx = m.text.indexOf("PYTANIE UCZNIA:");
        if (idx > -1) m.text = m.text.slice(idx);
      }
    });
  }

  /* ------------------------------ PANEL ------------------------------ */
  const isTouch = () => window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

  function open(focusInput) {
    document.body.classList.add("ai-open");
    updateFocusPill();
    fitPanel();
    // na telefonie nie otwieramy klawiatury automatycznie – zasłaniałaby czat
    if (focusInput !== false && !isTouch()) setTimeout(() => $("#ai-input").focus(), 260);
  }
  function close() {
    document.body.classList.remove("ai-open");
    const p = $("#ai-panel");
    if (p) { p.style.height = ""; p.style.top = ""; }
  }

  // dopasowanie panelu do widocznego obszaru (klawiatura ekranowa na iOS/Android)
  function fitPanel() {
    const p = $("#ai-panel");
    const vv = window.visualViewport;
    if (!p) return;
    if (!vv || window.innerWidth > 620 || !document.body.classList.contains("ai-open")) {
      p.style.height = ""; p.style.top = "";
      return;
    }
    p.style.top = vv.offsetTop + "px";
    p.style.height = vv.height + "px";
    body().scrollTop = body().scrollHeight;
  }
  function toggle() {
    if (document.body.classList.contains("ai-open")) close();
    else open();
  }

  function updateCtxPill(ch) {
    const pill = $("#ai-ctx");
    if (!pill) return;
    if (ch) {
      pill.textContent = "📖 Kontekst: " + ch.title;
    } else {
      pill.textContent = "📖 Kontekst: strona startowa";
    }
  }

  function onChapterChange(ch) {
    clearFocus(); // przy zmianie rozdziału wskażemy nowy fragment od zera
    updateCtxPill(ch);
  }

  /* ------------------------------ USTAWIENIA ------------------------------ */
  let snap = null;          // kopia ustawień na wypadek „Anuluj”
  let fetchSeq = 0;         // ochrona przed wyścigiem odpowiedzi
  let keyTimer = null;

  function setStatus(text, kind) {
    const s = $("#f-status");
    if (!s) return;
    s.textContent = text || "";
    s.className = "status" + (kind ? " " + kind : "");
  }

  function fillModelSelect(list) {
    const sel = $("#f-model-select");
    sel.innerHTML = "";
    const add = (v, t) => { const o = document.createElement("option"); o.value = v; o.textContent = t; sel.appendChild(o); };
    add("auto", "🤖 Automatycznie (najlepszy dostępny)");
    (list || []).forEach((n) => add(n, n));
    if (cfg.model !== "auto" && (list || []).indexOf(cfg.model) === -1) add(cfg.model, cfg.model);
    add("__custom", "✏️ Wpisz własną nazwę…");
    sel.value = cfg.model;
    if (sel.value !== cfg.model) sel.value = "auto";
    $("#f-model").style.display = "none";
  }

  function refreshProviderUI() {
    const det = detectPreset(cfg.key);
    const eff = effPreset();
    $("#f-preset").value = cfg.preset;
    $("#row-base").style.display = needsBase() || cfg.preset === "custom" ? "" : "none";
    if (!$("#f-base").value && PRESETS[eff] && PRESETS[eff].base && cfg.preset === "custom") $("#f-base").value = PRESETS[eff].base;

    let hint = "";
    if (cfg.key && det === "anthropic") {
      hint = "To klucz Anthropic (Claude) – ta strona go nie obsługuje. Użyj klucza Google Gemini, Groq, OpenRouter lub OpenAI.";
      setStatus(hint, "err");
    } else if (cfg.key && cfg.preset === "auto" && det) {
      setStatus("Wykryto dostawcę: " + PRESETS[det].label + " ✓", "ok");
    } else if (cfg.key && cfg.preset !== "auto" && det && det !== cfg.preset && PRESETS[det]) {
      setStatus("Uwaga: ten klucz wygląda na klucz „" + PRESETS[det].label + "”, a wybrano innego dostawcę. Zmień na „Wykryj automatycznie”.", "warn");
    }
  }

  async function refreshModels(force) {
    const my = ++fetchSeq;
    if (!cfg.key) { setStatus("Wklej klucz API, a pobiorę listę modeli.", ""); fillModelSelect([]); return; }
    if (detectPreset(cfg.key) === "anthropic") { refreshProviderUI(); return; }
    setStatus("⏳ Sprawdzam klucz i pobieram listę modeli…", "");
    $("#f-fetch").disabled = true;
    try {
      const list = await getModels(!!force);
      if (my !== fetchSeq) return;
      fillModelSelect(list);
      setStatus("✅ Klucz działa. Dostępnych modeli: " + list.length + ". Wybierz z listy albo zostaw automat.", "ok");
    } catch (e) {
      if (my !== fetchSeq) return;
      fillModelSelect([]);
      let msg = e && e.message ? e.message : String(e);
      if (e && e.status === 400 && /api key/i.test(msg)) msg = "Klucz API jest nieprawidłowy.";
      if (e instanceof TypeError) msg = "Brak połączenia z siecią lub zablokowane zapytanie (sprawdź adres endpointu).";
      const keyBad = e && (e.status === 401 || e.status === 403 || /api key|unauthor|invalid.*key/i.test(String(e.message || "")));
      setStatus("❌ Nie udało się pobrać modeli: " + msg + (keyBad ? "" : " — czat nadal spróbuje użyć domyślnych modeli."), "err");
    } finally {
      if (my === fetchSeq) $("#f-fetch").disabled = false;
    }
  }

  function readFormIntoCfg() {
    cfg.key = $("#f-key").value.trim();
    cfg.preset = $("#f-preset").value;
    cfg.base = $("#f-base").value.trim();
    const v = $("#f-model-select").value;
    cfg.model = v === "__custom" ? ($("#f-model").value.trim() || "auto") : v;
  }

  function openSettings() {
    snap = { preset: cfg.preset, key: cfg.key, model: cfg.model, base: cfg.base };
    $("#f-key").value = cfg.key;
    $("#f-base").value = cfg.base;
    $("#f-tap").checked = localStorage.getItem("bio.ai.tap") !== "0";
    $("#f-preset").value = cfg.preset;
    setStatus("", "");
    const cached = cfg.key ? readCache() : null;
    fillModelSelect(cached || []);
    refreshProviderUI();
    $("#modal-settings").classList.add("show");
    $("#modal-scrim").classList.add("show");
    if (cfg.key && !cached && detectPreset(cfg.key) !== "anthropic") refreshModels(false);
    else if (cached) setStatus("Lista modeli z pamięci podręcznej: " + cached.length + ". Kliknij „Odśwież”, aby pobrać ponownie.", "");
  }
  function closeSettings(revert) {
    if (revert !== false && snap) {
      cfg.preset = snap.preset; cfg.key = snap.key; cfg.model = snap.model; cfg.base = snap.base;
    }
    snap = null;
    $("#modal-settings").classList.remove("show");
    $("#modal-scrim").classList.remove("show");
  }

  /* ------------------------------ AUTOGROW ------------------------------ */
  function autoGrow() {
    const t = $("#ai-input");
    t.style.height = "auto";
    t.style.height = Math.min(t.scrollHeight, 140) + "px";
  }

  /* ------------------------------ INIT ------------------------------ */
  function init() {
    welcome();
    updateCtxPill(BIO.state.activeChapterObj);

    $("#fab").addEventListener("click", open);
    $("#ai-close").addEventListener("click", close);
    $("#ai-send").addEventListener("click", () => send($("#ai-input").value));
    $("#ai-input").addEventListener("input", autoGrow);
    $("#ai-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        send($("#ai-input").value);
      }
    });

    $$(".ai-quick .chip").forEach((c) => {
      c.addEventListener("click", () => send(c.dataset.prompt));
    });

    $("#ai-clear").addEventListener("click", () => {
      history.length = 0;
      clearFocus();
      welcome();
    });
    $("#ai-settings-link").addEventListener("click", openSettings);
    $("#btn-ai-settings").addEventListener("click", openSettings);
    $("#ai-open-top").addEventListener("click", toggle);
    $("#ai-focus-clear").addEventListener("click", clearFocus);

    // ustawienia
    $("#close-settings").addEventListener("click", () => closeSettings());
    $("#cancel-settings").addEventListener("click", () => closeSettings());
    $("#modal-scrim").addEventListener("click", () => closeSettings());

    // lista dostawców
    const presetSel = $("#f-preset");
    presetSel.innerHTML = "";
    const addP = (v, t) => { const o = document.createElement("option"); o.value = v; o.textContent = t; presetSel.appendChild(o); };
    addP("auto", "🔎 Wykryj automatycznie po kluczu");
    Object.keys(PRESETS).forEach((k) => addP(k, PRESETS[k].label));

    presetSel.addEventListener("change", () => {
      cfg.preset = presetSel.value;
      cfg.model = "auto";
      setStatus("", "");
      refreshProviderUI();
      if (cfg.key) refreshModels(true); else fillModelSelect([]);
    });

    // wklejenie / wpisanie klucza: wykryj dostawcę i pobierz modele
    $("#f-key").addEventListener("input", () => {
      cfg.key = $("#f-key").value.trim();
      cfg.model = "auto";
      refreshProviderUI();
      clearTimeout(keyTimer);
      keyTimer = setTimeout(() => { if (cfg.key.length >= 20) refreshModels(true); }, 600);
    });
    $("#f-base").addEventListener("change", () => {
      cfg.base = $("#f-base").value.trim();
      if (cfg.key) refreshModels(true);
    });
    $("#f-show").addEventListener("click", () => {
      const k = $("#f-key");
      const show = k.type === "password";
      k.type = show ? "text" : "password";
      $("#f-show").textContent = show ? "🙈" : "👁";
    });
    $("#f-fetch").addEventListener("click", () => { readFormIntoCfg(); refreshModels(true); });
    $("#f-model-select").addEventListener("change", () => {
      const custom = $("#f-model-select").value === "__custom";
      $("#f-model").style.display = custom ? "" : "none";
      if (custom) $("#f-model").focus();
      else cfg.model = $("#f-model-select").value;
    });

    $("#save-settings").addEventListener("click", () => {
      readFormIntoCfg();
      if (detectPreset(cfg.key) === "anthropic") {
        setStatus("Klucz Anthropic nie jest obsługiwany – wklej klucz Gemini, Groq, OpenRouter lub OpenAI.", "err");
        return;
      }
      saveCfg();
      localStorage.setItem("bio.ai.tap", $("#f-tap").checked ? "1" : "0");
      closeSettings(false);
      const P = PRESETS[effPreset()];
      addMsg("assistant", "Zapisano ustawienia. ✅ Dostawca: " + P.label + ", model: " +
        (cfg.model === "auto" ? "automatyczny wybór" : cfg.model) + ". O co chcesz zapytać?");
    });

    // klawiatura ekranowa / zmiana rozmiaru widocznego obszaru
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", fitPanel);
      window.visualViewport.addEventListener("scroll", fitPanel);
    }
    window.addEventListener("orientationchange", () => setTimeout(fitPanel, 300));

    // krótszy placeholder na telefonie (żeby nie był ucięty)
    if (isTouch()) $("#ai-input").placeholder = "Napisz pytanie o ten rozdział…";

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeSettings();
        if (window.innerWidth > 900 && document.body.classList.contains("ai-open")) close();
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  BIO.ai = { open, close, toggle, onChapterChange, explainSelection, explainElement, clearFocus, openSettings, send };
})();
