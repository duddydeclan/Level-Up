/* Level Up engine. © 2026 Declan Duddy. All rights reserved.
   No accounts, no tracking, no network requests. Progress lives in this browser only. */
(function () {
  "use strict";

  var C = window.LU_CONTENT;
  var STORE_KEY = "levelup-v1";
  var TEACHER_PIN = "2005";
  var canSave = true;
  var cleanups = [];
  var app = document.getElementById("app");

  var LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#251c5c"/><g fill="#7CFF6B"><rect x="14" y="4" width="4" height="4"/><rect x="10" y="8" width="12" height="4"/><rect x="6" y="12" width="20" height="4"/><rect x="2" y="16" width="28" height="4"/><rect x="11" y="20" width="10" height="8"/></g></svg>';

  /* ================= State ================= */
  function defaultState() {
    return {
      v: 1, character: null, difficulty: "normal", sound: true, autoRead: false,
      startLine: null, levels: {}, bosses: {}, unlockedWorld: 0, ks4: false,
      teacherOpen: false, skipped: {}, mistakes: {}, reviewDone: {}, certs: {}, best: { typing: 0, targets: 0, words: 0 }
    };
  }
  function loadState() {
    var s = defaultState();
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var saved = JSON.parse(raw);
        for (var k in saved) s[k] = saved[k];
        s.best = Object.assign({ typing: 0, targets: 0, words: 0 }, saved.best || {});
        ["mistakes", "reviewDone", "certs", "skipped"].forEach(function (k) { if (!s[k] || typeof s[k] !== "object") s[k] = {}; });
      }
      localStorage.setItem("levelup-probe", "1");
      localStorage.removeItem("levelup-probe");
    } catch (e) { canSave = false; }
    return s;
  }
  var S = loadState();
  function save() {
    if (!canSave) return;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { canSave = false; }
  }

  /* ================= Helpers ================= */
  function el(tag, props) {
    var n = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "class") n.className = v;
        else if (k === "text") n.textContent = v;
        else if (k === "html") n.innerHTML = v;
        else if (k === "style") n.setAttribute("style", v);
        else if (k === "dataset") Object.assign(n.dataset, v);
        else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? "" : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) add(n, arguments[i]);
    return n;
  }
  function add(n, c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(n, x); }); return; }
    n.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }
  function shuffle(a) {
    var b = a.slice();
    for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  }
  function reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  // Phones and tablets: the main pointer is a finger, not a mouse
  function isTouch() {
    try { return window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(hover: none)").matches; } catch (e) { return false; }
  }
  function tapWord(cap) { return isTouch() ? (cap ? "Tap" : "tap") : (cap ? "Click" : "click"); }
  function onCleanup(fn) { cleanups.push(fn); }
  function mount(node) {
    stopSpeech();
    cleanups.forEach(function (f) { try { f(); } catch (e) {} });
    cleanups = [];
    document.querySelectorAll(".modal-back, .confetti").forEach(function (m) { m.remove(); });
    app.innerHTML = "";
    app.appendChild(node);
    window.scrollTo(0, 0);
  }
  function praise() {
    var p = ["Yes! ✅", "Spot on! ✅", "Nailed it! ✅", "Correct! ✅", "Great stuff! ✅", "Brilliant! ✅"];
    return p[Math.floor(Math.random() * p.length)];
  }
  function feedbackEl() { return el("div", { class: "feedback", role: "status", "aria-live": "polite" }); }
  function setFb(fb, kind, msg) { fb.className = "feedback " + kind; fb.textContent = msg; }
  function countFor(counts, max) {
    if (!counts) return max;
    var n = counts[S.difficulty] || counts.normal || max;
    return Math.min(n, max);
  }
  function optionCount() { return S.difficulty === "chilled" ? 2 : S.difficulty === "spicy" ? 4 : 3; }
  function pickQuestions(qs, n) {
    var pool = qs.filter(function (q) { return !q.spicy || S.difficulty === "spicy"; });
    return n ? pool.slice(0, n) : pool;
  }
  function optionContent(text) {
    var m = String(text).match(/^(\S+)\s+(.+)$/);
    if (m && /[^\x00-\x7F]/.test(m[1]) && !/[A-Za-z0-9]/.test(m[1])) {
      return [el("span", { class: "pic emoji" }, m[1]), el("span", null, m[2])];
    }
    return [el("span", null, String(text))];
  }
  function stripEmoji(t) {
    return String(t)
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{2190}-\u{21FF}\u{2300}-\u{23FF}]/gu, " ")
      .replace(/\s+/g, " ").trim();
  }
  function character() {
    return C.characters.filter(function (c) { return c.id === S.character; })[0] || null;
  }
  function diff() { return C.difficulties[S.difficulty] || C.difficulties.normal; }
  function footer() {
    return el("footer", { class: "foot" }, "Level Up © 2026 Declan Duddy. All rights reserved.");
  }

  /* ================= Read aloud ================= */
  function pickVoice() {
    if (!("speechSynthesis" in window)) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    var en = voices.filter(function (x) { return /^en/i.test(x.lang); });
    return en.filter(function (x) { return x.localService && /GB/i.test(x.lang); })[0] ||
      en.filter(function (x) { return x.localService; })[0] ||
      en.filter(function (x) { return /GB/i.test(x.lang); })[0] || en[0] || null;
  }
  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(stripEmoji(text));
      var v = pickVoice();
      if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = "en-GB"; }
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function stopSpeech() { try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch (e) {} }
  if ("speechSynthesis" in window) { try { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = function () {}; } catch (e) {} }
  function sayBtn(text) {
    return el("button", {
      class: "say", type: "button", title: "Read aloud", "aria-label": "Read this out loud",
      onclick: function (e) { e.stopPropagation(); speak(typeof text === "function" ? text() : text); }
    }, "🔊");
  }

  /* ================= Sound effects ================= */
  var actx = null;
  function tone(f, at, dur, type, vol) {
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = type || "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol || 0.14, at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(at); o.stop(at + dur + 0.03);
  }
  function sfx(kind) {
    if (!S.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var t = actx.currentTime;
      if (kind === "good") { tone(660, t, 0.12, "triangle"); tone(990, t + 0.1, 0.18, "triangle"); }
      else if (kind === "soft") { tone(240, t, 0.2, "sine", 0.08); }
      else if (kind === "pop") { tone(880, t, 0.06, "square", 0.04); }
      else if (kind === "hit") { tone(200, t, 0.1, "sawtooth", 0.07); tone(130, t + 0.08, 0.14, "sawtooth", 0.05); }
      else if (kind === "win") { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.11, 0.24, "triangle"); }); }
    } catch (e) {}
  }

  /* ================= Little bits of UI ================= */
  function confetti(n) {
    if (reducedMotion()) return;
    var colours = ["#7CFF6B", "#3DE0FF", "#FFD23F", "#FF5FA2", "#ffffff", "#FF9F43"];
    for (var i = 0; i < (n || 70); i++) {
      var c = document.createElement("span");
      c.className = "confetti";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = colours[i % colours.length];
      c.style.animationDuration = 2 + Math.random() * 2 + "s";
      c.style.animationDelay = Math.random() * 0.5 + "s";
      document.body.appendChild(c);
      (function (node) { setTimeout(function () { node.remove(); }, 5000); })(c);
    }
  }
  function toast(msg) {
    var t = el("div", { class: "toast", role: "status" }, msg);
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add("show"); }, 20);
    setTimeout(function () { t.classList.remove("show"); setTimeout(function () { t.remove(); }, 400); }, 2600);
  }
  function modal(content, opts) {
    opts = opts || {};
    var back = el("div", { class: "modal-back" });
    var box = el("div", { class: "modal" + (opts.wide ? " wide" : ""), role: "dialog", "aria-modal": "true" });
    box.appendChild(content);
    back.appendChild(box);
    document.body.appendChild(back);
    function esc(e) { if (e.key === "Escape") close(); }
    function close() {
      document.removeEventListener("keydown", esc);
      back.remove();
      if (opts.onClose) opts.onClose();
    }
    back.addEventListener("click", function (e) { if (e.target === back) close(); });
    document.addEventListener("keydown", esc);
    var first = box.querySelector("button");
    if (first) setTimeout(function () { first.focus(); }, 30);
    return { close: close, box: box };
  }
  function starRow(n, max) {
    var s = "";
    for (var i = 0; i < max; i++) s += i < n ? "⭐" : "☆";
    return el("div", { class: "star-row", "aria-label": n + " of " + max + " stars" }, s);
  }
  function typeIcon(t) {
    return { watch: "👀", quiz: "❓", sort: "🗂️", label: "🏷️", match: "🔗", practical: "🛠️", keys: "⌨️", boss: "⚔️", spot: "🚩" }[t] || "▶";
  }

  /* ================= Progress maths ================= */
  function levelData(id) {
    if (!S.levels[id]) S.levels[id] = { missions: {}, side: false };
    return S.levels[id];
  }
  function starsFor(lv) {
    var d = S.levels[lv.id];
    if (!d || lv.boss) return 0;
    return lv.missions.filter(function (m) { return d.missions[m.id]; }).length;
  }
  function needToClear(lv) {
    var n = (C.rules && C.rules.missionsToClear) || 2;
    return Math.min(n, lv.missions.length);
  }
  function isCleared(lv) {
    if (lv.boss) return false;
    return starsFor(lv) >= needToClear(lv);
  }
  // A level counts as passed if it was cleared, the boss was beaten, or the teacher moved the pupil past it
  function passed(w, lv) {
    if (S.skipped && S.skipped[lv.id]) return true;
    return lv.boss ? !!S.bosses[w.id] : isCleared(lv);
  }
  // Levels open one at a time: the previous level has to be passed first
  function levelOpen(w, idx) {
    if (!worldOpen(w) || w.status !== "open") return false;
    if (S.teacherOpen || idx === 0) return true;
    return passed(w, w.levels[idx - 1]);
  }
  function moveTo(w, idx) {
    if (!S.skipped) S.skipped = {};
    C.worlds.forEach(function (ww) {
      if (ww.num < w.num) ww.levels.forEach(function (l) { if (!passed(ww, l)) S.skipped[l.id] = true; });
    });
    for (var k = 0; k < idx; k++) { if (!passed(w, w.levels[k])) S.skipped[w.levels[k].id] = true; }
    S.unlockedWorld = Math.max(S.unlockedWorld || 0, w.num);
    if (!startDone()) S.startLine = { done: true, skipped: true, date: new Date().toISOString() };
  }
  function totalStars() {
    var t = 0;
    C.worlds.forEach(function (w) { w.levels.forEach(function (lv) { t += starsFor(lv); }); });
    return t;
  }
  function totalGems() {
    var t = 0;
    Object.keys(S.levels).forEach(function (k) { if (S.levels[k].side) t++; });
    return t;
  }
  function totalBadges() { return Object.keys(S.bosses).filter(function (k) { return S.bosses[k]; }).length; }
  function worldOpen(w) { return (S.unlockedWorld || 0) >= w.num; }
  function startDone() { return !!(S.startLine && S.startLine.done); }
  function nextUp() {
    if (!startDone()) return { kind: "start" };
    for (var i = 0; i < C.worlds.length; i++) {
      var w = C.worlds[i];
      if (!worldOpen(w) || w.status !== "open") break;
      for (var j = 0; j < w.levels.length; j++) {
        if (!passed(w, w.levels[j])) return { kind: "level", w: w, lv: w.levels[j] };
      }
      if (S.bosses[w.id] && !S.reviewDone[w.id]) return { kind: "review", w: w };
    }
    return null;
  }

  /* ================= Top bar ================= */
  function topbar() {
    var ch = character();
    return el("header", { class: "topbar" },
      el("button", { class: "brand", type: "button", "aria-label": "Back to the map", onclick: goMap },
        el("span", { class: "brand-logo", html: LOGO }), el("span", { class: "brand-name" }, "LEVEL UP")),
      el("span", { class: "spacer" }),
      ch ? el("span", { class: "pill char-pill", title: "Your character" }, el("span", { class: "emoji" }, ch.emoji), el("span", { class: "hide-narrow" }, " " + ch.name)) : null,
      el("span", { class: "pill stat-pill", title: "Stars" }, "⭐ " + totalStars()),
      el("span", { class: "pill stat-pill", title: "Gems from side quests" }, "💎 " + totalGems()),
      el("span", { class: "pill stat-pill", title: "Boss badges" }, "🏆 " + totalBadges()),
      el("span", { class: "pill stats-compact", title: "Stars, gems and badges" }, "⭐" + totalStars() + " 💎" + totalGems() + " 🏆" + totalBadges()),
      el("button", { class: "iconbtn", type: "button", title: "Warm-up games", "aria-label": "Warm-up games", onclick: warmupMenu }, "🏃"),
      el("button", { class: "iconbtn", type: "button", title: "Settings", "aria-label": "Settings", onclick: settings }, "⚙️")
    );
  }

  /* ================= Welcome and character ================= */
  function welcome() {
    mount(el("main", { class: "welcome" },
      el("div", { class: "logo-big", html: LOGO }),
      el("h1", { class: "title" }, "LEVEL UP"),
      el("p", { class: "lead" }, "Your ICT adventure. Short missions, real skills, no boring bits."),
      el("button", { class: "btn big lime", type: "button", onclick: function () { chooseCharacter(false); } }, "▶ Press start"),
      el("button", { class: "linkbtn", type: "button", onclick: codeEntry }, "Been here before on another laptop? Use your world code"),
      canSave ? null : el("p", { class: "warn" }, "This laptop can't save progress. Ask your teacher for your world code each time."),
      footer()
    ));
  }

  function chooseCharacter(fromSettings) {
    var grid = el("div", { class: "char-grid" });
    C.characters.forEach(function (c) {
      grid.appendChild(el("button", {
        class: "char" + (S.character === c.id ? " picked" : ""), type: "button",
        onclick: function () {
          S.character = c.id; save(); sfx("pop");
          if (fromSettings === true || startDone()) goMap(); else startLineIntro();
        }
      }, el("span", { class: "emoji char-emoji" }, c.emoji), el("span", { class: "char-name" }, c.name)));
    });
    mount(el("main", { class: "screen" },
      el("h1", null, "Pick your character"),
      el("p", { class: "lead" }, "They'll travel the map with you. You can change them later."),
      grid, footer()));
  }

  /* ================= Start Line (baseline) ================= */
  function slFrame(part, title, kids) {
    return el("main", { class: "screen sl" },
      el("p", { class: "kicker" }, "🏁 Start Line · Part " + part + " of 3"),
      el("h1", null, title),
      kids);
  }
  function startLineIntro() {
    if (startDone()) { goMap(); return; }
    mount(el("main", { class: "screen sl" },
      el("p", { class: "kicker" }, "🏁 Start Line"),
      el("h1", null, "Welcome to the Start Line"),
      el("div", { class: "panel" },
        el("p", { class: "big-text" }, "This is NOT a test. It just shows us where to start you."), sayBtn("This is not a test. It just shows us where to start you. There are 3 quick parts. Show me. Tell me. And about me.")),
      el("div", { class: "parts" },
        el("div", { class: "part-card" }, el("span", { class: "emoji" }, "🖱️"), el("h3", null, "1. Show me"), el("p", null, "5 quick skills")),
        el("div", { class: "part-card" }, el("span", { class: "emoji" }, "💬"), el("h3", null, "2. Tell me"), el("p", null, "8 tap questions")),
        el("div", { class: "part-card" }, el("span", { class: "emoji" }, "🙂"), el("h3", null, "3. About me"), el("p", null, "No right answers"))),
      el("div", { class: "row center" }, el("button", { class: "btn big lime", type: "button", onclick: runStartLine }, "Let's go ▶")),
      footer()));
  }

  function runStartLine() {
    var R = { skills: 0, skillDetail: {}, knowledge: 0, conf: {}, putOff: [] };
    var steps = [slTargets, slDrag, slType, slDouble, slScroll, slKnowledge, slConfidence, slPutOff, slResults];
    var i = -1;
    function next() { i++; steps[i](R, next); }
    next();
  }

  function skipLater(container, after, fn) {
    var t = setTimeout(function () {
      container.appendChild(el("button", { class: "btn ghost small skip", type: "button", onclick: fn }, "Skip this one"));
    }, after);
    onCleanup(function () { clearTimeout(t); });
  }

  function slTargets(R, next) {
    var hits = 0, total = 6, t0 = 0;
    var arena = el("div", { class: "arena" });
    var holder = el("div", null);
    mount(slFrame(1, "Target practice", [
      el("div", { class: "task-head" }, el("p", { class: "big-text" }, tapWord(true) + " each target as it appears."), sayBtn(tapWord(true) + " each target as it appears.")),
      arena, holder]));
    function place() {
      arena.innerHTML = "";
      var size = 76;
      var w = arena.clientWidth - size - 10, h = arena.clientHeight - size - 10;
      var b = el("button", { class: "target", type: "button", "aria-label": "Target " + (hits + 1),
        style: "left:" + (5 + Math.random() * Math.max(w, 10)) + "px;top:" + (5 + Math.random() * Math.max(h, 10)) + "px;width:" + size + "px;height:" + size + "px" });
      b.addEventListener("click", function () {
        hits++; sfx("pop");
        if (hits >= total) {
          var secs = (Date.now() - t0) / 1000;
          R.skillDetail.targets = Math.round(secs * 10) / 10;
          if (secs <= 15) R.skills++;
          arena.innerHTML = "";
          arena.appendChild(el("p", { class: "arena-done" }, "Done! ✅"));
          setTimeout(next, 700);
        } else place();
      });
      arena.appendChild(b);
    }
    setTimeout(function () { t0 = Date.now(); place(); }, 300);
    skipLater(holder, 40000, function () { R.skillDetail.targets = "skipped"; next(); });
  }

  function slDrag(R, next) {
    var t0 = Date.now(), done = false;
    var file = el("button", { class: "drag-file", type: "button" }, el("span", { class: "emoji" }, "🖼️"), el("span", null, "photo.jpg"));
    var folder = el("div", { class: "drop-folder", dataset: { drop: "pics" }, role: "button", tabindex: "0", "aria-label": "Pictures folder" },
      el("span", { class: "emoji" }, "📁"), el("span", null, "Pictures"));
    var holder = el("div", null);
    var fb = feedbackEl();
    mount(slFrame(1, "Drag it", [
      el("div", { class: "task-head" }, el("p", { class: "big-text" }, "Drag the photo into the Pictures folder."), sayBtn("Drag the photo into the Pictures folder.")),
      el("div", { class: "drag-zone" }, file, el("span", { class: "arrow" }, "➡️"), folder), fb, holder]));
    function finish(byDrag) {
      if (done) return;
      done = true;
      var secs = (Date.now() - t0) / 1000;
      R.skillDetail.drag = byDrag ? Math.round(secs * 10) / 10 : "tapped";
      if (byDrag && secs <= 30) R.skills++;
      folder.classList.add("filled");
      file.remove();
      sfx("good");
      setFb(fb, "good", "Done! ✅");
      setTimeout(next, 800);
    }
    var tapped = false;
    attachDrag(file, function (id) { if (id === "pics") finish(true); },
      function () { tapped = true; file.classList.add("selected"); setFb(fb, "hint", "Now drag it, or tap the folder."); });
    folder.addEventListener("click", function () { if (tapped) finish(false); });
    skipLater(holder, 45000, function () { R.skillDetail.drag = "skipped"; next(); });
  }

  function slType(R, next) {
    var t0 = Date.now();
    var input = el("input", { class: "type-input", type: "text", autocomplete: "off", spellcheck: "false", "aria-label": "Type: I am ready" });
    var fb = feedbackEl();
    var holder = el("div", null);
    function check() {
      var v = input.value.toLowerCase().replace(/\s+/g, " ").trim().replace(/[.!]$/, "");
      if (v === "i am ready") {
        var secs = (Date.now() - t0) / 1000;
        R.skillDetail.type = Math.round(secs * 10) / 10;
        if (secs <= 30) R.skills++;
        sfx("good"); setFb(fb, "good", "Done! ✅");
        input.disabled = true;
        setTimeout(next, 700);
      } else {
        sfx("soft"); setFb(fb, "hint", "Check it matches: I am ready");
      }
    }
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
    mount(slFrame(1, "Type it", [
      el("div", { class: "task-head" }, el("p", { class: "big-text" }, "Type these words, then press Enter:"), sayBtn("Type these words, then press Enter. I am ready.")),
      el("p", { class: "type-target mono" }, "I am ready"),
      input,
      el("div", { class: "row center" }, el("button", { class: "btn lime", type: "button", onclick: check }, "Done")),
      fb, holder]));
    setTimeout(function () { input.focus(); }, 50);
    skipLater(holder, 50000, function () { R.skillDetail.type = "skipped"; next(); });
  }

  function slDouble(R, next) {
    var t0 = Date.now(), done = false;
    var fb = feedbackEl();
    var holder = el("div", null);
    var icon = el("button", { class: "dbl-folder", type: "button", "aria-label": "Secret folder" }, el("span", { class: "emoji" }, "📁"), el("span", null, "Secret"));
    var lastTap = 0;
    var word = isTouch() ? "Double-tap" : "Double-click";
    function opened() {
      if (done) return;
      done = true;
      var secs = (Date.now() - t0) / 1000;
      R.skillDetail.double = Math.round(secs * 10) / 10;
      if (secs <= 25) R.skills++;
      icon.querySelector(".emoji").textContent = "📂";
      sfx("good"); setFb(fb, "good", "It opened! ✅");
      setTimeout(next, 800);
    }
    icon.addEventListener("dblclick", opened);
    icon.addEventListener("click", function () {
      if (done) return;
      var now = Date.now();
      if (isTouch() && now - lastTap < 500) { opened(); return; }
      lastTap = now;
      setFb(fb, "hint", "Nearly! " + tapWord(true) + " twice, quickly.");
    });
    mount(slFrame(1, word, [
      el("div", { class: "task-head" }, el("p", { class: "big-text" }, word + " the folder to open it."), sayBtn(word + " the folder to open it. That means " + tapWord(false) + " twice, quickly.")),
      el("div", { class: "row center" }, icon), fb, holder]));
    skipLater(holder, 40000, function () { R.skillDetail.double = "skipped"; next(); });
  }

  function slScroll(R, next) {
    var t0 = Date.now(), done = false;
    var holder = el("div", null);
    var fb = feedbackEl();
    var star = el("button", { class: "hidden-star", type: "button", "aria-label": "The hidden star" }, "⭐");
    star.addEventListener("click", function () {
      if (done) return;
      done = true;
      var secs = (Date.now() - t0) / 1000;
      R.skillDetail.scroll = Math.round(secs * 10) / 10;
      if (secs <= 30) R.skills++;
      sfx("good"); setFb(fb, "good", "Found it! ✅");
      setTimeout(next, 800);
    });
    var box = el("div", { class: "scroll-box", tabindex: "0", "aria-label": "Scroll box" },
      el("p", null, "Keep scrolling down... 👇"), el("div", { class: "scroll-gap" }),
      el("p", null, "Further... 👇"), el("div", { class: "scroll-gap" }),
      el("p", null, "Nearly there... 👇"), el("div", { class: "scroll-gap" }),
      el("div", { class: "row center" }, star));
    mount(slFrame(1, "Find the star", [
      el("div", { class: "task-head" }, el("p", { class: "big-text" }, "Scroll down inside the box to find the star. Then click it."), sayBtn("Scroll down inside the box to find the star. Then click it.")),
      box, fb, holder]));
    skipLater(holder, 45000, function () { R.skillDetail.scroll = "skipped"; next(); });
  }

  function slKnowledge(R, next) {
    var root = el("div", null);
    mount(slFrame(2, "Tell me", [el("p", { class: "lead" }, "Tap the answer you think is right. If you're not sure, have a guess."), root]));
    quizCore(root, shuffle(C.startLine.knowledge), {
      baseline: true,
      record: function (ok) { if (ok) R.knowledge++; },
      onDone: next
    });
  }

  function slConfidence(R, next) {
    var faces = [{ v: 1, f: "😟", t: "Not really" }, { v: 2, f: "🙂", t: "A bit" }, { v: 3, f: "😃", t: "Yes!" }];
    var go = el("button", { class: "btn big lime", type: "button", disabled: true, onclick: next }, "Next ▶");
    var rows = el("div", { class: "scales" });
    C.startLine.confidence.forEach(function (c) {
      var btns = el("div", { class: "scale-btns" });
      faces.forEach(function (f) {
        btns.appendChild(el("button", {
          class: "face", type: "button", "aria-label": f.t,
          onclick: function (e) {
            R.conf[c.id] = f.v;
            btns.querySelectorAll(".face").forEach(function (b) { b.classList.remove("picked"); });
            e.currentTarget.classList.add("picked"); sfx("pop");
            go.disabled = Object.keys(R.conf).length < C.startLine.confidence.length;
          }
        }, el("span", { class: "emoji" }, f.f), el("span", null, f.t)));
      });
      rows.appendChild(el("div", { class: "scale" }, el("div", { class: "scale-q" }, el("span", null, c.q), sayBtn(c.q)), btns));
    });
    mount(slFrame(3, "About me", [el("p", { class: "lead" }, "There are no right answers here. Be honest."), rows, el("div", { class: "row center" }, go)]));
  }

  function slPutOff(R, next) {
    var chips = el("div", { class: "chips" });
    C.startLine.putOff.forEach(function (p) {
      chips.appendChild(el("button", {
        class: "chip-toggle", type: "button", "aria-pressed": "false",
        onclick: function (e) {
          var b = e.currentTarget, on = b.getAttribute("aria-pressed") !== "true";
          b.setAttribute("aria-pressed", String(on));
          var idx = R.putOff.indexOf(p.id);
          if (on && idx < 0) R.putOff.push(p.id);
          if (!on && idx >= 0) R.putOff.splice(idx, 1);
          sfx("pop");
        }
      }, el("span", { class: "emoji" }, p.pic), p.t));
    });
    mount(slFrame(3, "What puts you off computers?", [
      el("div", { class: "task-head" }, el("p", { class: "lead" }, "Tap as many as you like."), sayBtn("What puts you off computers? Tap as many as you like.")),
      chips, el("div", { class: "row center" }, el("button", { class: "btn big lime", type: "button", onclick: next }, "Finish ▶"))]));
  }

  function suggestDifficulty(total) { return total <= 5 ? "chilled" : total <= 10 ? "normal" : "spicy"; }

  function summaryCard(sl) {
    var faces = { 1: "😟", 2: "🙂", 3: "😃" };
    var conf = C.startLine.confidence.map(function (c) { return el("li", null, c.q + " " + (faces[(sl.conf || {})[c.id]] || "–")); });
    var po = (sl.putOff || []).map(function (id) {
      var p = C.startLine.putOff.filter(function (x) { return x.id === id; })[0];
      return p ? p.pic + " " + p.t : id;
    });
    return el("div", { class: "summary-card" },
      el("h3", null, "For your teacher"),
      el("div", { class: "sum-grid" },
        el("div", { class: "sum" }, el("span", { class: "sum-n" }, String(sl.skills)), el("span", null, "Skills out of 5")),
        el("div", { class: "sum" }, el("span", { class: "sum-n" }, String(sl.knowledge)), el("span", null, "Knowledge out of 8")),
        el("div", { class: "sum" }, el("span", { class: "sum-n" }, (C.difficulties[sl.suggested] || {}).icon || "🙂"), el("span", null, "Start: " + ((C.difficulties[sl.suggested] || {}).label || "Normal")))),
      el("ul", { class: "sum-list" }, conf),
      el("p", { class: "small" }, "Puts them off: " + (po.length ? po.join(", ") : "nothing picked")),
      el("p", { class: "small" }, "Done " + new Date(sl.date).toLocaleDateString("en-GB") +
        (sl.touch ? " on a touch screen, so the skills score shows touch skills, not mouse skills." : " on a laptop.")));
  }

  function slResults(R) {
    var total = R.skills + R.knowledge;
    var sug = suggestDifficulty(total);
    S.startLine = {
      done: true, date: new Date().toISOString(), skills: R.skills, knowledge: R.knowledge, total: total, touch: isTouch(),
      skillDetail: R.skillDetail, conf: R.conf, putOff: R.putOff, suggested: sug
    };
    S.difficulty = sug;
    S.unlockedWorld = Math.max(S.unlockedWorld || 0, 1);
    save();
    sfx("win");
    var picker = difficultyPicker(function () { save(); });
    mount(el("main", { class: "screen sl" },
      el("p", { class: "kicker" }, "🏁 Start Line"),
      el("h1", null, "Start Line complete! 🎉"),
      el("p", { class: "lead" }, "We'll start you on " + diff().icon + " " + diff().label + ". You can change it any time."),
      picker,
      summaryCard(S.startLine),
      el("div", { class: "row center" }, el("button", { class: "btn big lime", type: "button", onclick: goMap }, "Go to the map 🗺️")),
      footer()));
    confetti(90);
  }

  function difficultyPicker(after) {
    var wrap = el("div", { class: "diff-picker", role: "group", "aria-label": "Difficulty" });
    Object.keys(C.difficulties).forEach(function (k) {
      var d = C.difficulties[k];
      wrap.appendChild(el("button", {
        class: "diff" + (S.difficulty === k ? " picked" : ""), type: "button", "aria-pressed": String(S.difficulty === k),
        onclick: function (e) {
          S.difficulty = k;
          wrap.querySelectorAll(".diff").forEach(function (b) { b.classList.remove("picked"); b.setAttribute("aria-pressed", "false"); });
          e.currentTarget.classList.add("picked"); e.currentTarget.setAttribute("aria-pressed", "true");
          sfx("pop");
          if (after) after(k);
        }
      }, el("span", { class: "emoji" }, d.icon), el("strong", null, d.label), el("span", { class: "small" }, d.blurb)));
    });
    return wrap;
  }

  /* ================= The map ================= */
  var XS = [0, -1, 0, 1];

  function goMap() {
    if (!S.character) { welcome(); return; }
    var mapEl = el("div", { class: "map" });
    var nu = nextUp();

    // Start Line node
    mapEl.appendChild(el("div", { class: "node-row" },
      el("div", { class: "node-wrap", style: "--x:0" },
        el("button", {
          class: "node start " + (startDone() ? "done" : "current"), type: "button", dataset: { main: "1" },
          "aria-label": "Start Line", onclick: function () { if (startDone()) startLineReview(); else startLineIntro(); }
        }, el("span", { class: "emoji" }, "🏁"),
          nu && nu.kind === "start" ? el("span", { class: "me emoji" }, character().emoji) : null),
        el("div", { class: "node-label" }, "Start Line"),
        startDone() ? el("div", { class: "node-sub" }, "✅ Done") : el("div", { class: "node-sub" }, "Start here"))));

    C.worlds.forEach(function (w) {
      var open = worldOpen(w) && w.status === "open";
      var complete = S.bosses[w.id] && S.reviewDone[w.id];
      var status = !w.levels.length || w.status !== "open" ? "🔒 Opens soon" : open ? (complete ? "🏆 Badge earned" : S.bosses[w.id] ? "🛠️ Fix-it round to go" : "Open") : "🔒 Finish World " + (w.num - 1) + " to open";
      if (w.num === 1 && !open && w.status === "open") status = "🔒 Finish the Start Line to open";
      mapEl.appendChild(el("section", { class: "world-banner" + (open ? "" : " locked"), style: "--wc:" + w.colour },
        el("span", { class: "world-icon emoji" }, w.icon),
        el("div", { class: "world-text" },
          el("p", { class: "kicker dark" }, "World " + w.num),
          el("h2", null, w.name),
          el("p", { class: "world-intro" }, w.intro)),
        el("div", { class: "world-side" },
          el("span", { class: "badge-name" }, "🏅 " + w.ocn),
          el("span", { class: "world-status" }, status),
          complete ? el("button", { class: "cert-btn", type: "button", onclick: function () { certificateScreen(w); } }, "📜 Certificate" + (S.certs[w.id] ? " ✓" : "")) : null)));

      if (!w.levels.length) {
        for (var k = 0; k < 4; k++) {
          mapEl.appendChild(el("div", { class: "node-row" },
            el("div", { class: "node-wrap", style: "--x:" + XS[k % 4] },
              el("span", { class: "node locked ghost", dataset: { main: "1" }, "aria-hidden": "true" }, el("span", { class: "emoji" }, "🔒")))));
        }
        return;
      }

      w.levels.forEach(function (lv, idx) {
        var x = XS[idx % 4];
        var cleared = passed(w, lv);
        var locked = !levelOpen(w, idx);
        var prev = idx > 0 ? w.levels[idx - 1] : null;
        var isNext = nu && ((nu.kind === "level" && nu.lv === lv) || (nu.kind === "review" && nu.w === w && lv.boss));
        var cls = "node" + (lv.boss ? " boss" : "") + (locked ? " locked" : cleared ? " done" : "") + (isNext ? " current" : "");
        var d = S.levels[lv.id];
        var row = el("div", { class: "node-row" },
          el("div", { class: "node-wrap", style: "--x:" + x },
            el("button", {
              class: cls, type: "button", style: "--wc:" + w.colour, dataset: { main: "1" },
              "aria-label": lv.title + (locked ? " (locked)" : ""),
              onclick: function () {
                if (!open) { toast(w.num === 1 ? "Finish the Start Line to open World 1." : "This world isn't open yet."); return; }
                if (locked) { toast("🔒 Finish " + prev.title + " first to open " + (lv.boss ? "the boss." : "this level.")); return; }
                openLevel(w, lv);
              }
            }, el("span", { class: "emoji" }, locked ? "🔒" : lv.icon),
              isNext ? el("span", { class: "me emoji" }, character().emoji) : null),
            el("div", { class: "node-label" }, lv.title),
            lv.boss ? el("div", { class: "node-sub" }, S.bosses[w.id] ? (S.reviewDone[w.id] ? "🏆 Beaten" : "🛠️ Fix-it round") : "Boss") : starRow(starsFor(lv), lv.missions.length)));
        if (lv.side) {
          var sideOpen = open && passed(w, lv);
          var sx = x + 1.45;
          row.appendChild(el("div", { class: "side-wrap", style: "--x:" + sx },
            el("button", {
              class: "side-node" + (d && d.side ? " done" : "") + (sideOpen ? "" : " locked"), type: "button",
              "aria-label": "Side quest: " + lv.side.title + (sideOpen ? "" : " (locked)"),
              onclick: function () {
                if (!sideOpen) { toast("Clear the level first to open this side quest."); return; }
                runMission(w, lv, lv.side, true);
              }
            }, el("span", { class: "emoji" }, d && d.side ? "💎" : sideOpen ? "💎" : "🔒")),
            el("div", { class: "side-label" }, "Side quest")));
        }
        mapEl.appendChild(row);
      });
    });

    // KS4 secret world
    mapEl.appendChild(el("section", { class: "world-banner ks4" + (S.ks4 ? "" : " locked"), style: "--wc:#FF5FA2" },
      el("span", { class: "world-icon emoji" }, S.ks4 ? "🔓" : "🔐"),
      el("div", { class: "world-text" },
        el("p", { class: "kicker dark" }, "Secret world"),
        el("h2", null, "KS4"),
        el("p", { class: "world-intro" }, S.ks4 ? "See what ICT looks like at 14+." : "Opens at the end of term.")),
      el("div", { class: "world-side" }, el("span", { class: "world-status" }, S.ks4 ? "Open" : "🔒 Locked"))));
    mapEl.appendChild(el("div", { class: "node-row" },
      el("div", { class: "node-wrap", style: "--x:0" },
        el("button", {
          class: "node ks4node" + (S.ks4 ? "" : " locked"), type: "button", dataset: { main: "1" }, style: "--wc:#FF5FA2",
          "aria-label": "KS4 secret world", onclick: function () { if (S.ks4) ks4Screen(); else toast("The secret world opens at the end of term."); }
        }, el("span", { class: "emoji" }, S.ks4 ? "🎓" : "🔐")),
        el("div", { class: "node-label" }, "KS4"))));

    var hero = el("div", { class: "map-hero" },
      el("span", { class: "hero-char emoji" }, character().emoji),
      el("div", { class: "hero-text" },
        el("p", { class: "kicker" }, "Next up"),
        el("h1", null, nu ? (nu.kind === "start" ? "The Start Line" : nu.kind === "review" ? "Fix-it round 🛠️" : nu.lv.title) : "You're all caught up! 🎉")),
      nu ? el("button", {
        class: "btn big lime", type: "button",
        onclick: function () { if (nu.kind === "start") startLineIntro(); else if (nu.kind === "review") runReview(nu.w); else openLevel(nu.w, nu.lv); }
      }, "Play ▶") : el("button", { class: "btn big", type: "button", onclick: warmupMenu }, "Warm-ups 🏃"));

    mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "map-main" }, hero, mapEl, footer())));
    requestAnimationFrame(function () { drawTrail(mapEl); });
    var resize = function () { drawTrail(mapEl); };
    window.addEventListener("resize", resize);
    onCleanup(function () { window.removeEventListener("resize", resize); });
    var cur = mapEl.querySelector(".node.current");
    if (cur && cur.getBoundingClientRect().top > window.innerHeight * 0.8) {
      setTimeout(function () { cur.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" }); }, 250);
    }
  }

  function drawTrail(mapEl) {
    if (!mapEl.isConnected) return;
    var old = mapEl.querySelector("svg.trail-layer");
    if (old) old.remove();
    var box = mapEl.getBoundingClientRect();
    function centre(n) { var r = n.getBoundingClientRect(); return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top }; }
    var pts = Array.prototype.map.call(mapEl.querySelectorAll("[data-main]"), centre);
    var d = "";
    pts.forEach(function (p, k) {
      if (k === 0) { d += "M" + p.x + "," + p.y; return; }
      var q = pts[k - 1], my = (q.y + p.y) / 2;
      d += " C" + q.x + "," + my + " " + p.x + "," + my + " " + p.x + "," + p.y;
    });
    var branches = "";
    mapEl.querySelectorAll(".side-node").forEach(function (sn) {
      var main = sn.closest(".node-row").querySelector("[data-main]");
      var a = centre(main), b = centre(sn);
      branches += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" class="branch"/>';
    });
    mapEl.insertAdjacentHTML("afterbegin",
      '<svg class="trail-layer" aria-hidden="true" width="' + box.width + '" height="' + mapEl.scrollHeight + '"><path d="' + d + '" class="trail"/>' + branches + "</svg>");
  }

  function startLineReview() {
    var m = modal(el("div", null,
      el("h2", null, "🏁 Start Line done"),
      el("p", null, "You finished the Start Line. Here's your summary."),
      S.startLine && !S.startLine.skipped ? summaryCard(S.startLine) : el("p", { class: "small" }, "Unlocked with a world code, so there's no summary on this laptop."),
      el("div", { class: "row end" }, el("button", { class: "btn", type: "button", onclick: function () { m.close(); } }, "Close"))));
  }

  /* ================= Level card ================= */
  function openLevel(w, lv) {
    if (lv.boss) { bossIntro(w, lv); return; }
    var d = levelData(lv.id);
    var m;
    var list = el("div", { class: "mission-list" });
    lv.missions.forEach(function (ms, i) {
      var done = !!d.missions[ms.id];
      // Missions run in order too: each one opens when the one before it is done
      var mOpen = done || i === 0 || S.teacherOpen || !!d.missions[lv.missions[i - 1].id];
      list.appendChild(el("button", {
        class: "mission-btn" + (done ? " done" : "") + (mOpen ? "" : " locked"), type: "button",
        "aria-disabled": String(!mOpen),
        onclick: function () {
          if (!mOpen) { toast("🔒 Finish Mission " + i + " first."); return; }
          m.close(); runMission(w, lv, ms, false);
        }
      }, el("span", { class: "mnum" }, done ? "⭐" : mOpen ? String(i + 1) : "🔒"),
        el("span", { class: "mtitle" }, el("span", { class: "emoji" }, typeIcon(ms.type) + " "), ms.title),
        el("span", { class: "mstate" }, done ? "Done ✓" : mOpen ? "Go ▶" : "🔒")));
    });
    if (lv.side) {
      var sideOpen = passed(w, lv);
      list.appendChild(el("button", {
        class: "mission-btn side" + (d.side ? " done" : "") + (sideOpen ? "" : " locked"), type: "button",
        "aria-disabled": String(!sideOpen),
        onclick: function () {
          if (!sideOpen) { toast("Finish " + needToClear(lv) + " missions to open the side quest."); return; }
          m.close(); runMission(w, lv, lv.side, true);
        }
      }, el("span", { class: "mnum" }, "💎"),
        el("span", { class: "mtitle" }, "Side quest: " + lv.side.title),
        el("span", { class: "mstate" }, d.side ? "Done ✓" : sideOpen ? "Bonus ▶" : "🔒")));
    }
    m = modal(el("div", null,
      el("div", { class: "level-head" },
        el("span", { class: "level-icon emoji" }, lv.icon),
        el("div", null, el("p", { class: "kicker" }, "World " + w.num + ": " + w.name), el("h2", null, lv.title))),
      starRow(starsFor(lv), lv.missions.length),
      el("p", { class: "small" }, needToClear(lv) < lv.missions.length
        ? "Finish " + needToClear(lv) + " missions to clear this level and unlock the next one. All " + lv.missions.length + " gets you ⭐⭐⭐."
        : "Finish all " + lv.missions.length + " missions to clear this level and unlock the next one."),
      list,
      el("div", { class: "row end" }, el("button", { class: "btn ghost", type: "button", onclick: function () { m.close(); } }, "Back to map"))));
  }

  function bossIntro(w, lv) {
    if (S.bosses[w.id] && !S.reviewDone[w.id]) { runReview(w); return; }
    var complete = S.bosses[w.id] && S.reviewDone[w.id];
    var m = modal(el("div", { class: "center" },
      el("div", { class: "boss-sprite emoji" }, lv.icon),
      el("h2", null, (complete ? "Rematch: " : "Boss battle: ") + (lv.bossName || lv.title)),
      el("p", null, "Every right answer knocks off some of its energy. Wrong answers just get blocked, so keep trying."),
      el("p", { class: "small" }, complete ? "You've already earned the badge: 🏅 " + w.ocn : "Beat it to earn the badge: 🏅 " + w.ocn),
      el("div", { class: "row center" },
        el("button", { class: "btn ghost", type: "button", onclick: function () { m.close(); } }, "Not yet"),
        complete ? el("button", { class: "btn yellow", type: "button", onclick: function () { m.close(); certificateScreen(w); } }, "📜 Certificate") : null,
        el("button", { class: "btn big pink", type: "button", onclick: function () { m.close(); runMission(w, lv, lv.missions[0], false); } }, "Fight! ⚔️"))));
  }

  /* ================= Mission player ================= */
  var ENGINES = {};

  function runMission(w, lv, ms, isSide) {
    var stage = el("div", { class: "stage" });
    var head = el("div", { class: "player-head" },
      el("button", { class: "btn ghost small", type: "button", onclick: function () { goMap(); if (!lv.boss) openLevel(w, lv); } }, "← Back"),
      el("div", { class: "ptitle" },
        el("p", { class: "kicker" }, isSide ? "💎 Side quest · World " + w.num : "World " + w.num + " · " + lv.title),
        el("h1", null, ms.title)),
      el("span", { class: "spacer" }),
      el("span", { class: "pill", title: "Difficulty" }, diff().icon + " " + diff().label));
    mount(el("main", { class: "player" + (ms.type === "boss" ? " boss-mode" : "") }, head, stage, footer()));
    var ctx = { world: w, level: lv, isSide: isSide };
    var done = function () {
      if (ms.type === "boss") bossBeaten(w, lv);
      else missionComplete(w, lv, ms, isSide);
    };
    (ENGINES[ms.type] || ENGINES.quiz)(stage, ms, done, ctx);
  }

  function missionComplete(w, lv, ms, isSide) {
    var d = levelData(lv.id);
    var wasCleared = isCleared(lv);
    var first = isSide ? !d.side : !d.missions[ms.id];
    if (isSide) d.side = true; else d.missions[ms.id] = true;
    save();
    var nowCleared = isCleared(lv);
    sfx("win");
    var nextM = lv.missions.filter(function (x) { return !d.missions[x.id]; })[0];
    var justCleared = !isSide && !wasCleared && nowCleared;
    var nextLv = w.levels[w.levels.indexOf(lv) + 1] || null;
    var nextIdx = w.levels.indexOf(lv) + 1;
    var unlockedNow = justCleared && nextLv && levelOpen(w, nextIdx);
    var buttons;
    if (unlockedNow) {
      buttons = [
        el("button", { class: "btn big lime", type: "button", onclick: function () { if (nextLv.boss) { goMap(); bossIntro(w, nextLv); } else { goMap(); openLevel(w, nextLv); } } }, (nextLv.boss ? "Face the boss ⚔️" : "Next level ▶")),
        nextM ? el("button", { class: "btn ghost", type: "button", onclick: function () { runMission(w, lv, nextM, false); } }, "Mission " + (lv.missions.indexOf(nextM) + 1) + " for ⭐⭐⭐") : null,
        el("button", { class: "btn ghost", type: "button", onclick: goMap }, "Back to map 🗺️")];
    } else {
      buttons = [
        nextM && !isSide ? el("button", { class: "btn big lime", type: "button", onclick: function () { runMission(w, lv, nextM, false); } }, "Next mission ▶") : null,
        el("button", { class: "btn " + (nextM && !isSide ? "ghost" : "big lime"), type: "button", onclick: goMap }, "Back to map 🗺️")];
    }
    mount(el("main", { class: "celebrate" },
      el("div", { class: "big-emoji pop emoji" }, isSide ? "💎" : "⭐"),
      el("h1", null, isSide ? "Side quest complete!" : "Mission complete!"),
      el("p", { class: "lead" }, isSide ? (first ? "You earned a gem for extra work." : "You did it again.") : (first ? "+1 star" : "You did it again. Nice.")),
      isSide ? null : starRow(starsFor(lv), lv.missions.length),
      justCleared ? el("div", { class: "banner good" }, "🎉 Level cleared!" +
        (unlockedNow ? " 🔓 " + (nextLv.boss ? "The boss is now open." : nextLv.title + " is now open.") : "") +
        (lv.side ? " The side quest is open too." : "")) : null,
      el("div", { class: "row center" }, buttons),
      footer()));
    confetti(45);
    var token = app.firstChild;
    if (justCleared) setTimeout(function () { if (app.firstChild === token) reflect(lv); }, 1100);
  }

  function reflect(lv) {
    var d = levelData(lv.id);
    var m;
    var feels = [{ v: 1, f: "😟", t: "Hard" }, { v: 2, f: "🙂", t: "OK" }, { v: 3, f: "😃", t: "Easy" }];
    var helps = ["More time", "More help", "Harder questions", "Nothing, it was good"];
    var row1 = el("div", { class: "scale-btns" });
    var row2 = el("div", { class: "chips" });
    feels.forEach(function (f) {
      row1.appendChild(el("button", { class: "face", type: "button", onclick: function (e) {
        d.reflect = d.reflect || {}; d.reflect.feel = f.v; save();
        row1.querySelectorAll(".face").forEach(function (b) { b.classList.remove("picked"); });
        e.currentTarget.classList.add("picked"); sfx("pop");
      } }, el("span", { class: "emoji" }, f.f), el("span", null, f.t)));
    });
    helps.forEach(function (h) {
      row2.appendChild(el("button", { class: "chip-toggle", type: "button", "aria-pressed": "false", onclick: function (e) {
        d.reflect = d.reflect || {}; d.reflect.help = h; save();
        row2.querySelectorAll(".chip-toggle").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        e.currentTarget.setAttribute("aria-pressed", "true"); sfx("pop");
      } }, h));
    });
    m = modal(el("div", null,
      el("h2", null, "Quick check-in"),
      el("div", { class: "scale-q" }, el("span", null, "How did that level feel?"), sayBtn("How did that level feel?")),
      row1,
      el("div", { class: "scale-q" }, el("span", null, "What would help next time?"), sayBtn("What would help next time?")),
      row2,
      el("div", { class: "row end" }, el("button", { class: "btn lime", type: "button", onclick: function () { m.close(); } }, "Done"))));
  }

  /* ---------- Mistakes: every wrong answer in a world is remembered for the fix-it round ---------- */
  var REF = new Map();
  C.worlds.forEach(function (w) {
    w.levels.forEach(function (lv) {
      var all = lv.missions.slice();
      if (lv.side) all.push(lv.side);
      all.forEach(function (ms) {
        (ms.questions || []).forEach(function (q, i) { REF.set(q, { w: w.id, key: "q|" + lv.id + "|" + ms.id + "|" + i }); });
        if (ms.type === "sort") (ms.cards || []).forEach(function (c) { REF.set(c, { w: w.id, key: "s|" + lv.id + "|" + ms.id + "|" + c.t }); });
        if (ms.type === "match") (ms.pairs || []).forEach(function (p) { REF.set(p, { w: w.id, key: "m|" + lv.id + "|" + ms.id + "|" + p.a }); });
      });
    });
  });
  function recordWrong(obj) {
    var r = REF.get(obj);
    if (!r) return;
    if (!S.mistakes[r.w]) S.mistakes[r.w] = {};
    S.mistakes[r.w][r.key] = (S.mistakes[r.w][r.key] || 0) + 1;
    save();
  }
  function clearWrong(obj) {
    var r = REF.get(obj);
    if (!r || !S.mistakes[r.w]) return;
    delete S.mistakes[r.w][r.key];
    save();
  }
  function findMission(w, lvId, msId) {
    var lv = w.levels.filter(function (l) { return l.id === lvId; })[0];
    if (!lv) return null;
    if (msId === "side") return lv.side || null;
    return lv.missions.filter(function (m) { return m.id === msId; })[0] || null;
  }
  // Up to 10 questions, the ones got wrong most often first, then shuffled
  function reviewQuestions(w) {
    var mk = S.mistakes[w.id] || {};
    var keys = Object.keys(mk).sort(function (a, b) { return mk[b] - mk[a]; }).slice(0, 10);
    var out = [];
    keys.forEach(function (key) {
      var p = key.split("|"), kind = p[0], rest = p.slice(3).join("|");
      var ms = findMission(w, p[1], p[2]);
      if (!ms) return;
      var q = null;
      if (kind === "q") {
        q = (ms.questions || [])[+rest] || null;
      } else if (kind === "s") {
        var card = (ms.cards || []).filter(function (c) { return c.t === rest; })[0];
        if (!card) return;
        var right = ms.buckets.filter(function (b) { return b.id === card.b; })[0];
        q = { q: "Where does " + card.t + " go?", pic: card.pic, a: right.pic + " " + right.label,
          w: ms.buckets.filter(function (b) { return b.id !== card.b; }).map(function (b) { return b.pic + " " + b.label; }), hint: ms.hint };
        REF.set(q, REF.get(card));
      } else if (kind === "m") {
        var pair = (ms.pairs || []).filter(function (x) { return x.a === rest; })[0];
        if (!pair) return;
        q = { q: (ms.ask || "What does {a} mean?").replace("{a}", pair.a), a: pair.b,
          w: shuffle(ms.pairs.filter(function (x) { return x !== pair; }).map(function (x) { return x.b; })).slice(0, 3), hint: ms.hint };
        REF.set(q, REF.get(pair));
      }
      if (q) out.push(q);
    });
    return shuffle(out);
  }
  function bossOf(w) { return w.levels.filter(function (l) { return l.boss; })[0]; }

  function bossBeaten(w, lv) {
    S.bosses[w.id] = true;
    save();
    var qs = reviewQuestions(w);
    if (S.reviewDone[w.id] || !qs.length) { S.reviewDone[w.id] = true; save(); worldComplete(w, !qs.length); return; }
    sfx("win");
    var nextW = C.worlds.filter(function (x) { return x.num === w.num + 1; })[0];
    mount(el("main", { class: "celebrate" },
      el("div", { class: "big-emoji pop emoji" }, "💥"),
      el("h1", null, "You beat " + (lv.bossName || "the boss") + "!"),
      el("div", { class: "banner good" }, "🛠️ One last step" + (nextW ? " before World " + nextW.num : "") + ": the fix-it round."),
      el("p", { class: "lead" }, "Answer the " + qs.length + (qs.length === 1 ? " question" : " questions") + " that tripped you up in this world. Get them right and you earn your badge."),
      el("div", { class: "row center" },
        el("button", { class: "btn big lime", type: "button", onclick: function () { runReview(w); } }, "Start the fix-it round 🛠️"),
        el("button", { class: "btn ghost", type: "button", onclick: goMap }, "Back to map 🗺️")),
      footer()));
    confetti(60);
  }

  function runReview(w) {
    var qs = reviewQuestions(w);
    if (!qs.length) { S.reviewDone[w.id] = true; save(); worldComplete(w, false); return; }
    var stage = el("div", { class: "stage" });
    mount(el("main", { class: "player" },
      el("div", { class: "player-head" },
        el("button", { class: "btn ghost small", type: "button", onclick: goMap }, "← Back"),
        el("div", { class: "ptitle" }, el("p", { class: "kicker" }, "🛠️ Fix-it round · World " + w.num), el("h1", null, "Questions that tripped you up")),
        el("span", { class: "spacer" }),
        el("span", { class: "pill", title: "Difficulty" }, diff().icon + " " + diff().label)),
      el("p", { class: "tip" }, "No pressure. Hints are on, and you can try again as often as you like."),
      stage, footer()));
    quizCore(stage, qs, { review: true, onDone: function () { S.reviewDone[w.id] = true; save(); worldComplete(w, false); } });
  }

  function worldComplete(w, perfect) {
    var first = (S.unlockedWorld || 0) < w.num + 1;
    S.unlockedWorld = Math.max(S.unlockedWorld || 0, w.num + 1);
    save();
    sfx("win");
    var nextW = C.worlds.filter(function (x) { return x.num === w.num + 1; })[0];
    mount(el("main", { class: "celebrate" },
      el("div", { class: "big-emoji pop emoji" }, "🏆"),
      el("h1", null, "World " + w.num + " complete!"),
      perfect ? el("div", { class: "banner good" }, "🌟 No mistakes to fix. Perfect!") : null,
      el("div", { class: "badge-card" },
        el("p", { class: "kicker" }, first ? "New badge" : "Badge"),
        el("h2", null, "🏅 " + w.ocn),
        el("p", null, "This is the name of a real OCN unit you could study at KS4. You've already had a go at it.")),
      nextW ? el("p", { class: "lead" }, nextW.levels.length ? "World " + nextW.num + ": " + nextW.name + " is now open!" : "World " + nextW.num + ": " + nextW.name + " opens soon. Your teacher will tell you when.") : null,
      el("div", { class: "row center" },
        el("button", { class: "btn big yellow", type: "button", onclick: function () { certificateScreen(w); } }, "📜 Get your certificate"),
        el("button", { class: "btn ghost", type: "button", onclick: goMap }, "Back to map 🗺️")),
      footer()));
    confetti(140);
  }

  /* ---------- Certificates: type a name, then download, save, print or email ---------- */
  function worldStars(w) {
    var t = 0;
    w.levels.forEach(function (lv) { t += starsFor(lv); });
    return t;
  }
  function drawCertificate(canvas, name, w) {
    var c = canvas.getContext("2d");
    var W = canvas.width, H = canvas.height;
    var font = '"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif';
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#140f33"; c.fillRect(0, 0, W, 34); c.fillRect(0, H - 34, W, 34); c.fillRect(0, 0, 34, H); c.fillRect(W - 34, 0, 34, H);
    c.strokeStyle = "#7CFF6B"; c.lineWidth = 10; c.strokeRect(58, 58, W - 116, H - 116);
    c.strokeStyle = "#5b50c8"; c.lineWidth = 3; c.strokeRect(80, 80, W - 160, H - 160);
    function arrow(x, y, s) {
      c.fillStyle = "#251c5c"; c.fillRect(x, y, 32 * s, 32 * s);
      c.fillStyle = "#7CFF6B";
      [[14, 4, 4, 4], [10, 8, 12, 4], [6, 12, 20, 4], [2, 16, 28, 4], [11, 20, 10, 8]].forEach(function (r) { c.fillRect(x + r[0] * s, y + r[1] * s, r[2] * s, r[3] * s); });
    }
    arrow(W / 2 - 64, 120, 4);
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillStyle = "#2f8a28"; c.font = "900 64px " + font; c.fillText("LEVEL UP", W / 2, 330);
    c.fillStyle = "#140f33"; c.font = "800 86px " + font; c.fillText("Certificate of Achievement", W / 2, 450);
    c.fillStyle = "#4b4390"; c.font = "500 40px " + font; c.fillText("This is to certify that", W / 2, 540);
    c.fillStyle = name ? "#140f33" : "#c9c3e8"; c.font = "800 104px " + font;
    c.fillText(name || "Your name", W / 2, 670, W - 300);
    c.fillStyle = "#5b50c8"; c.fillRect(W / 2 - 420, 700, 840, 4);
    c.fillStyle = "#4b4390"; c.font = "500 40px " + font; c.fillText("has completed", W / 2, 780);
    c.fillStyle = "#140f33"; c.font = "800 62px " + font; c.fillText("World " + w.num + ": " + w.name, W / 2, 860);
    c.fillStyle = "#4b4390"; c.font = "500 38px " + font;
    c.fillText("and earned the badge 🏅 " + w.ocn + "  ·  ⭐ " + worldStars(w) + " stars", W / 2, 935, W - 300);
    var date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    c.textAlign = "left"; c.fillStyle = "#140f33"; c.font = "600 34px " + font;
    c.fillText(date, 170, 1060); c.fillRect(170, 1075, 420, 3);
    c.fillStyle = "#4b4390"; c.font = "500 26px " + font; c.fillText("Date", 170, 1110);
    c.textAlign = "right"; c.fillStyle = "#140f33"; c.fillRect(W - 590, 1075, 420, 3);
    c.fillStyle = "#4b4390"; c.font = "500 26px " + font; c.fillText("Teacher's signature", W - 170, 1110);
    c.textAlign = "center"; c.font = "500 22px " + font; c.fillText("Level Up © 2026 Declan Duddy", W / 2, 1138);
  }

  function certificateScreen(w) {
    var touch = isTouch();
    var canvas = el("canvas", { class: "cert-canvas", width: "1754", height: "1240", role: "img", "aria-label": "Your certificate" });
    var input = el("input", { class: "type-input cert-name", type: "text", maxlength: "32", autocomplete: "off", spellcheck: "false", placeholder: "Type your name", "aria-label": "Your name" });
    var fb = feedbackEl();
    var steps = touch
      ? ["Download it.", "Find it in your Files or Downloads.", "Print it, or email it to yourself."]
      : ["Download it.", "Move it into your Level Up folder.", "Print it, or email it to yourself."];
    var ticks = steps.map(function () { return false; });
    var doneBtn = el("button", { class: "btn big lime", type: "button", disabled: true }, "✅ I did all 3");
    var list = el("ol", { class: "steps" });
    steps.forEach(function (s, k) {
      var li = el("li", null);
      var tick = el("button", { class: "tick", type: "button", "aria-pressed": "false", "aria-label": "Tick step " + (k + 1) });
      tick.addEventListener("click", function () {
        ticks[k] = !ticks[k];
        tick.setAttribute("aria-pressed", String(ticks[k])); tick.textContent = ticks[k] ? "✓" : "";
        li.classList.toggle("ticked", ticks[k]); sfx("pop");
        doneBtn.disabled = !ticks.every(Boolean);
      });
      add(li, [tick, el("span", { class: "step-text" }, s), sayBtn(s)]);
      list.appendChild(li);
    });
    function fileName() { return "Level Up certificate World " + w.num + ".png"; }
    function ready() {
      if (input.value.trim().length >= 2) return true;
      sfx("soft"); setFb(fb, "hint", "Type your name first."); input.focus();
      return false;
    }
    var dl = el("button", { class: "btn lime", type: "button" }, "⬇️ Download");
    dl.addEventListener("click", function () {
      if (!ready()) return;
      canvas.toBlob(function (blob) {
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = fileName();
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        sfx("good"); setFb(fb, "good", "Downloaded! Look for “" + fileName() + "” in your Downloads.");
      }, "image/png");
    });
    var pr = el("button", { class: "btn", type: "button" }, "🖨️ Print");
    pr.addEventListener("click", function () {
      if (!ready()) return;
      var wrap = el("div", { class: "cert-print-wrap" }, el("img", { src: canvas.toDataURL("image/png"), alt: "Certificate" }));
      document.body.appendChild(wrap);
      document.body.classList.add("printing-cert");
      var cleaned = false;
      function clean() { if (cleaned) return; cleaned = true; document.body.classList.remove("printing-cert"); wrap.remove(); }
      window.addEventListener("afterprint", clean, { once: true });
      setTimeout(function () { window.print(); setTimeout(clean, 1500); }, 150);
    });
    var em = el("a", { class: "btn yellow", href: "#" }, "📧 Email it to me");
    em.addEventListener("click", function (e) {
      if (!ready()) { e.preventDefault(); return; }
      em.href = "mailto:?subject=" + encodeURIComponent("My Level Up certificate: World " + w.num) +
        "&body=" + encodeURIComponent("I completed World " + w.num + ": " + w.name + " in Level Up and earned the " + w.ocn + " badge!\n\nRemember to attach the certificate file you downloaded: " + fileName());
      setFb(fb, "neutral", "Your email app should open. Send it to yourself and attach the certificate file.");
    });
    input.addEventListener("input", function () { drawCertificate(canvas, input.value.trim(), w); });
    doneBtn.addEventListener("click", function () {
      S.certs[w.id] = true; save(); sfx("win"); confetti(60);
      setFb(fb, "good", "📜 Certificate skills done! Downloading, saving and sharing are real ICT skills.");
      doneBtn.disabled = true;
    });
    mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "screen" },
      el("p", { class: "kicker" }, "📜 World " + w.num + " certificate"),
      el("h1", null, "Your certificate"),
      el("div", { class: "task-head" }, el("p", { class: "big-text" }, "1. Type your name. 2. Download it. 3. Save it, then print it or email it to yourself."),
        sayBtn("Type your name. Download it. Save it, then print it or email it to yourself.")),
      input,
      el("p", { class: "small center" }, "Your name isn't saved anywhere. It's only on the certificate."),
      el("div", { class: "cert-frame" }, canvas),
      el("div", { class: "row center" }, dl, pr, em),
      fb,
      el("h2", { class: "q-text" }, "Tick each one when you've done it"),
      list,
      el("div", { class: "row center" }, doneBtn, el("button", { class: "btn ghost", type: "button", onclick: goMap }, "Back to map 🗺️")),
      footer())));
    drawCertificate(canvas, "", w);
    setTimeout(function () { input.focus(); }, 60);
  }

  /* ---------- Quiz core (used by watch, quiz, boss and the Start Line) ---------- */
  function quizCore(root, qs, opts) {
    var i = 0;
    var dots = el("div", { class: "dots" });
    qs.forEach(function () { dots.appendChild(el("span", { class: "dot" })); });
    var card = el("div", { class: "q-card" });
    if (opts.header) root.appendChild(opts.header);
    root.appendChild(dots);
    root.appendChild(card);
    show();

    function show() {
      Array.prototype.forEach.call(dots.children, function (dt, k) { dt.className = "dot" + (k < i ? " on" : k === i ? " now" : ""); });
      var q = qs[i];
      card.innerHTML = "";
      var n = opts.baseline ? 4 : optionCount();
      var options = shuffle([q.a].concat(q.w.slice(0, n - 1)));
      var fb = feedbackEl();
      var wrap = el("div", { class: "options" + (options.length <= 2 ? " two" : "") });
      var finished = false;
      options.forEach(function (text) {
        var b = el("button", { class: "opt", type: "button" }, optionContent(text));
        b.addEventListener("click", function () {
          if (finished || b.disabled) return;
          if (opts.baseline) {
            finished = true;
            if (opts.record) opts.record(text === q.a);
            b.classList.add("picked"); sfx("pop");
            setFb(fb, "neutral", "Thanks! Next one...");
            setTimeout(advance, 650);
            return;
          }
          if (text === q.a) {
            finished = true;
            if (opts.review) clearWrong(q);
            b.classList.add("right"); sfx(opts.boss ? "hit" : "good");
            setFb(fb, "good", opts.boss ? "Hit! 💥 " + praise() : praise());
            if (opts.onRight) opts.onRight();
            wrap.querySelectorAll(".opt").forEach(function (x) { if (x !== b) x.disabled = true; });
            setTimeout(advance, 1100);
          } else {
            b.classList.add("wrong"); b.disabled = true; sfx("soft"); recordWrong(q);
            setFb(fb, "hint", (opts.boss ? "Blocked! " : "Not quite. ") + (q.hint ? "Hint: " + q.hint : "Try another one."));
            if (S.difficulty === "chilled" && q.hint) speak(q.hint);
          }
        });
        wrap.appendChild(b);
      });
      card.appendChild(el("div", { class: "q-top" },
        el("h2", { class: "q-text" }, q.q),
        sayBtn(function () { return q.q + ". " + options.map(stripEmoji).join(". "); })));
      if (q.pic) card.appendChild(el("div", { class: "q-pic emoji" }, q.pic));
      card.appendChild(wrap);
      card.appendChild(fb);
      if (S.autoRead) speak(q.q);
    }
    function advance() {
      i++;
      if (i >= qs.length) { dots.querySelectorAll(".dot").forEach(function (dt) { dt.className = "dot on"; }); opts.onDone(); }
      else show();
    }
  }

  ENGINES.quiz = function (root, ms, done) {
    quizCore(root, shuffle(pickQuestions(ms.questions)), { onDone: done });
  };

  ENGINES.boss = function (root, ms, done, ctx) {
    var qs = shuffle(pickQuestions(ms.questions)).slice(0, countFor(ms.counts, 99));
    var hp = qs.length, max = qs.length;
    var fill = el("i", { style: "width:100%" });
    var sprite = el("div", { class: "boss-sprite emoji" }, ctx.level.icon);
    var header = el("div", { class: "boss-head" }, sprite,
      el("div", { class: "boss-info" },
        el("p", { class: "kicker" }, ctx.level.bossName || "Boss"),
        el("div", { class: "hp" }, fill),
        el("p", { class: "small hp-text" }, "Energy " + hp + " / " + max)));
    quizCore(root, qs, {
      boss: true, header: header,
      onRight: function () {
        hp--;
        fill.style.width = (hp / max * 100) + "%";
        header.querySelector(".hp-text").textContent = "Energy " + hp + " / " + max;
        sprite.classList.remove("hit"); void sprite.offsetWidth; sprite.classList.add("hit");
      },
      onDone: function () { sprite.textContent = "💥"; setTimeout(done, 700); }
    });
  };

  ENGINES.watch = function (root, ms, done) {
    var i = 0;
    if (ms.video) {
      var vid = el("video", { class: "clip", src: ms.video, controls: true, playsinline: true, preload: "metadata" });
      var go = el("button", { class: "btn big lime", type: "button", onclick: startQuiz }, "Quiz time ▶");
      root.appendChild(el("div", { class: "story" }, el("p", { class: "kicker" }, "Watch and listen"), vid, el("div", { class: "row center" }, go)));
      return;
    }
    var wrap = el("div", { class: "story" });
    root.appendChild(wrap);
    showCard();
    function showCard() {
      wrap.innerHTML = "";
      var c = ms.cards[i];
      var dots = el("div", { class: "dots" });
      ms.cards.forEach(function (_, k) { dots.appendChild(el("span", { class: "dot" + (k < i ? " on" : k === i ? " now" : "") })); });
      var nextBtn = el("button", { class: "btn big lime", type: "button", onclick: function () { i++; if (i < ms.cards.length) showCard(); else startQuiz(); } },
        i < ms.cards.length - 1 ? "Next ▶" : "Quiz time ▶");
      wrap.appendChild(el("p", { class: "kicker" }, "Read or listen · card " + (i + 1) + " of " + ms.cards.length));
      wrap.appendChild(dots);
      wrap.appendChild(el("div", { class: "story-card" },
        el("div", { class: "story-pic emoji" }, c.pic),
        el("p", { class: "story-text" }, c.text),
        sayBtn(c.text)));
      wrap.appendChild(el("div", { class: "row center" },
        i > 0 ? el("button", { class: "btn ghost", type: "button", onclick: function () { i--; showCard(); } }, "◀ Back") : null,
        nextBtn));
      if (S.autoRead) speak(c.text);
      nextBtn.focus();
    }
    function startQuiz() {
      root.innerHTML = "";
      root.appendChild(el("p", { class: "kicker" }, "Quiz time"));
      quizCore(root, shuffle(pickQuestions(ms.questions)), { onDone: done });
    }
  };

  /* ---------- Drag helper (mouse, touch and pen) ---------- */
  function attachDrag(node, onDrop, onTap) {
    node.addEventListener("pointerdown", function (e) {
      if (node.classList.contains("placed") || (e.button && e.button > 0)) return;
      var sx = e.clientX, sy = e.clientY, ghost = null, over = null;
      function move(ev) {
        if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
          ghost = node.cloneNode(true);
          ghost.classList.add("drag-ghost");
          ghost.classList.remove("selected");
          document.body.appendChild(ghost);
          node.classList.add("lifted");
        }
        if (ghost) {
          ev.preventDefault();
          ghost.style.left = ev.clientX + "px";
          ghost.style.top = ev.clientY + "px";
          var t = document.elementFromPoint(ev.clientX, ev.clientY);
          var b = t && t.closest ? t.closest("[data-drop]") : null;
          if (over && over !== b) over.classList.remove("over");
          over = b;
          if (b) b.classList.add("over");
        }
      }
      function up() {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        if (ghost) {
          ghost.remove();
          node.classList.remove("lifted");
          node._dragged = true;
          setTimeout(function () { node._dragged = false; }, 50);
          if (over) { over.classList.remove("over"); onDrop(over.dataset.drop); }
        }
      }
      window.addEventListener("pointermove", move, { passive: false });
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    });
    node.addEventListener("click", function () { if (!node._dragged && onTap) onTap(); });
  }

  function pickBalanced(cards, buckets, n) {
    var groups = buckets.map(function (b) { return cards.filter(function (c) { return c.b === b.id; }); });
    var out = [], k = 0;
    while (out.length < n && groups.some(function (g) { return g.length; })) {
      var g = groups[k % groups.length];
      if (g.length) out.push(g.shift());
      k++;
    }
    return out;
  }

  ENGINES.sort = function (root, ms, done) {
    var cards = shuffle(pickBalanced(ms.cards, ms.buckets, countFor(ms.counts, ms.cards.length)));
    var left = cards.length, selected = null;
    var fb = feedbackEl();
    var tray = el("div", { class: "tray", "aria-label": "Cards to sort" });
    var buckets = el("div", { class: "buckets" + (ms.buckets.length === 3 ? " three" : "") });
    var zones = {};
    ms.buckets.forEach(function (b) {
      var zone = el("div", { class: "bucket-items" });
      var be = el("div", {
        class: "bucket", dataset: { drop: b.id }, role: "button", tabindex: "0", "aria-label": "Put it in " + b.label,
        onclick: function () { if (selected) place(selected, b.id); },
        onkeydown: function (e) { if ((e.key === "Enter" || e.key === " ") && selected) { e.preventDefault(); place(selected, b.id); } }
      }, el("div", { class: "bucket-head" }, el("span", { class: "emoji" }, b.pic),
        el("div", null, el("h3", null, b.label), b.sub ? el("p", { class: "sub" }, b.sub) : null)), zone);
      zones[b.id] = zone;
      buckets.appendChild(be);
    });
    cards.forEach(function (c) {
      var ce = el("button", { class: "chip-card", type: "button" }, el("span", { class: "emoji" }, c.pic), el("span", null, c.t));
      ce._b = c.b; ce._card = c;
      attachDrag(ce, function (id) { place(ce, id); }, function () { select(ce); });
      tray.appendChild(ce);
    });
    root.appendChild(el("div", { class: "task-head" }, el("h2", { class: "q-text" }, ms.prompt), sayBtn(ms.prompt)));
    root.appendChild(el("p", { class: "tip" }, "Drag each card into a box. Or tap a card, then tap the box."));
    root.appendChild(tray);
    root.appendChild(buckets);
    root.appendChild(fb);
    function select(ce) {
      if (ce.classList.contains("placed")) return;
      if (selected) selected.classList.remove("selected");
      selected = ce; ce.classList.add("selected"); sfx("pop");
    }
    function place(ce, id) {
      if (ce.classList.contains("placed")) return;
      ce.classList.remove("selected");
      if (selected === ce) selected = null;
      if (ce._b === id) {
        ce.classList.add("placed"); ce.tabIndex = -1; ce.setAttribute("aria-disabled", "true");
        zones[id].appendChild(ce);
        sfx("good"); setFb(fb, "good", praise());
        left--;
        if (left === 0) { tray.classList.add("empty"); setTimeout(done, 750); }
      } else {
        sfx("soft"); recordWrong(ce._card);
        ce.classList.remove("shake"); void ce.offsetWidth; ce.classList.add("shake");
        setFb(fb, "hint", "Not that box. " + (ms.hint ? "Hint: " + ms.hint : "Try again."));
      }
    }
  };

  function laptopSvg() {
    var keys = "";
    for (var r = 0; r < 3; r++) for (var c = 0; c < 14; c++) {
      keys += '<rect x="' + (134 + c * 27) + '" y="' + (301 + r * 12) + '" width="23" height="9" rx="2" fill="#6b6b95"/>';
    }
    return '<svg viewBox="0 0 640 400" class="laptop" role="img" aria-label="A laptop">' +
      '<rect x="120" y="14" width="400" height="262" rx="18" fill="#2a2a3d" stroke="#55557a" stroke-width="4"/>' +
      '<g class="part" data-part="screen"><rect x="140" y="44" width="360" height="216" rx="6" fill="#1f5f8b"/><path d="M150 54 L300 54 L190 250 L150 250 Z" fill="#ffffff" opacity=".07"/></g>' +
      '<g class="part" data-part="webcam"><circle cx="320" cy="29" r="24" fill="transparent"/><circle cx="320" cy="29" r="6" fill="#0d0d14" stroke="#8a8ab0" stroke-width="2"/></g>' +
      '<path d="M84 284 H556 L612 366 Q616 380 600 380 H40 Q24 380 28 366 Z" fill="#3b3b57" stroke="#55557a" stroke-width="4"/>' +
      '<g class="part" data-part="keyboard"><rect x="128" y="295" width="384" height="45" rx="6" fill="#26263a"/>' + keys + "</g>" +
      '<g class="part" data-part="trackpad"><rect x="266" y="346" width="108" height="27" rx="6" fill="#4d4d72" stroke="#7a7aa5" stroke-width="2"/></g>' +
      '<g class="part" data-part="power"><circle cx="538" cy="306" r="26" fill="transparent"/><circle cx="538" cy="306" r="8" fill="#26263a" stroke="#a0a0c8" stroke-width="2"/><path d="M538 301 V306" stroke="#a0a0c8" stroke-width="2"/></g>' +
      '<g class="part" data-part="usb"><rect x="22" y="334" width="76" height="46" fill="transparent"/><rect x="48" y="353" width="24" height="10" rx="2" fill="#0d0d14" stroke="#a0a0c8" stroke-width="2"/></g>' +
      "</svg>";
  }

  ENGINES.label = function (root, ms, done) {
    var order = shuffle(ms.targets.slice(0, countFor(ms.counts, ms.targets.length)));
    var i = 0, busy = false;
    var fb = feedbackEl();
    var prompt = el("h2", { class: "q-text" });
    var found = el("div", { class: "found-list", "aria-label": "Parts found" });
    var wrap = el("div", { class: "laptop-wrap", html: laptopSvg() });
    root.appendChild(el("div", { class: "task-head" }, prompt, sayBtn(function () { return prompt.textContent; })));
    root.appendChild(wrap);
    root.appendChild(found);
    root.appendChild(fb);
    wrap.querySelectorAll("[data-part]").forEach(function (p) {
      p.addEventListener("click", function () { tap(p.dataset.part, p); });
    });
    ask();
    function ask() { prompt.textContent = tapWord(true) + " the " + order[i].label.toUpperCase(); if (S.autoRead) speak(prompt.textContent); }
    function tap(part, node) {
      if (busy) return;
      var target = order[i];
      if (part === target.id) {
        busy = true;
        node.classList.add("found");
        found.appendChild(el("span", { class: "found-chip" }, "✅ " + target.label));
        sfx("good"); setFb(fb, "good", praise());
        i++;
        if (i >= order.length) setTimeout(done, 850);
        else setTimeout(function () { busy = false; ask(); }, 550);
      } else {
        var t = ms.targets.filter(function (x) { return x.id === part; })[0];
        sfx("soft");
        node.classList.remove("flash"); void node.getBoundingClientRect(); node.classList.add("flash");
        setFb(fb, "hint", t ? "That's the " + t.label.toLowerCase() + ". Find the " + target.label.toLowerCase() + "." : "Try again.");
      }
    }
  };

  ENGINES.match = function (root, ms, done) {
    var pairs = shuffle(ms.pairs).slice(0, countFor(ms.counts, ms.pairs.length));
    var leftCol = el("div", { class: "match-col" }), rightCol = el("div", { class: "match-col" });
    var picked = null, matched = 0;
    var fb = feedbackEl();
    shuffle(pairs).forEach(function (p) {
      var b = el("button", { class: "match-item" + (ms.mono ? " mono" : " term"), type: "button" }, p.a);
      b._p = p;
      b.addEventListener("click", function () {
        if (b.classList.contains("done")) return;
        leftCol.querySelectorAll(".selected").forEach(function (x) { x.classList.remove("selected"); });
        picked = b; b.classList.add("selected"); sfx("pop");
      });
      leftCol.appendChild(b);
    });
    shuffle(pairs).forEach(function (p) {
      var b = el("button", { class: "match-item", type: "button" }, optionContent(p.b));
      b.addEventListener("click", function () {
        if (b.classList.contains("done")) return;
        if (!picked) { setFb(fb, "hint", tapWord(true) + " one on the left first."); return; }
        if (picked._p === p) {
          picked.classList.remove("selected");
          picked.classList.add("done"); b.classList.add("done");
          picked.disabled = true; b.disabled = true;
          picked = null; matched++;
          sfx("good"); setFb(fb, "good", praise());
          if (matched === pairs.length) setTimeout(done, 750);
        } else {
          sfx("soft");
          b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
          recordWrong(picked._p);
          setFb(fb, "hint", "Not a match. " + (ms.hint ? "Hint: " + ms.hint : "Try again."));
        }
      });
      rightCol.appendChild(b);
    });
    root.appendChild(el("div", { class: "task-head" }, el("h2", { class: "q-text" }, ms.prompt), sayBtn(ms.prompt)));
    root.appendChild(el("p", { class: "tip" }, tapWord(true) + " one on the left, then its match on the right."));
    root.appendChild(el("div", { class: "match-grid" }, leftCol, rightCol));
    root.appendChild(fb);
  };

  /* Spot the red flags on a pretend page. Each part can be tapped; only some are red flags. */
  ENGINES.spot = function (root, ms, done) {
    var need = countFor(ms.counts, ms.flags.length);
    var found = {}, nFound = 0;
    var fb = feedbackEl();
    var counter = el("p", { class: "spot-count" });
    var finishRow = el("div", { class: "row center" });
    function setCount() { counter.textContent = "🚩 Red flags found: " + nFound + " of " + need; }
    var bar = el("div", { class: "mock-bar" }, el("span", { class: "mock-dots", "aria-hidden": "true" }, "● ● ●"));
    var body = el("div", { class: "mock-body" });
    ms.parts.forEach(function (p) {
      var b = el("button", { class: "mock-part mock-" + p.role, type: "button" }, p.text);
      b.addEventListener("click", function () {
        if (nFound >= need) return;
        if (p.flag) {
          if (found[p.flag]) { setFb(fb, "neutral", "You've already found that one."); return; }
          found[p.flag] = true; nFound++;
          b.classList.add("flagged");
          var f = ms.flags.filter(function (x) { return x.id === p.flag; })[0];
          sfx("good"); setFb(fb, "good", "🚩 " + f.label + ". " + f.why);
          setCount();
          if (nFound >= need) {
            finishRow.appendChild(el("div", { class: "banner good" }, "Great detective work! You'd never fall for this one."));
            finishRow.appendChild(el("button", { class: "btn big lime", type: "button", onclick: done }, "Finish ✅"));
          }
        } else {
          sfx("soft");
          b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
          setFb(fb, "hint", "That part looks normal. Keep looking.");
        }
      });
      (p.role === "url" ? bar : body).appendChild(b);
    });
    root.appendChild(el("div", { class: "task-head" }, el("h2", { class: "q-text" }, ms.prompt), sayBtn(ms.prompt)));
    root.appendChild(el("p", { class: "tip" }, "It's pretend, so it's safe to " + tapWord(false) + " anything. " + tapWord(true) + " the parts that look wrong."));
    root.appendChild(counter);
    root.appendChild(el("div", { class: "mock", role: "group", "aria-label": "Pretend web page" }, bar, body));
    root.appendChild(fb);
    root.appendChild(finishRow);
    setCount();
  };

  ENGINES.practical = function (root, ms, done) {
    var touch = isTouch();
    var steps = touch && ms.stepsTouch ? ms.stepsTouch : ms.steps;
    var intro = touch && ms.introTouch ? ms.introTouch : ms.intro;
    var ticks = steps.map(function () { return false; });
    var finishBtn = el("button", { class: "btn big lime", type: "button", disabled: true, onclick: done }, "✅ " + ms.done);
    var list = el("ol", { class: "steps" });
    steps.forEach(function (s, k) {
      var li = el("li", null);
      var tick = el("button", { class: "tick", type: "button", "aria-pressed": "false", "aria-label": "Tick step " + (k + 1) });
      tick.addEventListener("click", function () {
        ticks[k] = !ticks[k];
        tick.setAttribute("aria-pressed", String(ticks[k]));
        tick.textContent = ticks[k] ? "✓" : "";
        li.classList.toggle("ticked", ticks[k]);
        sfx("pop");
        finishBtn.disabled = !ticks.every(Boolean);
      });
      add(li, [tick, el("span", { class: "step-text" }, s), sayBtn(s)]);
      list.appendChild(li);
    });
    root.appendChild(el("div", { class: "task-head" }, el("h2", { class: "q-text" }, intro), sayBtn(intro)));
    root.appendChild(list);
    root.appendChild(el("div", { class: "row center" }, finishBtn));
    root.appendChild(el("p", { class: "tip" }, "Stuck? Put your hand up. Asking for help is a skill too."));
  };

  /* On-screen keyboard for phones and tablets. Ctrl is sticky: tap Ctrl, then the letter.
     Holding Ctrl with one finger and tapping the letter with another works too. */
  function virtualKeyboard(onCombo, onBare) {
    var ctrlOn = false, wasOn = false, usedWhileHeld = false;
    var ctrlKeys = [];
    var node = el("div", { class: "vk", role: "group", "aria-label": "On-screen keyboard" });
    function setCtrl(on) {
      ctrlOn = on;
      ctrlKeys.forEach(function (b) { b.classList.toggle("held", on); b.setAttribute("aria-pressed", String(on)); });
    }
    ["qwertyuiop", "asdfghjkl", "zxcvbnm"].forEach(function (row) {
      var rowEl = el("div", { class: "vk-row" });
      row.split("").forEach(function (ch) {
        var b = el("button", { class: "vk-key", type: "button", "aria-label": ch.toUpperCase() }, ch.toUpperCase());
        b.addEventListener("click", function () {
          b.classList.remove("tapped"); void b.offsetWidth; b.classList.add("tapped");
          if (ctrlOn) { usedWhileHeld = true; setCtrl(false); onCombo(ch); }
          else onBare(ch);
        });
        rowEl.appendChild(b);
      });
      node.appendChild(rowEl);
    });
    function makeCtrl() {
      var c = el("button", { class: "vk-key vk-ctrl", type: "button", "aria-pressed": "false" }, "Ctrl");
      c.addEventListener("pointerdown", function () { wasOn = ctrlOn; usedWhileHeld = false; if (!ctrlOn) { setCtrl(true); sfx("pop"); } });
      c.addEventListener("click", function (e) {
        if (e.detail === 0) { setCtrl(!ctrlOn); return; }
        if (wasOn || usedWhileHeld) setCtrl(false);
      });
      ctrlKeys.push(c);
      return c;
    }
    node.appendChild(el("div", { class: "vk-row" }, makeCtrl(), el("span", { class: "vk-key vk-space", "aria-hidden": "true" }), makeCtrl()));
    return { node: node, reset: function () { setCtrl(false); } };
  }

  ENGINES.keys = function (root, ms, done) {
    var rounds = shuffle(ms.rounds.slice(0, countFor(ms.counts, ms.rounds.length)));
    var i = 0, locked = false;
    var touch = isTouch();
    var fb = feedbackEl();
    var stage = el("div", { class: "keys-stage" });
    var intro = touch && ms.introTouch ? ms.introTouch : ms.intro;
    root.appendChild(el("div", { class: "task-head" }, el("p", { class: "big-text" }, intro), sayBtn(intro)));
    root.appendChild(stage);
    var vk = virtualKeyboard(function (k) { tryCombo(k); }, function () {
      sfx("soft"); setFb(fb, "hint", "Tap Ctrl first, then the letter.");
    });
    var vkWrap = el("div", { class: "vk-wrap" + (touch ? "" : " vk-hidden") }, vk.node);
    root.appendChild(vkWrap);
    if (!touch) {
      var vkToggle = el("button", { class: "linkbtn", type: "button" }, "No keyboard? Use the on-screen one");
      vkToggle.addEventListener("click", function () { vkWrap.classList.remove("vk-hidden"); vkToggle.remove(); });
      root.appendChild(vkToggle);
    }
    root.appendChild(fb);
    function tryCombo(k) {
      var r = rounds[i];
      if (!r || locked) return;
      if (k === r.key) {
        locked = true;
        var cap = stage.querySelector(".kbd.letter");
        if (cap) { cap.textContent = r.key.toUpperCase(); cap.classList.add("pressed"); }
        sfx("good"); setFb(fb, "good", praise() + " Ctrl + " + r.key.toUpperCase() + " is " + r.label + ".");
        i++;
        setTimeout(function () { locked = false; vk.reset(); if (i >= rounds.length) finish(); else show(); }, 800);
      } else {
        sfx("soft");
        setFb(fb, "hint", "That was Ctrl + " + k.toUpperCase() + ". For " + r.label + ", try again.");
      }
    }
    function onKey(e) {
      var k = (e.key || "").toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k.length === 1) { e.preventDefault(); tryCombo(k); }
    }
    function finish() { document.removeEventListener("keydown", onKey); done(); }
    document.addEventListener("keydown", onKey);
    onCleanup(function () { document.removeEventListener("keydown", onKey); });
    show();
    function show() {
      var r = rounds[i];
      stage.innerHTML = "";
      var hide = S.difficulty === "spicy";
      var letter = el("span", { class: "kbd letter" }, hide ? "?" : r.key.toUpperCase());
      var dots = el("div", { class: "dots" });
      rounds.forEach(function (_, k) { dots.appendChild(el("span", { class: "dot" + (k < i ? " on" : k === i ? " now" : "") })); });
      add(stage, [dots,
        el("h2", { class: "q-text center" }, "Press the shortcut for: ", el("span", { class: "hl" }, r.label)),
        el("div", { class: "keycaps" }, el("span", { class: "kbd" }, "Ctrl"), el("span", { class: "plus" }, "+"), letter),
        el("div", { class: "row center" },
          hide ? el("button", { class: "btn ghost small", type: "button", onclick: function (e) { letter.textContent = r.key.toUpperCase(); e.currentTarget.remove(); } }, "Show me the key") : null,
          el("button", { class: "btn ghost small", type: "button", onclick: function () { i++; setFb(fb, "neutral", "Skipped. Ask your teacher to show you that one."); if (i >= rounds.length) finish(); else show(); } }, "Skip this one"))]);
    }
  };

  /* ================= Warm-ups ================= */
  function warmupMenu() {
    var m = modal(el("div", null,
      el("h2", null, "🏃 Warm-ups"),
      el("p", { class: "small" }, "Quick games to start the lesson. Beat your personal best!"),
      el("div", { class: "warm-grid" },
        el("button", { class: "warm-card", type: "button", onclick: function () { m.close(); typingGame(); } },
          el("span", { class: "emoji big" }, "⌨️"), el("strong", null, "Fast Fingers"), el("span", { class: "small" }, "Best: " + (S.best.typing || 0) + " words")),
        el("button", { class: "warm-card", type: "button", onclick: function () { m.close(); targetGame(); } },
          el("span", { class: "emoji big" }, "🎯"), el("strong", null, "Target Hunt"), el("span", { class: "small" }, "Best: " + (S.best.targets ? S.best.targets + " seconds" : "none yet"))),
        el("button", { class: "warm-card", type: "button", onclick: function () { m.close(); wordGame(); } },
          el("span", { class: "emoji big" }, "🔤"), el("strong", null, "Word Up"), el("span", { class: "small" }, "Best streak: " + (S.best.words || 0) + " words"))),
      el("div", { class: "row end" }, el("button", { class: "btn ghost", type: "button", onclick: function () { m.close(); } }, "Close"))));
  }

  function typingGame() {
    var words = shuffle(C.typingWords[S.difficulty] || C.typingWords.normal);
    var wi = 0, score = 0, left = 30, started = false, over = false, timer = null;
    var wordEl = el("div", { class: "type-word mono", "aria-live": "polite" });
    var input = el("input", { class: "type-input", type: "text", autocomplete: "off", spellcheck: "false", "aria-label": "Type the word" });
    var info = el("div", { class: "type-info" });
    var fill = el("i", { style: "width:100%" });
    var result = el("div", null);
    mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "player" }, el("div", { class: "stage center" },
      el("h1", null, "⌨️ Fast Fingers"),
      el("p", { class: "lead" }, "Type each word as fast as you can. The clock starts when you type."),
      el("div", { class: "timebar" }, fill), wordEl, input, info, result), footer())));
    render();
    setTimeout(function () { input.focus(); }, 50);
    input.addEventListener("input", function () {
      if (over) return;
      if (!started) {
        started = true;
        timer = setInterval(function () {
          left--;
          fill.style.width = (left / 30 * 100) + "%";
          if (left <= 0) end();
          render();
        }, 1000);
        onCleanup(function () { clearInterval(timer); });
      }
      var w = words[wi % words.length];
      if (input.value.trim().toLowerCase() === w) {
        score++; wi++; input.value = ""; sfx("pop");
      }
      render();
    });
    input.addEventListener("keydown", function (e) {
      if ((e.key === " " || e.key === "Enter") && !over) {
        e.preventDefault();
        if (input.value.trim()) { input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake"); }
      }
    });
    function render() {
      var w = words[wi % words.length], typed = input.value.trim().toLowerCase();
      wordEl.innerHTML = "";
      for (var k = 0; k < w.length; k++) {
        var cls = k < typed.length ? (typed[k] === w[k] ? "ok" : "bad") : k === typed.length ? "next" : "";
        wordEl.appendChild(el("span", { class: cls }, w[k]));
      }
      info.textContent = "Words: " + score + "   ·   Time: " + Math.max(left, 0) + "s   ·   Best: " + (S.best.typing || 0);
    }
    function end() {
      over = true; clearInterval(timer); input.disabled = true;
      var pb = score > (S.best.typing || 0);
      if (pb) { S.best.typing = score; save(); sfx("win"); confetti(60); } else sfx("good");
      result.appendChild(el("div", { class: "banner good" }, pb ? "🏆 New personal best: " + score + " words!" : "You typed " + score + " words. Best: " + S.best.typing));
      result.appendChild(el("div", { class: "row center" },
        el("button", { class: "btn lime", type: "button", onclick: typingGame }, "Play again"),
        el("button", { class: "btn ghost", type: "button", onclick: goMap }, "Back to map")));
    }
  }

  function targetGame() {
    var total = 10, hits = 0, t0 = 0;
    var size = S.difficulty === "chilled" ? 92 : S.difficulty === "spicy" ? 54 : 72;
    var arena = el("div", { class: "arena big" });
    var info = el("div", { class: "type-info" }, "Hits: 0 / " + total);
    var result = el("div", null);
    var startBtn = el("button", { class: "btn big lime", type: "button" }, "Start 🎯");
    mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "player" }, el("div", { class: "stage center" },
      el("h1", null, "🎯 Target Hunt"),
      el("p", { class: "lead" }, tapWord(true) + " 10 targets as fast as you can."),
      info, arena, result), footer())));
    arena.appendChild(el("div", { class: "arena-start" }, startBtn));
    startBtn.addEventListener("click", function () { t0 = Date.now(); place(); });
    function place() {
      arena.innerHTML = "";
      var w = arena.clientWidth - size - 10, h = arena.clientHeight - size - 10;
      var b = el("button", { class: "target", type: "button", "aria-label": "Target",
        style: "left:" + (5 + Math.random() * Math.max(w, 10)) + "px;top:" + (5 + Math.random() * Math.max(h, 10)) + "px;width:" + size + "px;height:" + size + "px" });
      b.addEventListener("click", function () {
        hits++; sfx("pop");
        info.textContent = "Hits: " + hits + " / " + total;
        if (hits >= total) end(); else place();
      });
      arena.appendChild(b);
    }
    function end() {
      var secs = Math.round((Date.now() - t0) / 100) / 10;
      arena.innerHTML = "";
      arena.appendChild(el("p", { class: "arena-done" }, secs + " seconds"));
      var pb = !S.best.targets || secs < S.best.targets;
      if (pb) { S.best.targets = secs; save(); sfx("win"); confetti(60); } else sfx("good");
      result.appendChild(el("div", { class: "banner good" }, pb ? "🏆 New personal best: " + secs + " seconds!" : "Your time: " + secs + "s. Best: " + S.best.targets + "s"));
      result.appendChild(el("div", { class: "row center" },
        el("button", { class: "btn lime", type: "button", onclick: targetGame }, "Play again"),
        el("button", { class: "btn ghost", type: "button", onclick: goMap }, "Back to map")));
    }
  }

  /* Word Up: Wordle style. A clue and the first letter are given; pupils have 6 goes. */
  function scoreGuess(guess, word) {
    var res = [], counts = {}, i;
    for (i = 0; i < word.length; i++) {
      if (guess[i] === word[i]) res[i] = "correct";
      else { res[i] = "absent"; counts[word[i]] = (counts[word[i]] || 0) + 1; }
    }
    for (i = 0; i < word.length; i++) {
      if (res[i] !== "correct" && counts[guess[i]] > 0) { res[i] = "present"; counts[guess[i]]--; }
    }
    return res;
  }

  function wordGame() {
    var lens = S.difficulty === "chilled" ? [3, 4] : S.difficulty === "spicy" ? [5] : [4, 5];
    var pool = shuffle((C.wordUp || []).filter(function (x) { return lens.indexOf(x.w.length) >= 0; }));
    if (!pool.length) pool = shuffle(C.wordUp || []);
    var MAXG = 6, idx = 0, streak = 0, cur = null;
    var clue = el("p", { class: "wu-clue" });
    var starts = el("p", { class: "wu-starts" });
    var board = el("div", { class: "wu-board", "aria-live": "polite" });
    var info = el("div", { class: "type-info" });
    var fb = feedbackEl();
    var after = el("div", { class: "row center" });
    var keyEls = {};
    var kb = el("div", { class: "vk wu-kb", role: "group", "aria-label": "Letter keys" });
    ["qwertyuiop", "asdfghjkl", "zxcvbnm"].forEach(function (row, r) {
      var rowEl = el("div", { class: "vk-row" });
      if (r === 2) rowEl.appendChild(el("button", { class: "vk-key vk-wide", type: "button", "aria-label": "Check my word", onclick: submit }, "Enter"));
      row.split("").forEach(function (ch) {
        var b = el("button", { class: "vk-key", type: "button", "aria-label": ch.toUpperCase(), onclick: function () { typeLetter(ch); } }, ch.toUpperCase());
        keyEls[ch] = b;
        rowEl.appendChild(b);
      });
      if (r === 2) rowEl.appendChild(el("button", { class: "vk-key vk-wide", type: "button", "aria-label": "Delete a letter", onclick: backspace }, "⌫"));
      kb.appendChild(rowEl);
    });
    var hintBtn = el("button", { class: "btn ghost small", type: "button" }, "💡 Hint");
    hintBtn.addEventListener("click", function () {
      if (!cur || cur.over || cur.hinted) return;
      cur.hinted = true; hintBtn.disabled = true;
      var pos = 1;
      setFb(fb, "neutral", "Hint: letter " + (pos + 1) + " is " + cur.word[pos].toUpperCase() + ".");
    });
    mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "player" }, el("div", { class: "stage center" },
      el("h1", null, "🔤 Word Up"),
      el("p", { class: "lead wu-lead" }, "Read the clue and work out the IT word. You get 6 goes."),
      el("div", { class: "task-head wu-head" }, clue, sayBtn(function () { return cur ? cur.def : ""; })),
      starts, board, fb, after, kb,
      el("div", { class: "row center" }, S.difficulty === "spicy" ? null : hintBtn),
      el("p", { class: "wu-legend" }, "🟩 right letter, right place · 🟨 in the word, wrong place · ⬛ not in the word"),
      info), footer())));
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[a-z]$/i.test(e.key)) { e.preventDefault(); typeLetter(e.key.toLowerCase()); }
      else if (e.key === "Backspace") { e.preventDefault(); backspace(); }
      else if (e.key === "Enter") { e.preventDefault(); if (cur && cur.over) next(); else submit(); }
    }
    document.addEventListener("keydown", onKey);
    onCleanup(function () { document.removeEventListener("keydown", onKey); });
    next();

    function next() {
      var item = pool[idx % pool.length]; idx++;
      cur = { word: item.w.toLowerCase(), def: item.d, row: 0, guess: item.w[0].toLowerCase(), over: false, hinted: false };
      clue.textContent = item.d;
      starts.textContent = "Starts with " + item.w[0].toUpperCase() + " · " + item.w.length + " letters";
      board.innerHTML = "";
      for (var r = 0; r < MAXG; r++) {
        var row = el("div", { class: "wu-row" });
        for (var c = 0; c < cur.word.length; c++) row.appendChild(el("span", { class: "wu-tile" }));
        board.appendChild(row);
      }
      Object.keys(keyEls).forEach(function (k) { keyEls[k].classList.remove("correct", "present", "absent"); });
      after.innerHTML = ""; setFb(fb, "", "");
      hintBtn.disabled = false;
      draw();
      if (S.autoRead) speak(item.d);
    }
    function draw() {
      var row = board.children[cur.row];
      if (!row) return;
      Array.prototype.forEach.call(row.children, function (t, i) {
        t.textContent = cur.guess[i] ? cur.guess[i].toUpperCase() : "";
        t.className = "wu-tile" + (i === 0 ? " given" : cur.guess[i] ? " filled" : "");
      });
      updateInfo();
    }
    function updateInfo() { info.textContent = "Streak: " + streak + "   ·   Best streak: " + (S.best.words || 0); }
    function typeLetter(ch) {
      if (!cur || cur.over || cur.guess.length >= cur.word.length) return;
      cur.guess += ch; sfx("pop"); draw();
    }
    function backspace() {
      if (!cur || cur.over || cur.guess.length <= 1) return;
      cur.guess = cur.guess.slice(0, -1); draw();
    }
    function submit() {
      if (!cur || cur.over) return;
      if (cur.guess.length < cur.word.length) {
        sfx("soft");
        var row = board.children[cur.row];
        row.classList.remove("shake"); void row.offsetWidth; row.classList.add("shake");
        setFb(fb, "hint", "Fill every box first.");
        return;
      }
      var res = scoreGuess(cur.guess, cur.word);
      var tiles = board.children[cur.row].children;
      var names = { correct: "right place", present: "wrong place", absent: "not in the word" };
      res.forEach(function (st, i) {
        tiles[i].className = "wu-tile " + st;
        tiles[i].setAttribute("aria-label", cur.guess[i].toUpperCase() + ", " + names[st]);
        var k = keyEls[cur.guess[i]];
        if (k && !k.classList.contains("correct")) {
          if (st === "correct") { k.classList.remove("present", "absent"); k.classList.add("correct"); }
          else if (st === "present") { k.classList.remove("absent"); k.classList.add("present"); }
          else if (!k.classList.contains("present")) k.classList.add("absent");
        }
      });
      if (cur.guess === cur.word) {
        cur.over = true; streak++;
        var pb = streak > (S.best.words || 0);
        if (pb) { S.best.words = streak; save(); }
        sfx("win"); confetti(35);
        setFb(fb, "good", "✅ You got it: " + cur.word.toUpperCase() + "!" + (pb ? " 🏆 New best streak: " + streak : ""));
        endWord();
      } else if (cur.row >= MAXG - 1) {
        cur.over = true; streak = 0;
        sfx("soft");
        setFb(fb, "hint", "The word was " + cur.word.toUpperCase() + ". You'll get the next one.");
        endWord();
      } else {
        sfx("soft");
        cur.row++; cur.guess = cur.word[0];
        setFb(fb, "", "");
        draw();
      }
    }
    function endWord() {
      updateInfo();
      after.innerHTML = "";
      after.appendChild(el("button", { class: "btn lime", type: "button", onclick: next }, "Next word ▶"));
      after.appendChild(el("button", { class: "btn ghost", type: "button", onclick: goMap }, "Back to map"));
    }
  }

  /* ================= Settings, codes and teacher menu ================= */
  function settings() {
    var m;
    var ch = character();
    function toggle(label, key) {
      var b = el("button", { class: "switch", type: "button", role: "switch", "aria-checked": String(!!S[key]) }, S[key] ? "On" : "Off");
      b.addEventListener("click", function () {
        S[key] = !S[key]; save();
        b.setAttribute("aria-checked", String(S[key])); b.textContent = S[key] ? "On" : "Off";
        sfx("pop");
      });
      return el("div", { class: "set-row" }, el("span", null, label), b);
    }
    m = modal(el("div", null,
      el("h2", null, "⚙️ Settings"),
      el("div", { class: "set-row" },
        el("span", null, "Character: ", el("span", { class: "emoji" }, ch ? ch.emoji : "?"), " ", ch ? ch.name : ""),
        el("button", { class: "btn small", type: "button", onclick: function () { m.close(); chooseCharacter(true); } }, "Change")),
      el("p", { class: "set-label" }, "Difficulty"),
      difficultyPicker(function () { save(); }),
      toggle("Sound effects", "sound"),
      toggle("Read everything out loud", "autoRead"),
      installRow(),
      el("div", { class: "set-row" },
        el("span", null, "New laptop? Use your world code"),
        el("button", { class: "btn small", type: "button", onclick: function () { m.close(); codeEntry(); } }, "Enter code")),
      el("div", { class: "set-row" },
        el("span", null, "Teachers only"),
        el("button", { class: "btn small ghost", type: "button", onclick: function () { m.close(); teacherGate(); } }, "Teacher menu")),
      canSave ? null : el("p", { class: "warn" }, "This laptop can't save progress."),
      el("p", { class: "small" }, el("a", { href: "test/" }, "Laptop check"), " · Level Up © 2026 Declan Duddy"),
      el("div", { class: "row end" }, el("button", { class: "btn lime", type: "button", onclick: function () { m.close(); if (S.character) goMap(); } }, "Done"))), { onClose: function () {} });
  }

  function codeEntry() {
    var picked = [];
    var slots = el("div", { class: "slots" }, el("span", { class: "slot" }), el("span", { class: "slot" }), el("span", { class: "slot" }));
    var fb = feedbackEl();
    var pad = el("div", { class: "code-pad" });
    C.codePictures.forEach(function (p) {
      pad.appendChild(el("button", { class: "code-btn emoji", type: "button", "aria-label": C.codeNames[p] || p, onclick: function () { addPic(p); } }, p));
    });
    mount(el("main", { class: "screen center" },
      el("h1", null, "Enter your world code"),
      el("p", { class: "lead" }, "Your teacher has a 3 picture code for each world. Tap the pictures in order."),
      slots, pad, fb,
      el("div", { class: "row center" },
        el("button", { class: "btn ghost", type: "button", onclick: function () { picked = []; draw(); } }, "Clear"),
        el("button", { class: "btn ghost", type: "button", onclick: function () { if (S.character) goMap(); else welcome(); } }, "Back")),
      footer()));
    function draw() { Array.prototype.forEach.call(slots.children, function (s, k) { s.textContent = picked[k] || ""; }); }
    function addPic(p) {
      if (picked.length >= 3) return;
      picked.push(p); draw(); sfx("pop");
      if (picked.length === 3) check();
    }
    function check() {
      var code = picked.join("");
      var w = C.worlds.filter(function (x) { return x.code.join("") === code; })[0];
      if (w) {
        moveTo(w, 0);
        save(); sfx("win");
        setFb(fb, "good", "Welcome back! World " + w.num + " is unlocked.");
        setTimeout(function () { if (S.character) goMap(); else chooseCharacter(false); }, 1100);
      } else if (code === C.ks4Code.join("")) {
        S.ks4 = true; save(); sfx("win");
        setFb(fb, "good", "Secret world unlocked! 🔓");
        setTimeout(function () { if (S.character) goMap(); else chooseCharacter(false); }, 1100);
      } else {
        sfx("soft");
        slots.classList.remove("shake"); void slots.offsetWidth; slots.classList.add("shake");
        setFb(fb, "hint", "That code doesn't match a world. Check with your teacher and try again.");
        setTimeout(function () { picked = []; draw(); }, 900);
      }
    }
  }

  function teacherGate() {
    var entered = "";
    var dots = el("div", { class: "pin-dots", "aria-live": "polite" });
    var pad = el("div", { class: "pin-pad" });
    var m;
    function draw() { dots.textContent = "●".repeat(entered.length) + "○".repeat(4 - entered.length); }
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].forEach(function (k) {
      if (!k) { pad.appendChild(el("span", null)); return; }
      pad.appendChild(el("button", { class: "pin-key", type: "button", onclick: function () {
        if (k === "⌫") entered = entered.slice(0, -1);
        else if (entered.length < 4) entered += k;
        draw();
        if (entered.length === 4) {
          if (entered === TEACHER_PIN) { m.close(); teacherMenu(); }
          else { sfx("soft"); dots.classList.remove("shake"); void dots.offsetWidth; dots.classList.add("shake"); entered = ""; setTimeout(draw, 400); }
        }
      } }, k));
    });
    draw();
    m = modal(el("div", { class: "center" }, el("h2", null, "🔐 Teacher menu"), el("p", { class: "small" }, "Enter the 4 digit PIN from the teacher page."), dots, pad,
      el("div", { class: "row center" }, el("button", { class: "btn ghost", type: "button", onclick: function () { m.close(); } }, "Cancel"))));
  }

  function teacherMenu() {
    var m;
    var confirmReset = false;
    function act(label, fn) {
      return el("button", { class: "btn small", type: "button", onclick: function () { fn(); save(); toast(label + " ✓"); } }, label);
    }
    var moveBtns = [];
    C.worlds.forEach(function (w) {
      if (!w.levels.length) {
        moveBtns.push(act("Open World " + w.num, function () { moveTo(w, 0); }));
        return;
      }
      w.levels.forEach(function (lv, idx) {
        moveBtns.push(act("W" + w.num + " · " + lv.title, function () { moveTo(w, idx); }));
      });
    });
    var lockBtn = el("button", { class: "btn small", type: "button" }, S.teacherOpen ? "Lock levels in order again" : "Unlock every level");
    lockBtn.addEventListener("click", function () {
      S.teacherOpen = !S.teacherOpen; save();
      lockBtn.textContent = S.teacherOpen ? "Lock levels in order again" : "Unlock every level";
      toast(S.teacherOpen ? "Every level is open on this laptop" : "Levels unlock in order again");
    });
    var resetBtn = el("button", { class: "btn small pink", type: "button" }, "Reset this laptop");
    resetBtn.addEventListener("click", function () {
      if (!confirmReset) { confirmReset = true; resetBtn.textContent = "Tap again to wipe everything"; return; }
      try { localStorage.removeItem(STORE_KEY); } catch (e) {}
      S = defaultState(); m.close(); welcome(); toast("Laptop reset");
    });
    m = modal(el("div", null,
      el("h2", null, "🧑‍🏫 Teacher menu"),
      el("p", { class: "set-label" }, "Move this pupil to a level"),
      el("p", { class: "small" }, "To put a pupil back where they were after changing laptop or losing progress. Earlier levels count as passed, with no stars."),
      el("div", { class: "row wrap" }, moveBtns),
      el("p", { class: "set-label" }, "Locks"),
      el("div", { class: "row wrap" },
        lockBtn,
        act("Open the KS4 secret world", function () { S.ks4 = true; })),
      el("p", { class: "set-label" }, "Start Line"),
      el("div", { class: "row wrap" },
        el("button", { class: "btn small", type: "button", onclick: function () { if (S.startLine && !S.startLine.skipped) { m.close(); startLineReview(); } else toast("No Start Line results on this laptop"); } }, "Show results"),
        act("Mark as done", function () { if (!startDone()) S.startLine = { done: true, skipped: true, date: new Date().toISOString() }; S.unlockedWorld = Math.max(S.unlockedWorld || 0, 1); })),
      el("p", { class: "set-label" }, "Careful"),
      el("div", { class: "row wrap" }, resetBtn),
      el("div", { class: "row end" }, el("button", { class: "btn lime", type: "button", onclick: function () { m.close(); if (S.character) goMap(); } }, "Done"))), { wide: true });
  }

  function ks4Screen() {
    var cards = el("div", { class: "unit-grid" });
    C.ks4.units.forEach(function (u) {
      var tried = u.world && S.bosses[u.world];
      cards.appendChild(el("div", { class: "unit" + (tried ? " tried" : "") },
        el("span", { class: "emoji big" }, u.pic), el("strong", null, u.name),
        el("span", { class: "small" }, tried ? "✅ You've tried this" : u.world ? "In Level Up" : "New at KS4")));
    });
    mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "screen" },
      el("p", { class: "kicker" }, "🎓 Secret world"),
      el("h1", null, C.ks4.title),
      el("p", { class: "lead" }, C.ks4.intro),
      cards,
      el("div", { class: "row center" }, el("button", { class: "btn big lime", type: "button", onclick: goMap }, "Back to map 🗺️")),
      footer())));
  }

  /* ================= Install as an app ================= */
  var installPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installPrompt = e; });
  window.addEventListener("appinstalled", function () { installPrompt = null; toast("Level Up is installed! Look for its icon. 🎉"); });
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
  function installRow() {
    if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) {
      return el("div", { class: "set-row" }, el("span", null, "Level Up is running as an app ✅"));
    }
    if (!installPrompt) return null;
    return el("div", { class: "set-row" },
      el("span", null, "Install Level Up as an app"),
      el("button", { class: "btn small lime", type: "button", onclick: function () {
        var p = installPrompt;
        installPrompt = null;
        p.prompt();
      } }, "Install"));
  }

  /* ================= Go ================= */
  window.LevelUp = { state: function () { return S; } };
  if (!S.character) welcome(); else goMap();
})();
