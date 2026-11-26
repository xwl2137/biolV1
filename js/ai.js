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
    provider: "bio.ai.provider",
    key: "bio.ai.key",
    model: "bio.ai.model",
    base: "bio.ai.base"
  };

  const DEFAULTS = {
    gemini: { model: "gemini-2.5-flash" },
    openai: { model: "llama-3.3-70b-versatile", base: "https://api.groq.com/openai/v1" }
  };

  const cfg = {
    provider: localStorage.getItem(K.provider) || "gemini",
    key: localStorage.getItem(K.key) || "",
    model: localStorage.getItem(K.model) || DEFAULTS.gemini.model,
    base: localStorage.getItem(K.base) || DEFAULTS.openai.base
  };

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
    localStorage.setItem(K.provider, cfg.provider);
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
  async function callGemini(promptText) {
    const model = cfg.model || DEFAULTS.gemini.model;
    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) +
      ":generateContent?key=" +
      encodeURIComponent(cfg.key);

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
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
      })
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = data && data.error && data.error.message ? data.error.message : "HTTP " + res.status;
      throw new Error(msg);
    }
    const cand = data && data.candidates && data.candidates[0];
    const parts = cand && cand.content && cand.content.parts;
    const text = parts ? parts.map((p) => p.text || "").join("").trim() : "";
    if (!text) throw new Error("Pusta odpowiedź modelu.");
    return text;
  }

  async function callOpenAICompatible() {
    let base = (cfg.base || "").trim().replace(/\/+$/, "");
    if (!base) throw new Error("Brak adresu endpointu (Base URL).");
    const url = /\/chat\/completions$/.test(base) ? base : base + "/chat/completions";

    const messages = [{ role: "system", content: SYSTEM_PROMPT }].concat(
      history.map((m) => ({ role: m.role, content: m.text }))
    );

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + cfg.key
      },
      body: JSON.stringify({
        model: cfg.model || DEFAULTS.openai.model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 2048
      })
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      let msg = "HTTP " + res.status;
      if (data && data.error) msg = data.error.message || data.error.code || msg;
      throw new Error(msg);
    }
    const text = data && data.choices && data.choices[0] && data.choices[0].message
      ? (data.choices[0].message.content || "").trim()
      : "";
    if (!text) throw new Error("Pusta odpowiedź modelu.");
    return text;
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

    history.push({ role: "user", text: buildContext() + "\n\n---\nPYTANIE UCZNIA:\n" + instruction });
    addMsg("user", visibleLabel);

    busy = true;
    $("#ai-send").disabled = true;
    addTyping();

    try {
      const answer = cfg.provider === "gemini" ? await callGemini() : await callOpenAICompatible();
      removeTyping();
      addMsg("assistant", answer);
      history.push({ role: "assistant", text: answer });
      trimHistory();
    } catch (e) {
      removeTyping();
      addMsg(
        "assistant",
        "Ups, nie udało się połączyć z modelem.\n\n" +
          "• Sprawdź klucz API i nazwę modelu w ustawieniach.\n" +
          "• Dla OpenRouter/Groq sprawdź adres endpointu.\n\n" +
          "Szczegóły błędu: " + (e && e.message ? e.message : String(e)),
        true
      );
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
  function open(focusInput) {
    document.body.classList.add("ai-open");
    updateFocusPill();
    if (focusInput !== false) setTimeout(() => $("#ai-input").focus(), 260);
  }
  function close() {
    document.body.classList.remove("ai-open");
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
  function openSettings() {
    $("#f-key").value = cfg.key;
    $("#f-model").value = cfg.model;
    $("#f-base").value = cfg.base;
    $("#f-tap").checked = localStorage.getItem("bio.ai.tap") !== "0";
    setProviderUI(cfg.provider);
    $("#modal-settings").classList.add("show");
    $("#modal-scrim").classList.add("show");
  }
  function closeSettings() {
    $("#modal-settings").classList.remove("show");
    $("#modal-scrim").classList.remove("show");
  }
  function setProviderUI(p) {
    cfg.provider = p;
    $$('input[name="provider"]').forEach((r) => {
      r.checked = r.value === p;
      r.closest("label").classList.toggle("on", r.checked);
    });
    $("#row-base").style.display = p === "openai" ? "" : "none";
    $("#f-base-label").style.display = p === "openai" ? "" : "none";
    if (!cfg.model || cfg.model === DEFAULTS.gemini.model || cfg.model === DEFAULTS.openai.model) {
      cfg.model = p === "gemini" ? DEFAULTS.gemini.model : DEFAULTS.openai.model;
      $("#f-model").value = cfg.model;
    }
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
    $("#close-settings").addEventListener("click", closeSettings);
    $("#cancel-settings").addEventListener("click", closeSettings);
    $("#modal-scrim").addEventListener("click", closeSettings);
    $$('input[name="provider"]').forEach((r) =>
      r.addEventListener("change", () => setProviderUI(r.value))
    );
    $("#save-settings").addEventListener("click", () => {
      cfg.key = $("#f-key").value.trim();
      cfg.model = $("#f-model").value.trim() || (cfg.provider === "gemini" ? DEFAULTS.gemini.model : DEFAULTS.openai.model);
      cfg.base = $("#f-base").value.trim();
      saveCfg();
      localStorage.setItem("bio.ai.tap", $("#f-tap").checked ? "1" : "0");
      closeSettings();
      addMsg("assistant", "Zapisano ustawienia. ✅ Możemy działać – o co chcesz zapytać?");
    });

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
