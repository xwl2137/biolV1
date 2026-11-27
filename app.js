/* =========================================================================
   app.js — renderowanie treści, nawigacja, tryb ciemny/jasny,
   tryb "Tylko na mój sprawdzian", fiszki, zaznaczanie tekstu.
   ========================================================================= */
(function () {
  "use strict";
  const BIO = window.BIO;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

  const STORE = {
    theme: "bio.theme",
    exam: "bio.exam",
    fsSize: "bio.fs",
    tap: "bio.ai.tap"
  };

  const state = {
    theme: localStorage.getItem(STORE.theme) || "dark",
    exam: localStorage.getItem(STORE.exam) === "1",
    activeChapter: null
  };
  BIO.state = state;

  /* ------------------------------ POMOCNIKI DOM ------------------------------ */
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ------------------------------ RENDER BLOKÓW ------------------------------ */
  function renderTable(b) {
    const wrap = el("div", "table-wrap");
    const t = el("table");
    if (b.head && b.head.length) {
      const thead = el("thead");
      const tr = el("tr");
      b.head.forEach((h) => tr.appendChild(el("th", null, h)));
      thead.appendChild(tr);
      t.appendChild(thead);
    }
    const tb = el("tbody");
    (b.rows || []).forEach((row) => {
      const tr = el("tr");
      row.forEach((cell, i) => {
        const td = el("td", null, cell);
        if (b.head && b.head[i]) td.setAttribute("data-label", b.head[i]);
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    wrap.appendChild(t);
    return wrap;
  }

  function renderBlocks(blocks) {
    const frag = document.createDocumentFragment();
    (blocks || []).forEach((b) => {
      if (b.t === "p") {
        frag.appendChild(el("p", "block-p", b.text));
      } else if (b.t === "ul") {
        const ul = el("ul", "block-ul");
        (b.items || []).forEach((it) => ul.appendChild(el("li", null, it)));
        frag.appendChild(ul);
      } else if (b.t === "def") {
        const d = el("div", "def");
        d.appendChild(el("span", "term", b.term));
        d.appendChild(document.createTextNode(b.text));
        frag.appendChild(d);
      } else if (b.t === "note") {
        frag.appendChild(el("div", "note", b.text));
      } else if (b.t === "table") {
        frag.appendChild(renderTable(b));
      }
    });
    return frag;
  }

  const LEVEL_LABEL = {
    skrot: "① W skrócie",
    rozszerzenie: "② Rozszerzenie",
    detale: "③ Detale i liczby",
    info: "★ Kluczowe"
  };

  function renderSection(sec) {
    const s = el("section", "section level-" + sec.level);
    s.id = sec.id;
    if (sec.essential) s.classList.add("essential");

    const chip = el("div", "level-chip level-" + sec.level);
    chip.appendChild(document.createTextNode(LEVEL_LABEL[sec.level] || sec.level));
    if (sec.title && sec.level === "info") {
      chip.textContent = sec.title;
    }
    const star = el("span", "section-star", " ★ to jest na sprawdzian");
    chip.appendChild(star);
    s.appendChild(chip);

    s.appendChild(renderBlocks(sec.blocks));
    return s;
  }

  /* ------------------------------ RENDER ROZDZIAŁU ------------------------------ */
  function renderChapter(ch, isExamFiltered) {
    const art = el("article", "chapter");
    art.id = "chapter-" + ch.id;
    art.dataset.chapterId = ch.id;

    const head = el("header", "chapter-header");
    const h2 = el("h2", "chapter-title");
    h2.appendChild(el("span", "ico", ch.icon));
    h2.appendChild(el("span", null, ch.title));
    head.appendChild(h2);
    if (ch.subtitle) head.appendChild(el("div", "chapter-sub", ch.subtitle));
    head.appendChild(el("div", "chapter-badge", "★ Rozdział z materiału podstawowego"));
    art.appendChild(head);

    if (ch.kind === "flashcards") {
      art.appendChild(renderFlashcards(ch));
    } else {
      ch.groups.forEach((g) => {
        const gEl = el("div", "group");
        if (g.title) gEl.appendChild(el("div", "group-title", g.title));
        g.sections.forEach((sec) => gEl.appendChild(renderSection(sec)));
        art.appendChild(gEl);
      });
    }
    return art;
  }

  /* ------------------------------ FISZKI ------------------------------ */
  function renderFlashcards(ch) {
    const frag = document.createDocumentFragment();
    const cats = [];
    ch.flashcards.forEach((f) => {
      if (cats.indexOf(f.cat) === -1) cats.push(f.cat);
    });
    let n = 0;
    cats.forEach((cat) => {
      const list = ch.flashcards.filter((f) => f.cat === cat);
      frag.appendChild(el("div", "fc-cat", cat));
      const grid = el("div", "fc-grid");
      list.forEach((f) => {
        n++;
        const card = el("button", "flashcard");
        card.type = "button";
        const q = el("div", "q");
        q.appendChild(el("span", "mk", n + "."));
        q.appendChild(el("span", null, f.q));
        card.appendChild(q);
        const hint = el("div", "hint", "Kliknij, aby zobaczyć odpowiedź");
        card.appendChild(hint);
        card.appendChild(el("div", "a", f.a));
        card.addEventListener("click", () => {
          card.classList.toggle("revealed");
          if (card.classList.contains("revealed") && !hint.dataset.done) {
            hint.dataset.done = "1";
          }
        });
        grid.appendChild(card);
      });
      frag.appendChild(grid);
    });
    return frag;
  }

  /* ------------------------------ NAVIGACJA ------------------------------ */
  function buildNav() {
    const nav = $("#nav");
    nav.innerHTML = "";
    nav.appendChild(el("div", "nav-head", "Rozdziały"));

    const banner = el("div", "nav-banner");
    banner.id = "nav-banner";
    nav.appendChild(banner);

    // Start / intro
    const intro = el("button", "nav-item");
    intro.type = "button";
    intro.dataset.target = "page-intro";
    intro.appendChild(el("span", "ico", "📘"));
    intro.appendChild(el("span", null, "Jak korzystać"));
    intro.addEventListener("click", () => gotoChapter("page-intro"));
    nav.appendChild(intro);

    nav.appendChild(el("div", "nav-sep"));

    BIO.chapters.forEach((ch) => {
      const b = el("button", "nav-item");
      b.type = "button";
      b.dataset.target = "chapter-" + ch.id;
      b.dataset.chapterId = ch.id;
      if (ch.filterable) b.classList.add("essential");
      b.appendChild(el("span", "ico", ch.icon));
      b.appendChild(el("span", null, ch.title));
      b.addEventListener("click", () => gotoChapter("chapter-" + ch.id));
      nav.appendChild(b);
    });
  }

  function headerH() {
    const tb = $(".topbar");
    return tb ? tb.offsetHeight : 60;
  }

  function gotoChapter(id) {
    const t = document.getElementById(id);
    if (!t) return;
    const y = t.getBoundingClientRect().top + window.scrollY - (headerH() + 18);
    window.scrollTo({ top: y, behavior: "smooth" });
    closeNav();
  }

  function setActiveNav(chapterId) {
    $$(".nav-item").forEach((b) => {
      const on = b.dataset.chapterId === chapterId;
      b.classList.toggle("active", on);
      if (on && b.scrollIntoView) {
        const nav = $("#nav");
        const r = b.getBoundingClientRect();
        const nr = nav.getBoundingClientRect();
        if (r.top < nr.top || r.bottom > nr.bottom) {
          b.scrollIntoView({ block: "nearest" });
        }
      }
    });
    state.activeChapter = chapterId;
    const ch = BIO.chapters.find((c) => c.id === chapterId);
    BIO.state.activeChapterObj = ch || null;
    if (BIO.ai && BIO.ai.onChapterChange) BIO.ai.onChapterChange(ch || null);
  }

  /* ------------------------------ TRYB SPRAWDZIAN ------------------------------ */
  function applyExamMode() {
    document.body.classList.toggle("exam-mode", state.exam);
    const btn = $("#btn-exam");
    btn.setAttribute("aria-pressed", state.exam ? "true" : "false");
    localStorage.setItem(STORE.exam, state.exam ? "1" : "0");

    $$(".chapter").forEach((art) => {
      const ch = BIO.chapters.find((c) => c.id === art.dataset.chapterId);
      if (!ch) return;
      const filtered = state.exam && ch.filterable;
      art.classList.toggle("exam-filtered", filtered);
      $$(".section", art).forEach((sec) => {
        const on = sec.classList.contains("essential");
        sec.style.display = filtered && !on ? "none" : "";
      });
    });

    const banner = $("#nav-banner");
    if (banner) {
      banner.innerHTML = state.exam
        ? "🎯 Tryb <b>Tylko na mój sprawdzian</b>: pokazujesz materiał podstawowy z tematów 1–4 oraz całe rozdziały 5 i 6."
        : "🎯 Włącz tryb <b>Tylko na mój sprawdzian</b>, aby zobaczyć wyłącznie materiał podstawowy (tematy 1–4) oraz pełne rozdziały 5 i 6.";
    }

    // ponownie wyzwól scroll spy, bo wysokości się zmieniły
    updateScrollSpy();
  }

  /* ------------------------------ MOTYW ------------------------------ */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    localStorage.setItem(STORE.theme, state.theme);
    const btn = $("#btn-theme");
    btn.textContent = state.theme === "dark" ? "☀️" : "🌙";
    btn.title = state.theme === "dark" ? "Tryb jasny" : "Tryb ciemny";
  }

  /* ------------------------------ SCROLL SPY ------------------------------ */
  let ticking = false;
  function updateScrollSpy() {
    const arts = $$(".chapter");
    const line = headerH() + 80; // pod górnym paskiem
    let current = null;
    for (let i = 0; i < arts.length; i++) {
      const r = arts[i].getBoundingClientRect();
      if (r.top - line <= 0) current = arts[i].dataset.chapterId;
    }
    if (!current) current = arts.length ? arts[0].dataset.chapterId : null;
    if (current && current !== state.activeChapter) setActiveNav(current);
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateScrollSpy();
      ticking = false;
    });
  }

  /* ------------------------------ ZAZNACZANIE TEKSTU ------------------------------ */
  function setupSelection() {
    const btn = $("#sel-btn");
    const main = $("#main");

    function hide() { btn.classList.remove("show"); }

    function check() {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) return hide();
      const text = sel.toString().trim();
      if (text.length < 2) return hide();
      const node = sel.anchorNode;
      if (!node || !main.contains(node)) return hide();
      let rect;
      try { rect = sel.getRangeAt(0).getBoundingClientRect(); } catch (e) { return hide(); }
      if (!rect || (!rect.width && !rect.height)) return hide();
      const x = Math.min(Math.max(rect.left + rect.width / 2 - 70, 8), window.innerWidth - 150);
      const y = rect.top > 60 ? rect.top - 44 : rect.bottom + 10;
      btn.style.left = x + "px";
      btn.style.top = Math.max(y, headerH() + 8) + "px";
      btn.classList.add("show");
      btn.dataset.sel = text.slice(0, 1200);
    }

    document.addEventListener("selectionchange", () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) hide();
    });
    document.addEventListener("mouseup", () => setTimeout(check, 10));
    document.addEventListener("touchend", () => setTimeout(check, 140));
    document.addEventListener("scroll", hide, true);

    btn.addEventListener("mousedown", (e) => e.preventDefault());
    btn.addEventListener("click", () => {
      const text = btn.dataset.sel || "";
      hide();
      if (BIO.ai && BIO.ai.explainSelection) BIO.ai.explainSelection(text);
    });
  }

  /* ------------------------------ KLIKALNE FRAGMENTY (asystent AI) ------------------------------
     Każdy konkretny fragment notatek (akapit, podpunkt listy, definicja, ciekawostka,
     nagłówek grupy, wiersz tabeli) staje się klikalny – kliknięcie/dotknięcie prosi
     asystenta o proste wyjaśnienie TYLKO tego fragmentu.                              */
  const XP_SELECTOR = ".block-p, .block-ul > li, .def, .note, .group-title, .chapter-sub, tbody tr";

  function xpTextOf(node) {
    if (node.tagName === "TR") {
      return $$("td, th", node)
        .map((c) => c.textContent.replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .join(" | ");
    }
    return node.textContent.replace(/\s+/g, " ").trim();
  }

  function markExplainable(root) {
    $$(XP_SELECTOR, root).forEach((n) => {
      const text = xpTextOf(n);
      if (text.length < 4) return;
      n.classList.add("xp");
      n.dataset.xp = text.slice(0, 1500);
    });
  }

  function flashXp(node) {
    if (!node) return;
    node.classList.remove("xp-flash");
    void node.offsetWidth; // restart animacji
    node.classList.add("xp-flash");
    setTimeout(() => node.classList.remove("xp-flash"), 750);
  }

  // fragment najbliżej środka ekranu – "to, co teraz widzę"
  function elementAtViewportCenter() {
    const cy = window.innerHeight / 2;
    let best = null;
    let bestD = Infinity;
    $$("#main .xp").forEach((n) => {
      if (n.offsetParent === null) return; // ukryty np. w trybie sprawdzianu
      const r = n.getBoundingClientRect();
      if (r.bottom < headerH() + 10 || r.top > window.innerHeight - 8) return;
      const d = Math.abs(r.top + r.height / 2 - cy);
      if (d < bestD) { bestD = d; best = n; }
    });
    return best;
  }

  function openXpMenu() {
    const menu = $("#xp-menu");
    const btn = $("#xp-side");
    if (!menu || !btn) return;
    menu.classList.add("show");
    btn.classList.add("active");
    btn.setAttribute("aria-expanded", "true");
    const mw = menu.offsetWidth || 248;
    const mh = menu.offsetHeight || 150;
    const r = btn.getBoundingClientRect();
    const left = Math.max(8, r.left - mw - 10);
    const top = Math.min(Math.max(r.top + r.height / 2 - mh / 2, headerH() + 10), window.innerHeight - mh - 12);
    menu.style.left = left + "px";
    menu.style.top = top + "px";
  }

  function closeXpMenu() {
    const menu = $("#xp-menu");
    const btn = $("#xp-side");
    if (menu) menu.classList.remove("show");
    if (btn) {
      btn.classList.remove("active");
      btn.setAttribute("aria-expanded", "false");
    }
  }

  function explainVisible(mode) {
    closeXpMenu();
    if (!BIO.ai || !BIO.ai.explainElement) return;
    const node = elementAtViewportCenter();
    if (!node) {
      BIO.ai.explainElement("", mode);
      return;
    }
    flashXp(node);
    BIO.ai.explainElement(node.dataset.xp, mode);
  }

  function setupExplain() {
    const main = $("#main");
    let hadSelection = false;

    const tapEnabled = () => localStorage.getItem(STORE.tap) !== "0";

    // zapamiętaj, czy kliknięcie kończyło zaznaczanie tekstu (wtedy nie wyjaśniamy)
    document.addEventListener("mouseup", () => {
      const s = window.getSelection();
      hadSelection = !!(s && !s.isCollapsed && s.toString().trim().length > 1);
    });
    document.addEventListener("touchend", () => {
      const s = window.getSelection();
      hadSelection = !!(s && !s.isCollapsed && s.toString().trim().length > 1);
    });

    main.addEventListener("click", (e) => {
      if (!tapEnabled()) return;
      if (e.target.closest("a, button, .flashcard")) return;
      const node = e.target.closest(".xp");
      if (!node) return;
      if (hadSelection) return;              // to było zaznaczanie tekstu
      const s = window.getSelection();
      if (s && !s.isCollapsed && s.toString().trim().length > 1) return;
      flashXp(node);
      if (BIO.ai && BIO.ai.explainElement) BIO.ai.explainElement(node.dataset.xp, "simple");
    });

    // boczny przycisk
    const side = $("#xp-side");
    if (side) {
      side.addEventListener("click", (e) => {
        e.stopPropagation();
        if ($("#xp-menu").classList.contains("show")) closeXpMenu();
        else openXpMenu();
      });
    }
    $$("#xp-menu [data-mode]").forEach((b) =>
      b.addEventListener("click", () => explainVisible(b.dataset.mode))
    );
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#xp-menu") && !e.target.closest("#xp-side")) closeXpMenu();
    });
    window.addEventListener("scroll", closeXpMenu, { passive: true });
    window.addEventListener("resize", closeXpMenu);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeXpMenu(); });
  }

  /* ------------------------------ DRAWER (mobile) ------------------------------ */
  function openNav() { document.body.classList.add("nav-open"); }
  function closeNav() { document.body.classList.remove("nav-open"); }

  /* ------------------------------ KONTEKST DLA AI ------------------------------ */
  function blocksToText(blocks) {
    let out = "";
    (blocks || []).forEach((b) => {
      if (b.t === "p") out += b.text + "\n";
      else if (b.t === "ul") out += b.items.map((i) => "• " + i).join("\n") + "\n";
      else if (b.t === "def") out += b.term + ": " + b.text + "\n";
      else if (b.t === "note") out += "Dodatkowo: " + b.text + "\n";
      else if (b.t === "table") {
        if (b.head) out += b.head.join(" | ") + "\n";
        (b.rows || []).forEach((r) => (out += r.join(" | ") + "\n"));
      }
    });
    return out.trim();
  }

  BIO.getChapterText = function (ch) {
    if (!ch) return "";
    if (ch.kind === "flashcards") {
      return ch.flashcards.map((f, i) => i + 1 + ". " + f.q + " → " + f.a).join("\n");
    }
    let out = ch.title + "\n";
    ch.groups.forEach((g) => {
      if (g.title) out += "\n## " + g.title + "\n";
      g.sections.forEach((s) => {
        out += "\n[" + (LEVEL_LABEL[s.level] || s.level) + "]\n" + blocksToText(s.blocks) + "\n";
      });
    });
    return out.trim();
  };

  /* ------------------------------ INIT ------------------------------ */
  function init() {
    applyTheme();
    buildNav();

    // treść
    const intro = $("#page-intro");
    $("#intro-title").textContent = BIO.intro.title;
    $("#intro-lead").textContent = BIO.intro.lead;
    const introFrag = document.createDocumentFragment();
    BIO.intro.blocks.forEach((b) => introFrag.appendChild(renderBlocks([b])));
    intro.querySelector(".intro-blocks").appendChild(introFrag);

    const chaptersWrap = $("#chapters");
    BIO.chapters.forEach((ch) => chaptersWrap.appendChild(renderChapter(ch)));

    // oznacz konkretne fragmenty jako klikalne (dla asystenta AI)
    markExplainable($("#main"));
    setupExplain();

    applyExamMode();

    // przyciski
    $("#btn-theme").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
    });
    $("#btn-exam").addEventListener("click", () => {
      state.exam = !state.exam;
      applyExamMode();
    });
    $("#btn-menu").addEventListener("click", openNav);
    $("#nav-scrim").addEventListener("click", closeNav);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateScrollSpy);

    setupSelection();

    setActiveNav(BIO.chapters[0] ? BIO.chapters[0].id : null);
    updateScrollSpy();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // eksport mini-API
  BIO.app = { applyExamMode, setActiveNav, gotoChapter, explainVisible, elementAtViewportCenter };
})();
