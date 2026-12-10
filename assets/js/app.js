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
      teacherOpen: false, skipped: {}, mistakes: {}, reviewDone: {}, certs: {}, career: {}, ks4done: {}, ks4plan: [], best: { typing: 0, targets: 0, words: 0, robot: 0 },
      rate: {}, time: {}, bigText: false
    };
  }
  function loadState() {
    var s = defaultState();
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var saved = JSON.parse(raw);
        for (var k in saved) s[k] = saved[k];
        s.best = Object.assign({ typing: 0, targets: 0, words: 0, robot: 0 }, saved.best || {});
        ["mistakes", "reviewDone", "certs", "skipped", "career", "ks4done", "rate", "time"].forEach(function (k) { if (!s[k] || typeof s[k] !== "object") s[k] = {}; });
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
    var n = counts[S.difficulty] || (S.difficulty === "elite" ? max : counts.normal) || max;
    return Math.min(n, max);
  }
  function hardMode() { return S.difficulty === "spicy" || S.difficulty === "elite"; }
  function optionCount() { return S.difficulty === "chilled" ? 2 : hardMode() ? 4 : 3; }
  function pickQuestions(qs, n) {
    var pool = qs.filter(function (q) { return !q.spicy || hardMode(); });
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
  // Bigger text: scales the reading text (not the big emoji) by 20%
  function applyBigText() { document.documentElement.classList.toggle("bigger-text", !!S.bigText); }

  /* ================= Time on task (teacher menu only) ================= */
  // Counts active time on each mission. The clock pauses when Level Up is in the
  // background, or nobody has touched anything for 90 seconds (unless a clip is playing).
  var IDLE_MS = 90000, lastActive = Date.now(), clock = null;
  ["pointerdown", "keydown", "wheel", "touchstart", "input"].forEach(function (ev) {
    window.addEventListener(ev, function () { lastActive = Date.now(); }, { passive: true, capture: true });
  });
  function timeOn(key) {
    if (clock) clock.stop();
    if (!S.time) S.time = {};
    var rec = S.time[key];
    if (!rec || typeof rec !== "object") rec = S.time[key] = { s: 0, n: 0 };
    rec.s = +rec.s || 0; rec.n = (+rec.n || 0) + 1; rec.last = new Date().toISOString();
    lastActive = Date.now();
    var unsaved = 0;
    var iv = setInterval(function () {
      var playing = Array.prototype.some.call(document.querySelectorAll("video"), function (v) { return !v.paused && !v.ended; });
      if (document.visibilityState !== "hidden" && (playing || Date.now() - lastActive < IDLE_MS)) {
        rec.s++;
        if (++unsaved >= 15) { unsaved = 0; save(); }
      }
    }, 1000);
    var me = { stop: function () { clearInterval(iv); if (clock === me) clock = null; save(); } };
    clock = me;
    onCleanup(me.stop);
  }
  function fmtTime(sec) {
    sec = Math.round(sec || 0);
    if (sec < 60) return sec + "s";
    var mins = Math.floor(sec / 60);
    if (mins < 60) return mins + "m " + ("0" + (sec % 60)).slice(-2) + "s";
    return Math.floor(mins / 60) + "h " + ("0" + (mins % 60)).slice(-2) + "m";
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
    return { watch: "👀", quiz: "❓", sort: "🗂️", label: "🏷️", match: "🔗", practical: "🛠️", keys: "⌨️", boss: "⚔️", spot: "🚩",
      edit: "📸", poster: "🖼️", order: "🔢", sheet: "📊", code: "🤖", train: "🧠", plan: "📋" }[t] || "▶";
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
  function nextMissionOf(lv) {
    var d = S.levels[lv.id];
    return lv.missions.filter(function (m) { return !(d && d.missions && d.missions[m.id]); })[0] || null;
  }
  function hasProgress(lv) {
    var d = S.levels[lv.id];
    return !!d && (!!d.side || Object.keys(d.missions || {}).some(function (k) { return d.missions[k]; }));
  }
  function nextUp() {
    if (!startDone()) return { kind: "start" };
    for (var i = 0; i < C.worlds.length; i++) {
      var w = C.worlds[i];
      if (!worldOpen(w) || w.status !== "open") break;
      for (var j = 0; j < w.levels.length; j++) {
        var lv = w.levels[j];
        if (passed(w, lv)) continue;
        // Finish the last level's missions first, unless the pupil has already started this one
        var prev = w.levels[j - 1];
        if (prev && !prev.boss && !(S.skipped && S.skipped[prev.id]) && nextMissionOf(prev) && !hasProgress(lv)) {
          return { kind: "level", w: w, lv: prev, m: nextMissionOf(prev) };
        }
        return { kind: "level", w: w, lv: lv, m: nextMissionOf(lv) };
      }
      if (S.bosses[w.id] && !S.reviewDone[w.id]) return { kind: "review", w: w };
    }
    return null;
  }

  /* ================= Top bar ================= */
  function topbar() {
    var ch = character();
    return el("header", { class: "topbar" },
      el("button", { class: "brand", type: "button", "aria-label": "Level Up: back to the map", onclick: goMap },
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
  var SL_MODE = "start";
  function slFrame(part, title, kids) {
    return el("main", { class: "screen sl" },
      el("p", { class: "kicker" }, (SL_MODE === "finish" ? "🏆 Finish Line" : "🏁 Start Line") + " · Part " + part + " of 3"),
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
    SL_MODE = "start";
    var R = { skills: 0, skillDetail: {}, knowledge: 0, conf: {}, putOff: [] };
    var steps = [slTargets, slDrag, slType, slDouble, slScroll, slKnowledge, slConfidence, slPutOff, slResults];
    var i = -1;
    function next() { i++; steps[i](R, next); }
    next();
  }

  /* ---------- Finish Line: the Start Line again at the end of term ---------- */
  function finishDone() { return !!(S.finishLine && S.finishLine.done); }
  function finishLineIntro() {
    mount(el("main", { class: "screen sl" },
      el("p", { class: "kicker" }, "🏆 Finish Line"),
      el("h1", null, "The Finish Line"),
      el("div", { class: "panel" },
        el("p", { class: "big-text" }, "It's the end of term! Do the 3 quick parts from the Start Line again and see how far you've come."),
        sayBtn("It's the end of term! Do the 3 quick parts from the Start Line again and see how far you've come.")),
      el("div", { class: "parts" },
        el("div", { class: "part-card" }, el("span", { class: "emoji" }, "🖱️"), el("h3", null, "1. Show me"), el("p", null, "5 quick skills")),
        el("div", { class: "part-card" }, el("span", { class: "emoji" }, "💬"), el("h3", null, "2. Tell me"), el("p", null, "8 tap questions")),
        el("div", { class: "part-card" }, el("span", { class: "emoji" }, "🙂"), el("h3", null, "3. About me"), el("p", null, "No right answers"))),
      el("div", { class: "row center" },
        el("button", { class: "btn big lime", type: "button", onclick: runFinishLine }, "Let's go ▶"),
        el("button", { class: "btn ghost", type: "button", onclick: goMap }, "Back to map 🗺️")),
      footer()));
  }
  function runFinishLine() {
    SL_MODE = "finish";
    var R = { skills: 0, skillDetail: {}, knowledge: 0, conf: {}, putOff: [] };
    var steps = [slTargets, slDrag, slType, slDouble, slScroll, slKnowledge, slConfidence, flResults];
    var i = -1;
    function next() { i++; steps[i](R, next); }
    next();
  }
  function finishCard(fl, sl) {
    var faces = { 1: "😟", 2: "🙂", 3: "😃" };
    var had = sl && sl.done && !sl.skipped;
    function then(v) { return had ? " (was " + v + ")" : ""; }
    var conf = C.startLine.confidence.map(function (c) {
      return el("li", null, c.q + " " + (faces[(fl.conf || {})[c.id]] || "–") + (had && (sl.conf || {})[c.id] ? " (was " + faces[sl.conf[c.id]] + ")" : ""));
    });
    var dist = had ? fl.total - sl.total : null;
    return el("div", { class: "summary-card" },
      el("h3", null, "For your teacher"),
      el("div", { class: "sum-grid" },
        el("div", { class: "sum" }, el("span", { class: "sum-n" }, String(fl.skills)), el("span", null, "Skills out of 5" + then(sl && sl.skills))),
        el("div", { class: "sum" }, el("span", { class: "sum-n" }, String(fl.knowledge)), el("span", null, "Knowledge out of 8" + then(sl && sl.knowledge))),
        el("div", { class: "sum" }, el("span", { class: "sum-n" }, String(fl.total)), el("span", null, "Total out of 13" + then(sl && sl.total)))),
      el("ul", { class: "sum-list" }, conf),
      dist !== null ? el("p", { class: "small" }, "Distance travelled: " + (dist > 0 ? "+" : "") + dist) : null,
      el("p", { class: "small" }, "Done " + new Date(fl.date).toLocaleDateString("en-GB") + (fl.touch ? " on a touch screen." : " on a laptop.")));
  }
  function flResults(R) {
    SL_MODE = "start";
    var total = R.skills + R.knowledge;
    S.finishLine = { done: true, date: new Date().toISOString(), skills: R.skills, knowledge: R.knowledge, total: total, touch: isTouch(), skillDetail: R.skillDetail, conf: R.conf };
    save(); sfx("win");
    var sl = S.startLine, had = sl && sl.done && !sl.skipped;
    var up = had && total > sl.total;
    mount(el("main", { class: "screen sl" },
      el("p", { class: "kicker" }, "🏆 Finish Line"),
      el("h1", null, up ? "Look how far you've come!" : "Finish Line done!"),
      el("div", { class: "banner good" }, had
        ? "Start Line: " + sl.total + " out of 13 → Finish Line: " + total + " out of 13" + (up ? " (+" + (total - sl.total) + ") 🚀" : "")
        : "You scored " + total + " out of 13. Well done for finishing the term!"),
      finishCard(S.finishLine, sl),
      el("div", { class: "row center" }, el("button", { class: "btn big lime", type: "button", onclick: goMap }, "Go to the map 🗺️")),
      progressBtn(),
      footer()));
    confetti(up ? 140 : 70);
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
      progressBtn(),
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
    var nu = S.finishOpen && startDone() && !finishDone() ? { kind: "finish" } : nextUp();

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
          complete ? el("button", { class: "cert-btn", type: "button", onclick: function () { certificateScreen(w); } }, "📜 Certificate" + (S.certs[w.id] ? " ✓" : "")) : null,
          open && w.career ? el("button", { class: "cert-btn career-btn" + (careerOpen(w) ? "" : " locked"), type: "button",
            onclick: function () { if (careerOpen(w)) careerScreen(w); else toast("💼 Beat the boss to open Career Mode."); }
          }, "💼 Career Mode" + (S.career[w.id] && S.career[w.id].done ? " ✓" : careerOpen(w) ? "" : " 🔒")) : null)));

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
        el("p", { class: "world-intro" }, S.ks4 ? "4 tasters and a KS4 Ready certificate." : "Opens at the end of term.")),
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
        el("p", { class: "kicker" }, "Next up" + (nu && nu.kind === "level" && nu.m && !nu.lv.boss ? " · Mission " + (nu.lv.missions.indexOf(nu.m) + 1) : "")),
        el("h1", null, nu ? (nu.kind === "start" ? "The Start Line" : nu.kind === "finish" ? "The Finish Line 🏆" : nu.kind === "review" ? "Fix-it round 🛠️" : nu.lv.title) : "You're all caught up! 🎉"),
        startDone() ? el("div", { class: "hero-links" },
          el("button", { class: "linkish", type: "button", onclick: myLearning }, "🧠 My learning"),
          el("button", { class: "linkish", type: "button", onclick: progressScreen }, "📤 Send my progress to my teacher")) : null),
      nu ? el("button", {
        class: "btn big lime", type: "button",
        onclick: function () { if (nu.kind === "start") startLineIntro(); else if (nu.kind === "finish") finishLineIntro(); else if (nu.kind === "review") runReview(nu.w); else openLevel(nu.w, nu.lv); }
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
    timeOn(lv.id + "|" + (isSide ? "side" : ms.id));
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
    var nextOpen = !!nextLv && levelOpen(w, nextIdx);
    var unlockedNow = justCleared && nextOpen;
    function goNextLevel() { goMap(); if (nextLv.boss) bossIntro(w, nextLv); else openLevel(w, nextLv); }
    var primary = nextM
      ? el("button", { class: "btn big lime", type: "button", onclick: function () { runMission(w, lv, nextM, false); } }, "Next mission ▶")
      : nextOpen ? el("button", { class: "btn big lime", type: "button", onclick: goNextLevel }, nextLv.boss ? "Face the boss ⚔️" : "Next level ▶") : null;
    var sideBtn = !nextM && !isSide && lv.side && !d.side && passed(w, lv)
      ? el("button", { class: "btn", type: "button", onclick: function () { runMission(w, lv, lv.side, true); } }, "💎 Side quest") : null;
    var buttons = [primary, sideBtn, el("button", { class: "btn " + (primary ? "ghost" : "big lime"), type: "button", onclick: goMap }, "Back to map 🗺️")];
    mount(el("main", { class: "celebrate" },
      el("div", { class: "big-emoji pop emoji" }, isSide ? "💎" : "⭐"),
      el("h1", null, isSide ? "Side quest complete!" : "Mission complete!"),
      el("p", { class: "lead" }, isSide ? (first ? "You earned a gem for extra work." : "You did it again.") : (first ? "+1 star" : "You did it again. Nice.")),
      isSide ? null : starRow(starsFor(lv), lv.missions.length),
      justCleared ? el("div", { class: "banner good" }, "🎉 Level cleared!" +
        (unlockedNow ? " 🔓 " + (nextLv.boss ? "The boss is now open." : nextLv.title + " is now open.") : "") +
        (lv.side ? " The side quest is open too." : "") +
        (nextM ? " Do Mission " + (lv.missions.indexOf(nextM) + 1) + " next for ⭐⭐⭐." : "")) : null,
      el("div", { class: "row center" }, buttons),
      progressBtn(),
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
    if (S.reviewDone[w.id] || !qs.length) { S.reviewDone[w.id] = true; save(); finishWorld(w, !qs.length); return; }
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
      progressBtn(),
      footer()));
    confetti(60);
  }

  function runReview(w) {
    var qs = reviewQuestions(w);
    if (!qs.length) { S.reviewDone[w.id] = true; save(); finishWorld(w, false); return; }
    var stage = el("div", { class: "stage" });
    mount(el("main", { class: "player" },
      el("div", { class: "player-head" },
        el("button", { class: "btn ghost small", type: "button", onclick: goMap }, "← Back"),
        el("div", { class: "ptitle" }, el("p", { class: "kicker" }, "🛠️ Fix-it round · World " + w.num), el("h1", null, "Questions that tripped you up")),
        el("span", { class: "spacer" }),
        el("span", { class: "pill", title: "Difficulty" }, diff().icon + " " + diff().label)),
      el("p", { class: "tip" }, "No pressure. Hints are on, and you can try again as often as you like."),
      stage, footer()));
    timeOn(w.id + "|fixit");
    quizCore(stage, qs, { review: true, onDone: function () { S.reviewDone[w.id] = true; save(); finishWorld(w, false); } });
  }

  // Unlock the next world straight away, so nothing is lost if the pupil stops on the next screen
  function markWorldDone(w) {
    var info = { first: (S.unlockedWorld || 0) < w.num + 1 };
    S.unlockedWorld = Math.max(S.unlockedWorld || 0, w.num + 1);
    var nextW = C.worlds.filter(function (x) { return x.num === w.num + 1; })[0];
    info.ks4Now = !nextW && !S.ks4;
    if (!nextW) S.ks4 = true;
    save();
    return info;
  }
  function finishWorld(w, perfect) {
    var info = markWorldDone(w);
    if (w.learnt && w.learnt.length && !rateRec(w.id).seen) learntScreen(w, function () { worldComplete(w, perfect, info); });
    else worldComplete(w, perfect, info);
  }
  function worldComplete(w, perfect, info) {
    info = info || markWorldDone(w);
    var first = info.first, ks4Now = info.ks4Now;
    var nextW = C.worlds.filter(function (x) { return x.num === w.num + 1; })[0];
    sfx("win");
    mount(el("main", { class: "celebrate" },
      el("div", { class: "big-emoji pop emoji" }, "🏆"),
      el("h1", null, "World " + w.num + " complete!"),
      perfect ? el("div", { class: "banner good" }, "🌟 No mistakes to fix. Perfect!") : null,
      el("div", { class: "badge-card" },
        el("p", { class: "kicker" }, first ? "New badge" : "Badge"),
        el("h2", null, "🏅 " + w.ocn),
        el("p", null, "This is the name of a real " + (w.body || "OCN NI") + " unit you could study. You've already had a go at it.")),
      nextW ? el("p", { class: "lead" }, nextW.levels.length ? "World " + nextW.num + ": " + nextW.name + " is now open!" : "World " + nextW.num + ": " + nextW.name + " opens soon. Your teacher will tell you when.") :
        el("div", { class: "banner good" }, "🎓 You've finished every world!" + (ks4Now ? " The KS4 secret world is now open on the map." : "")),
      el("div", { class: "row center" },
        el("button", { class: "btn big yellow", type: "button", onclick: function () { certificateScreen(w); } }, "📜 Get your certificate"),
        nextW && nextW.levels.length ? el("button", { class: "btn big lime", type: "button", onclick: function () { goMap(); openLevel(nextW, nextW.levels[0]); } }, "Next world ▶") : null,
        w.career ? el("button", { class: "btn", type: "button", onclick: function () { careerScreen(w); } }, "💼 Career Mode") : null,
        el("button", { class: "btn ghost", type: "button", onclick: goMap }, "Back to map 🗺️")),
      progressBtn(),
      w.career ? el("p", { class: "small center" }, "💼 Career Mode is open: do a real job as " + aOrAn(w.career.title) + w.career.title + " in " + w.career.app + ".") : null,
      footer()));
    confetti(140);
  }

  /* ---------- What I learnt: "I can" statements that pupils rate for themselves ---------- */
  var RATES = [{ v: 3, f: "😃", t: "Got it" }, { v: 2, f: "🙂", t: "Getting there" }, { v: 1, f: "🤔", t: "Not yet" }];
  function rateRec(id) {
    if (!S.rate) S.rate = {};
    var x = S.rate[id];
    if (!x || typeof x !== "object") x = S.rate[id] = { r: [], seen: false };
    if (!Array.isArray(x.r)) x.r = [];
    return x;
  }
  function learntItems(w) { return (w.id === "ks4" ? C.ks4.learnt : w.learnt) || []; }
  function learntCovered(w, it) {
    if (w.id === "ks4") return !!ks4Data()[it.m];
    var lv = w.levels.filter(function (l) { return l.id === it.lv; })[0];
    return !!lv && passed(w, lv);
  }
  function learntRow(id, it, i, open) {
    var rec = rateRec(id);
    var faces = el("div", { class: "learn-faces", role: "group", "aria-label": "How sure are you?" });
    if (open) RATES.forEach(function (o) {
      var on = rec.r[i] === o.v;
      var b = el("button", { class: "face mini" + (on ? " picked" : ""), type: "button", "aria-pressed": String(on) },
        el("span", { class: "emoji" }, o.f), el("span", null, o.t));
      b.addEventListener("click", function () {
        rec.r[i] = o.v; save(); sfx("pop");
        faces.querySelectorAll(".face").forEach(function (x) { x.classList.remove("picked"); x.setAttribute("aria-pressed", "false"); });
        b.classList.add("picked"); b.setAttribute("aria-pressed", "true");
      });
      faces.appendChild(b);
    });
    return el("li", { class: "learn-item" + (open ? "" : " later") },
      el("div", { class: "learn-text" },
        el("span", { class: "learn-tick emoji", "aria-hidden": "true" }, open ? "✅" : "🔒"),
        el("span", { class: "learn-words" }, it.t),
        open ? sayBtn(it.t) : el("span", { class: "learn-later" }, "Coming up")),
      open ? faces : null);
  }
  function learntScreen(w, then) {
    var rec = rateRec(w.id);
    rec.seen = true; save();
    var list = el("ol", { class: "learn-list" });
    learntItems(w).forEach(function (it, i) { list.appendChild(learntRow(w.id, it, i, true)); });
    var ask = "How sure are you about each one? Tap a face.";
    mount(el("main", { class: "screen learn" },
      el("p", { class: "kicker" }, "🧠 " + (w.id === "ks4" ? "KS4 Taster" : "World " + w.num + ": " + w.name)),
      el("h1", null, "What you learnt"),
      el("div", { class: "task-head" }, el("p", { class: "lead" }, ask + " Your teacher sees your answers, so they know what to go over."), sayBtn(ask)),
      list,
      el("div", { class: "row center" }, el("button", { class: "btn big lime", type: "button", onclick: then }, "Next ▶")),
      footer()));
  }
  function myLearning() {
    var main = el("main", { class: "screen learn" },
      el("p", { class: "kicker" }, "🧠 My learning"),
      el("h1", null, "What I've learnt"),
      el("p", { class: "lead" }, "Everything you've covered so far. Tap a face to show how sure you are. You can change it any time."));
    var later = [], covered = 0;
    function section(w, title, icon, colour) {
      var items = learntItems(w), list = el("ol", { class: "learn-list" }), n = 0;
      items.forEach(function (it, i) { var open = learntCovered(w, it); if (open) n++; list.appendChild(learntRow(w.id, it, i, open)); });
      covered += n;
      main.appendChild(el("section", { class: "learn-world", style: "--wc:" + colour },
        el("h2", null, el("span", { class: "emoji" }, icon), " " + title, el("span", { class: "learn-count" }, n + " of " + items.length)),
        list));
    }
    C.worlds.forEach(function (w) {
      if (!w.learnt || !w.learnt.length) return;
      if (worldOpen(w) && w.status === "open") section(w, "World " + w.num + ": " + w.name, w.icon, w.colour);
      else later.push("World " + w.num + ": " + w.name);
    });
    if (C.ks4.learnt) { if (S.ks4) section({ id: "ks4" }, "KS4 Taster", "🎓", "#FF5FA2"); else later.push("KS4 Taster"); }
    if (!covered) main.insertBefore(el("div", { class: "banner" }, "Clear your first level and your first \"I can\" lights up here."), main.children[3] || null);
    if (later.length) main.appendChild(el("p", { class: "small center" }, "🔒 Still to come: " + later.join(" · ")));
    main.appendChild(el("div", { class: "row center" }, el("button", { class: "btn big lime", type: "button", onclick: goMap }, "Back to map 🗺️")));
    main.appendChild(footer());
    mount(el("div", { class: "map-screen" }, topbar(), main));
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
    c.fillStyle = "#140f33"; c.font = "800 62px " + font; c.fillText(w.certTitle || "World " + w.num + ": " + w.name, W / 2, 860, W - 300);
    c.fillStyle = "#4b4390"; c.font = "500 38px " + font;
    c.fillText(w.certSub || "and earned the badge 🏅 " + w.ocn + "  ·  ⭐ " + worldStars(w) + " stars", W / 2, 935, W - 300);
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
    var label = w.certLabel || "World " + w.num;
    function fileName() { return "Level Up certificate " + label + ".png"; }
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
      em.href = "mailto:?subject=" + encodeURIComponent("My Level Up certificate: " + label) +
        "&body=" + encodeURIComponent((w.certMail || "I completed World " + w.num + ": " + w.name + " in Level Up and earned the " + w.ocn + " badge!") + "\n\nRemember to attach the certificate file you downloaded: " + fileName());
      setFb(fb, "neutral", "Your email app should open. Send it to yourself and attach the certificate file.");
    });
    input.addEventListener("input", function () { drawCertificate(canvas, input.value.trim(), w); });
    doneBtn.addEventListener("click", function () {
      S.certs[w.id] = true; save(); sfx("win"); confetti(60);
      setFb(fb, "good", "📜 Certificate skills done! Downloading, saving and sharing are real ICT skills.");
      doneBtn.disabled = true;
    });
    mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "screen" },
      el("p", { class: "kicker" }, "📜 " + label + " certificate"),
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
      progressBtn(),
      footer())));
    drawCertificate(canvas, "", w);
    setTimeout(function () { input.focus(); }, 60);
  }

  /* ---------- Career Mode: one real-software job per world ---------- */
  function careerOpen(w) { return !!(w.career && (S.bosses[w.id] || S.teacherOpen)); }
  function careerScreen(w) {
    var c = w.career, touch = isTouch();
    var rec = S.career[w.id] || (S.career[w.id] = { ticks: [], done: false });
    var steps = (touch && c.stepsTouch ? c.stepsTouch : c.steps).slice();
    var extra = hardMode() && c.stretch ? c.stretch.slice() : [];
    var last = ["Show your teacher what you made."];
    var total = steps.length + extra.length + 1;
    var fb = feedbackEl();
    var finishBtn = el("button", { class: "btn big lime", type: "button" }, rec.done ? "✅ Job done again" : "✅ I've finished the job");
    function allTicked() { for (var k = 0; k < total; k++) if (!rec.ticks[k]) return false; return true; }
    function list(items, offset) {
      var ol = el("ol", { class: "steps" });
      items.forEach(function (txt, j) {
        var k = offset + j;
        var li = el("li", { class: rec.ticks[k] ? "ticked" : null });
        var tick = el("button", { class: "tick", type: "button", "aria-pressed": String(!!rec.ticks[k]), "aria-label": "Tick step " + (k + 1) }, rec.ticks[k] ? "✓" : "");
        tick.addEventListener("click", function () {
          rec.ticks[k] = !rec.ticks[k]; save();
          tick.setAttribute("aria-pressed", String(rec.ticks[k])); tick.textContent = rec.ticks[k] ? "✓" : "";
          li.classList.toggle("ticked", rec.ticks[k]); sfx("pop");
          finishBtn.disabled = !allTicked();
        });
        add(li, [tick, el("span", { class: "step-text" }, txt), sayBtn(txt)]);
        ol.appendChild(li);
      });
      return ol;
    }
    finishBtn.disabled = !allTicked();
    finishBtn.addEventListener("click", function () {
      var first = !rec.done;
      rec.done = true; rec.date = new Date().toISOString(); save();
      sfx("win"); confetti(90);
      setFb(fb, "good", (first ? "💼 Job done! " : "💼 Great work again! ") + "You worked like a real " + c.title + " in " + c.app + ".");
      finishBtn.disabled = true;
    });
    mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "screen career" },
      el("p", { class: "kicker" }, "💼 Career Mode · World " + w.num),
      el("h1", null, el("span", { class: "emoji" }, c.icon), " " + c.title),
      el("span", { class: "career-app" }, "💻 Real software: " + c.app),
      el("div", { class: "task-head" }, el("p", { class: "big-text" }, c.brief), sayBtn(c.brief)),
      el("p", { class: "tip" }, "Do this job for real in " + c.app + ". Tick each step when you've done it. Your ticks are saved, so you can finish it next lesson."),
      list(steps, 0),
      extra.length ? [el("h2", { class: "q-text" }, diff().icon + " " + diff().label + " extras"), list(extra, steps.length)] : null,
      el("h2", { class: "q-text" }, "Last step"),
      list(last, steps.length + extra.length),
      el("div", { class: "row center" }, finishBtn, el("button", { class: "btn ghost", type: "button", onclick: goMap }, "Back to map 🗺️")),
      fb,
      progressBtn(),
      footer())));
    timeOn(w.id + "|career");
  }

  /* ---------- Quiz core (used by watch, quiz, boss and the Start Line) ---------- */
  function plainAns(t) {
    return stripEmoji(String(t)).trim().toLowerCase().replace(/^(a|an|the)\s+/, "").replace(/\s+it$/, "").replace(/\s+/g, "");
  }
  function typeable(q) {
    if (q.noType) return false;
    var a = stripEmoji(q.a).trim();
    return a.length > 0 && a.length <= 14 && a.split(/\s+/).length <= 2 && !/\.\w/.test(a) && !/^which (one|of these|is)\b/i.test(q.q);
  }
  function sameAnswer(typed, a) {
    var x = plainAns(typed), y = plainAns(a);
    if (x === y) return true;
    if (/[=*\/+]/.test(y) && /\d/.test(y)) return false;
    var ax = x.replace(/[^a-z0-9]/g, ""), ay = y.replace(/[^a-z0-9]/g, "");
    return !!ax && (ax === ay || ax + "s" === ay || ax === ay + "s");
  }
  function quizCore(root, qs, opts) {
    var i = 0;
    var dots = el("div", { class: "dots" });
    qs.forEach(function () { dots.appendChild(el("span", { class: "dot" })); });
    var card = el("div", { class: "q-card" });
    if (opts.header) root.appendChild(opts.header);
    root.appendChild(dots);
    root.appendChild(card);
    show();

    function show(choice) {
      Array.prototype.forEach.call(dots.children, function (dt, k) { dt.className = "dot" + (k < i ? " on" : k === i ? " now" : ""); });
      var q = qs[i];
      card.innerHTML = "";
      var n = opts.baseline ? 4 : optionCount();
      var options = shuffle([q.a].concat(q.w.slice(0, n - 1)));
      var fb = feedbackEl();
      var wrap = el("div", { class: "options" + (options.length <= 2 ? " two" : "") });
      var finished = false;
      if (!choice && !opts.baseline && !opts.review && S.difficulty === "elite" && typeable(q)) {
        var tries = 0;
        var inp = el("input", { class: "type-input type-answer", type: "text", maxlength: "24", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Type your answer", placeholder: "Type your answer" });
        var go = el("button", { class: "btn lime", type: "button" }, "Check ✅");
        var check = function () {
          if (finished) return;
          var v = inp.value.trim();
          if (!v) { inp.focus(); return; }
          if (sameAnswer(v, q.a)) {
            finished = true; inp.readOnly = true; go.disabled = true;
            inp.classList.add("right"); sfx(opts.boss ? "hit" : "good");
            setFb(fb, "good", (opts.boss ? "Hit! 💥 " : "") + "👑 From memory! " + praise());
            if (opts.onRight) opts.onRight();
            setTimeout(advance, 1100);
            return;
          }
          tries++; sfx("soft"); recordWrong(q);
          inp.classList.remove("shake"); void inp.offsetWidth; inp.classList.add("shake");
          if (tries >= 2) {
            setFb(fb, "hint", "Close! Here are some answers to choose from.");
            setTimeout(function () { if (qs[i] === q && !finished) show(true); }, 900);
          } else {
            var plainA = stripEmoji(q.a).trim();
            setFb(fb, "hint", (opts.boss ? "Blocked! " : "Not quite. ") + (q.hint ? "Hint: " + q.hint : "") +
              (plainA.length > 2 ? " It starts with " + plainA.charAt(0) + "." : ""));
          }
        };
        go.addEventListener("click", check);
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); check(); } });
        card.appendChild(el("div", { class: "q-top" }, el("h2", { class: "q-text" }, q.q), sayBtn(q.q)));
        if (q.pic) card.appendChild(el("div", { class: "q-pic emoji" }, q.pic));
        card.appendChild(el("p", { class: "tip center" }, "👑 Elite: type the answer from memory."));
        card.appendChild(inp);
        card.appendChild(el("div", { class: "row center" }, go));
        card.appendChild(fb);
        if (S.autoRead) speak(q.q);
        setTimeout(function () { if (!isTouch() && document.body.contains(inp)) inp.focus(); }, 60);
        return;
      }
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
    var wrap = el("div", { class: "story" });
    if (ms.video) {
      // A short quest intro plays first; if the mission has cards, they follow it
      var intro = !!(ms.cards && ms.cards.length);
      var attrs = { class: "clip", src: ms.video, controls: true, playsinline: true, preload: "auto", "aria-label": (intro ? "Quest intro: " : "Video: ") + ms.title };
      if (ms.poster) attrs.poster = ms.poster;
      var vid = el("video", attrs);
      var go = el("button", { class: "btn big lime", type: "button", onclick: function () {
        try { vid.pause(); } catch (e) {}
        if (intro) { root.innerHTML = ""; root.appendChild(wrap); showCard(); } else startQuiz();
      } }, intro ? "Next ▶" : "Quiz time ▶");
      root.appendChild(el("div", { class: "story" },
        el("p", { class: "kicker" }, intro ? "🎬 Quest intro" : "Watch and listen"), vid,
        el("div", { class: "row center" }, el("button", { class: "btn ghost", type: "button", onclick: function () { try { vid.currentTime = 0; vid.play(); } catch (e) {} } }, "↺ Watch again"), go)));
      try { var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
      return;
    }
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
    function setCount() { counter.textContent = (ms.found || "🚩 Red flags found") + ": " + nFound + " of " + need; }
    var frame = ms.frame || "web", poster = frame !== "web";
    var FRAME_LABEL = { web: "Pretend web page", poster: "Pretend poster", chat: "Pretend AI chat", code: "Pretend program" };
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
            finishRow.appendChild(el("div", { class: "banner good" }, ms.win || "Great detective work! You'd never fall for this one."));
            finishRow.appendChild(el("button", { class: "btn big lime", type: "button", onclick: done }, "Finish ✅"));
          }
        } else {
          sfx("soft");
          b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
          setFb(fb, "hint", "That part looks normal. Keep looking.");
        }
      });
      (p.role === "url" && !poster ? bar : body).appendChild(b);
    });
    root.appendChild(el("div", { class: "task-head" }, el("h2", { class: "q-text" }, ms.prompt), sayBtn(ms.prompt)));
    root.appendChild(el("p", { class: "tip" }, ms.tip ? ms.tip.replace("{Tap}", tapWord(true)) : poster ? "Look closely. " + tapWord(true) + " the parts that are wrong." : "It's pretend, so it's safe to " + tapWord(false) + " anything. " + tapWord(true) + " the parts that look wrong."));
    root.appendChild(counter);
    root.appendChild(el("div", { class: "mock" + (poster ? " " + frame : ""), role: "group", "aria-label": FRAME_LABEL[frame] || "Pretend page" }, poster ? null : bar, body));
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

  /* ---------- Photo editor: rotate, flip, brightness, crop and filters on a pretend photo ---------- */
  var CROPS = { all: "0 0 400 300", dog: "226 167 160 120", sun: "270 15 120 90", sign: "15 82 160 120" };
  var FILTERS = { none: "", bw: "grayscale(1)", old: "sepia(.85)", pop: "saturate(2.2)" };
  function photoSvg() {
    return '<svg class="photo-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="Photo of a dog by a sign on a sunny hill">' +
      '<defs><linearGradient id="phsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc4ff"/><stop offset="1" stop-color="#dff3ff"/></linearGradient></defs>' +
      '<rect width="400" height="300" fill="url(#phsky)"/>' +
      '<circle cx="330" cy="60" r="32" fill="#FFD23F"/>' +
      '<ellipse cx="120" cy="58" rx="46" ry="16" fill="#fff" opacity=".9"/><ellipse cx="150" cy="47" rx="30" ry="14" fill="#fff" opacity=".9"/>' +
      '<path d="M0 220 Q110 160 220 205 T400 190 V300 H0 Z" fill="#5cc96b"/>' +
      '<path d="M0 255 Q140 215 260 245 T400 240 V300 H0 Z" fill="#3fae55"/>' +
      '<rect x="89" y="150" width="12" height="115" fill="#8a5a2b"/>' +
      '<rect x="20" y="118" width="150" height="48" rx="8" fill="#fff" stroke="#8a5a2b" stroke-width="5"/>' +
      '<text x="95" y="150" font-size="22" font-weight="900" fill="#1d1650" text-anchor="middle" font-family="Arial, sans-serif">LEVEL UP →</text>' +
      '<text x="306" y="252" font-size="70" text-anchor="middle" font-family="Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif">🐕</text>' +
      '</svg>';
  }
  function toolChips(label, items, key, onPick) {
    var row = el("div", { class: "tool-group", role: "group", "aria-label": label }, el("span", { class: "tool-label" }, label));
    items.forEach(function (it) {
      var b = el("button", { class: "chip-toggle tool-chip", type: "button", "aria-pressed": "false" }, it[1]);
      b.dataset[key] = it[0];
      b.addEventListener("click", function () { onPick(it[0]); });
      row.appendChild(b);
    });
    return row;
  }
  ENGINES.edit = function (root, ms, done) {
    var tasks = ms.tasks.slice(0, countFor(ms.counts, ms.tasks.length));
    var idx = 0, st, hist, moves, solved;
    var fb = feedbackEl();
    var askBox = el("div", { class: "task-head" });
    var prog = el("p", { class: "spot-count" });
    var frame = el("div", { class: "photo-frame" });
    frame.innerHTML = photoSvg();
    var svg = frame.firstChild;
    var lightOut = el("span", { class: "tool-val", "aria-live": "polite" });
    var nextRow = el("div", { class: "row center" });
    function base() { return { rot: 0, spin: 0, flip: false, light: 100, filter: "none", crop: "all" }; }
    function draw() {
      svg.style.transform = "rotate(" + st.spin + "deg)" + (st.rot % 180 ? " scale(.75)" : "") + (st.flip ? " scaleX(-1)" : "");
      svg.style.filter = "brightness(" + st.light + "%) " + (FILTERS[st.filter] || "");
      svg.setAttribute("viewBox", CROPS[st.crop] || CROPS.all);
      lightOut.textContent = st.light + "%";
      Array.prototype.forEach.call(root.querySelectorAll("[data-crop]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.crop === st.crop)); });
      Array.prototype.forEach.call(root.querySelectorAll("[data-filter]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.filter === st.filter)); });
    }
    function goalMet() {
      var g = tasks[idx].goal;
      return Object.keys(g).every(function (k) {
        var v = g[k];
        return Array.isArray(v) ? st[k] >= v[0] && st[k] <= v[1] : st[k] === v;
      });
    }
    function check() {
      var t = tasks[idx];
      if (goalMet()) {
        solved = true; sfx("good");
        frame.classList.add("fixed");
        setFb(fb, "good", ["Fixed! ✨", "Nice editing! ✨", "Looking good! ✨"][idx % 3]);
        var last = idx >= tasks.length - 1;
        nextRow.appendChild(el("button", { class: "btn big lime", type: "button", onclick: last ? done : function () { idx++; start(); } }, last ? "Finish ✅" : "Next photo ▶"));
      } else if (t.goal.light && st.light > t.goal.light[1]) {
        setFb(fb, "hint", "Too bright now! Turn it down a little.");
      } else if (moves >= 3 && moves % 3 === 0) {
        setFb(fb, "hint", t.hint);
      } else {
        setFb(fb, "", "");
      }
    }
    function act(fn) {
      return function () {
        if (solved) return;
        hist.push(JSON.stringify(st));
        fn(); moves++; sfx("pop"); draw(); check();
      };
    }
    function undo() {
      if (solved || !hist.length) { if (!solved) setFb(fb, "neutral", "Nothing to undo yet."); return; }
      st = JSON.parse(hist.pop()); sfx("soft"); draw(); setFb(fb, "neutral", "↩️ Undone. Ctrl + Z does this in real software.");
    }
    var tools = el("div", { class: "photo-tools" },
      el("div", { class: "tool-group" }, el("span", { class: "tool-label" }, "🔄 Rotate"),
        el("button", { class: "btn small", type: "button", "aria-label": "Rotate left", onclick: act(function () { st.rot = (st.rot + 270) % 360; st.spin -= 90; }) }, "↺"),
        el("button", { class: "btn small", type: "button", "aria-label": "Rotate right", onclick: act(function () { st.rot = (st.rot + 90) % 360; st.spin += 90; }) }, "↻")),
      el("div", { class: "tool-group" }, el("span", { class: "tool-label" }, "↔️"),
        el("button", { class: "btn small", type: "button", onclick: act(function () { st.flip = !st.flip; }) }, "Flip")),
      el("div", { class: "tool-group" }, el("span", { class: "tool-label" }, "☀️ Brightness"),
        el("button", { class: "btn small", type: "button", "aria-label": "Darker", onclick: act(function () { st.light = Math.max(10, st.light - 15); }) }, "−"),
        lightOut,
        el("button", { class: "btn small", type: "button", "aria-label": "Brighter", onclick: act(function () { st.light = Math.min(190, st.light + 15); }) }, "+")),
      toolChips("✂️ Crop to", [["all", "Whole photo"], ["dog", "🐕 Dog"], ["sun", "☀️ Sun"], ["sign", "Sign"]], "crop", function (v) { act(function () { st.crop = v; })(); }),
      toolChips("🎨 Filter", [["none", "Normal"], ["bw", "Black and white"], ["old", "Old photo"], ["pop", "Bright colours"]], "filter", function (v) { act(function () { st.filter = v; })(); }),
      el("button", { class: "btn small ghost", type: "button", onclick: undo }, "↩️ Undo"));
    function start() {
      var t = tasks[idx];
      st = base();
      Object.keys(t.start || {}).forEach(function (k) { st[k] = t.start[k]; });
      st.spin = st.rot;
      hist = []; moves = 0; solved = false;
      frame.classList.remove("fixed");
      askBox.innerHTML = "";
      add(askBox, [el("h2", { class: "q-text" }, t.ask), sayBtn(t.ask)]);
      prog.textContent = "📸 Photo " + (idx + 1) + " of " + tasks.length;
      nextRow.innerHTML = "";
      setFb(fb, "", "");
      draw();
    }
    root.appendChild(el("p", { class: "tip" }, ms.prompt + " You can't break anything, and ↩️ Undo takes a step back."));
    root.appendChild(prog);
    root.appendChild(askBox);
    root.appendChild(frame);
    root.appendChild(tools);
    root.appendChild(fb);
    root.appendChild(nextRow);
    start();
  };

  /* ---------- Put in order: tap the cards in the right order (storyboards, league tables) ---------- */
  ENGINES.order = function (root, ms, done) {
    var set = ms.sets ? ms.sets[Math.floor(Math.random() * ms.sets.length)] : { name: "", cards: ms.cards };
    var all = set.cards;
    var need = countFor(ms.counts, all.length);
    var given = all.length - need;
    var nextI = given, wrong = 0;
    var fb = feedbackEl();
    var finishRow = el("div", { class: "row center" });
    function body(c) { return [el("span", { class: "emoji" }, c.pic), el("span", null, c.t)]; }
    var slots = el("ol", { class: "order-slots", "aria-label": "Your order" });
    var slotEls = all.map(function (c, i) {
      var li = el("li", { class: "order-slot" + (i < given ? " filled given" : "") },
        el("span", { class: "order-num" }, String(i + 1)),
        el("span", { class: "order-body" }, i < given ? body(c) : "?"));
      slots.appendChild(li);
      return li;
    });
    var tray = el("div", { class: "order-tray", "aria-label": "Cards to put in order" });
    shuffle(all.slice(given)).forEach(function (c) {
      var b = el("button", { class: "order-card", type: "button" }, body(c));
      b.addEventListener("click", function () {
        if (all.indexOf(c) === nextI) {
          var li = slotEls[nextI], bd = li.querySelector(".order-body");
          bd.textContent = "";
          add(bd, body(c));
          li.classList.add("filled", "pop");
          b.remove(); nextI++; sfx("good");
          if (nextI >= all.length) {
            setFb(fb, "good", "Perfect order! " + (ms.setIcon || "🎬"));
            finishRow.appendChild(el("button", { class: "btn big lime", type: "button", onclick: done }, "Finish ✅"));
          } else setFb(fb, "good", "Yes! What comes next?");
        } else {
          wrong++; sfx("soft");
          b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
          setFb(fb, "hint", wrong % 2 ? "Not yet. " + (ms.hint || "What happens next?") :
            nextI === 0 ? "Which one comes first?" : "Look at box " + nextI + ". What comes straight after it?");
        }
      });
      tray.appendChild(b);
    });
    root.appendChild(el("div", { class: "task-head" }, el("h2", { class: "q-text" }, ms.prompt), sayBtn(ms.prompt)));
    root.appendChild(el("p", { class: "tip" }, tapWord(true) + " the cards in the right order." + (given ? " The first " + (given === 1 ? "one is" : given + " are") + " done for you." : "")));
    if (set.name) root.appendChild(el("p", { class: "order-title" }, (ms.setIcon || "🎬") + " " + set.name));
    root.appendChild(slots);
    root.appendChild(tray);
    root.appendChild(fb);
    root.appendChild(finishRow);
  };

  /* ---------- Poster maker: pick, type, check it, then save it ---------- */
  var POSTER_FONTS = [
    { name: "Bold", fam: "'Arial Black', 'Segoe UI', Arial, sans-serif", w: 900 },
    { name: "Fun", fam: "'Comic Sans MS', 'Chalkboard SE', 'Comic Neue', cursive", w: 700 },
    { name: "Classic", fam: "Georgia, 'Times New Roman', serif", w: 700 }
  ];
  var EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
  function lum(hex) {
    var n = parseInt(hex.slice(1), 16);
    var c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrastRatio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function wrapLines(ctx, text, maxW) {
    var words = text.split(/\s+/).filter(Boolean), lines = [], line = "";
    words.forEach(function (wd) {
      var t = line ? line + " " + wd : wd;
      if (!line || ctx.measureText(t).width <= maxW) line = t; else { lines.push(line); line = wd; }
    });
    if (line) lines.push(line);
    return lines;
  }
  function fitText(ctx, text, maxW, size, min, weight, fam) {
    do { ctx.font = weight + " " + size + "px " + fam; size -= 4; } while (ctx.measureText(text).width > maxW && size > min);
  }
  function drawPoster(canvas, p) {
    var c = canvas.getContext("2d"), W = canvas.width, H = canvas.height;
    var f = POSTER_FONTS[p.font] || POSTER_FONTS[0];
    c.fillStyle = p.theme.bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = p.theme.fg; c.lineWidth = 18; c.strokeRect(44, 44, W - 88, H - 88);
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = p.theme.fg;
    c.font = "330px " + EMOJI_FONT; c.fillText(p.pic, W / 2, 390);
    var head = (p.head || "").trim() || "YOUR HEADLINE", size = 210, lines, widest;
    for (;;) {
      c.font = f.w + " " + size + "px " + f.fam;
      lines = wrapLines(c, head, W - 220);
      widest = Math.max.apply(null, lines.map(function (l) { return c.measureText(l).width; }));
      if ((lines.length <= 3 && widest <= W - 220) || size <= 70) break;
      size -= 10;
    }
    var y = 720 + size / 2;
    lines.slice(0, 3).forEach(function (l, i) { c.fillText(l, W / 2, y + i * size * 1.08, W - 220); });
    y += Math.min(lines.length, 3) * size * 1.08 + 70;
    [["Where: ", p.where], ["When: ", p.when]].forEach(function (pair) {
      var t = (pair[1] || "").trim();
      if (!t) return;
      fitText(c, pair[0] + t, W - 240, 78, 36, 700, f.fam);
      c.fillText(pair[0] + t, W / 2, y);
      y += 120;
    });
  }
  ENGINES.poster = function (root, ms, done) {
    var p = { ev: 0, head: ms.events[0].head, pic: ms.events[0].pics[0], theme: ms.themes[0], font: 0, where: "", when: "" };
    var spelled = false;
    var canvas = el("canvas", { class: "poster-canvas", width: "1240", height: "1754", role: "img", "aria-label": "Your poster" });
    var fb = feedbackEl();
    var checks = el("ul", { class: "poster-checks" });
    var finishRow = el("div", { class: "row center" });
    function redraw() { drawPoster(canvas, p); }
    function input(label, value, ph, max, key) {
      var i = el("input", { class: "poster-input", type: "text", maxlength: String(max), autocomplete: "off", "aria-label": label, placeholder: ph });
      i.value = value;
      i.addEventListener("input", function () { p[key] = i.value; redraw(); });
      return i;
    }
    var headIn = input("Headline", p.head, "Type a headline", 28, "head");
    var whereIn = input("Where", "", "Where? For example: Main hall", 30, "where");
    var whenIn = input("When", "", "When? For example: Friday at 6pm", 30, "when");
    function pressRow(row, test) {
      Array.prototype.forEach.call(row.children, function (b, k) { b.setAttribute("aria-pressed", String(test(k))); });
    }
    var evRow = el("div", { class: "chips" }), picRow = el("div", { class: "chips" }), themeRow = el("div", { class: "chips" }), fontRow = el("div", { class: "chips" });
    function buildPics() {
      picRow.innerHTML = "";
      ms.events[p.ev].pics.forEach(function (pc) {
        picRow.appendChild(el("button", { class: "chip-toggle", type: "button", "aria-label": "Picture " + pc, onclick: function () {
          p.pic = pc; sfx("pop"); pressRow(picRow, function (k) { return ms.events[p.ev].pics[k] === p.pic; }); redraw();
        } }, el("span", { class: "emoji" }, pc)));
      });
      pressRow(picRow, function (k) { return ms.events[p.ev].pics[k] === p.pic; });
    }
    ms.events.forEach(function (ev, k) {
      evRow.appendChild(el("button", { class: "chip-toggle", type: "button", onclick: function () {
        var wasDefault = !p.head.trim() || ms.events.some(function (e) { return e.head === p.head; });
        p.ev = k; p.pic = ev.pics[0];
        if (wasDefault) { p.head = ev.head; headIn.value = ev.head; }
        sfx("pop"); pressRow(evRow, function (j) { return j === p.ev; }); buildPics(); redraw();
      } }, el("span", { class: "emoji" }, ev.pics[0]), ev.name));
    });
    ms.themes.forEach(function (th) {
      themeRow.appendChild(el("button", { class: "chip-toggle swatch", type: "button", "aria-label": th.name + " colours", style: "background:" + th.bg + ";color:" + th.fg, onclick: function () {
        p.theme = th; sfx("pop"); pressRow(themeRow, function (j) { return ms.themes[j] === p.theme; }); redraw();
      } }, "Aa " + th.name));
    });
    POSTER_FONTS.forEach(function (f, k) {
      fontRow.appendChild(el("button", { class: "chip-toggle", type: "button", style: "font-family:" + f.fam + ";font-weight:" + f.w, onclick: function () {
        p.font = k; sfx("pop"); pressRow(fontRow, function (j) { return j === p.font; }); redraw();
      } }, f.name));
    });
    pressRow(evRow, function (j) { return j === 0; });
    pressRow(themeRow, function (j) { return j === 0; });
    pressRow(fontRow, function (j) { return j === 0; });
    buildPics();
    var spellBtn = el("button", { class: "tick", type: "button", "aria-pressed": "false", "aria-label": "I've checked my spelling" });
    spellBtn.addEventListener("click", function () {
      spelled = !spelled; spellBtn.setAttribute("aria-pressed", String(spelled)); spellBtn.textContent = spelled ? "✓" : ""; sfx("pop");
    });
    var dl = el("button", { class: "btn yellow", type: "button" }, "⬇️ Save my poster");
    dl.addEventListener("click", function () {
      canvas.toBlob(function (blob) {
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = "My Level Up poster.png";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        sfx("good"); setFb(fb, "good", "Saved! Look for “My Level Up poster.png” in your Downloads.");
      }, "image/png");
    });
    var checkBtn = el("button", { class: "btn big lime", type: "button" }, "Check my poster ✅");
    checkBtn.addEventListener("click", function () {
      var list = [
        { ok: p.head.trim().length >= 3, good: "Big headline", fix: "Type a headline." },
        { ok: p.where.trim().length >= 2, good: "Says where", fix: "Say where it is." },
        { ok: p.when.trim().length >= 2, good: "Says when", fix: "Say when it is." },
        { ok: contrastRatio(p.theme.bg, p.theme.fg) >= 4.5, good: "Easy to read colours", fix: "Those colours are hard to read. Pick another colour set." },
        { ok: spelled, good: "Spelling checked", fix: "Check your spelling, then tick the box." }
      ];
      checks.innerHTML = "";
      list.forEach(function (c) { checks.appendChild(el("li", { class: c.ok ? "ok" : "fix" }, c.ok ? "✅ " + c.good : "⚠️ " + c.fix)); });
      finishRow.innerHTML = "";
      if (list.every(function (c) { return c.ok; })) {
        sfx("win"); confetti(30);
        setFb(fb, "good", "Brilliant poster! It's clear, easy to read and has all the facts.");
        finishRow.appendChild(dl);
        finishRow.appendChild(el("button", { class: "btn big lime", type: "button", onclick: done }, "Finish ✅"));
      } else {
        sfx("soft"); setFb(fb, "hint", "Nearly! Fix the ⚠️ parts, then check it again.");
      }
    });
    function step(n, label, kids) { return el("div", { class: "poster-step" }, el("p", { class: "poster-label" }, n + ". " + label), kids); }
    root.appendChild(el("div", { class: "task-head" }, el("h2", { class: "q-text" }, ms.prompt), sayBtn(ms.prompt)));
    root.appendChild(el("div", { class: "poster-wrap" },
      el("div", { class: "poster-preview" }, canvas),
      el("div", { class: "poster-controls" },
        step(1, "What's it for?", evRow),
        step(2, "Headline", headIn),
        step(3, "Picture", picRow),
        step(4, "Colours", themeRow),
        step(5, "Where and when", [whereIn, whenIn]),
        step(6, "Font", fontRow),
        step(7, "Check it", el("div", { class: "spell-row" }, spellBtn, el("span", null, "I've checked my spelling"))),
        el("div", { class: "row center" }, checkBtn),
        checks, fb, finishRow)));
    redraw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
  };

  /* ---------- Mini spreadsheet: cells, formulas, sorting, charts and fill down ---------- */
  function colName(i) { return String.fromCharCode(65 + i); }
  function parseRef(ref) { var m = /^([A-Z])(\d+)$/.exec(ref); return m ? { c: m[1].charCodeAt(0) - 65, r: parseInt(m[2], 10) - 1 } : null; }
  function refName(c, r) { return colName(c) + (r + 1); }
  function evalFormula(src, get) {
    var s = src.replace(/\s+/g, "").toUpperCase(), i = 0;
    function fail(msg) { throw new Error(msg || "bad"); }
    function num(v) { if (typeof v === "number") return v; if (v === null || v === undefined || v === "") return 0; return fail("text"); }
    function rangeVals(a, b) {
      var p = parseRef(a), q = parseRef(b), out = [];
      if (!p || !q) fail();
      for (var r = Math.min(p.r, q.r); r <= Math.max(p.r, q.r); r++)
        for (var c = Math.min(p.c, q.c); c <= Math.max(p.c, q.c); c++) out.push(get(c, r));
      return out;
    }
    function expr() {
      var v = term();
      while (s[i] === "+" || s[i] === "-") { var op = s[i++], w = term(); v = op === "+" ? v + w : v - w; }
      return v;
    }
    function term() {
      var v = factor();
      while (s[i] === "*" || s[i] === "/") {
        var op = s[i++], w = factor();
        if (op === "/" && w === 0) fail("div0");
        v = op === "*" ? v * w : v / w;
      }
      return v;
    }
    function factor() {
      var ch = s[i], m;
      if (ch === "-") { i++; return -factor(); }
      if (ch === "+") { i++; return factor(); }
      if (ch === "(") { i++; var v = expr(); if (s[i++] !== ")") fail(); return v; }
      m = /^(\d+(\.\d+)?|\.\d+)/.exec(s.slice(i));
      if (m) { i += m[0].length; return parseFloat(m[0]); }
      m = /^([A-Z]+)(\d+)?/.exec(s.slice(i));
      if (!m) fail();
      if (m[2] !== undefined && m[1].length === 1) { i += m[0].length; var p = parseRef(m[0]); return num(get(p.c, p.r)); }
      var name = m[1];
      i += name.length;
      if (s[i++] !== "(") fail("name");
      var vals = [];
      if (s[i] !== ")") {
        for (;;) {
          var rm = /^([A-Z]\d+):([A-Z]\d+)/.exec(s.slice(i));
          if (rm) { i += rm[0].length; vals = vals.concat(rangeVals(rm[1], rm[2]).filter(function (x) { return typeof x === "number"; })); }
          else vals.push(expr());
          if (s[i] === ",") { i++; continue; }
          break;
        }
      }
      if (s[i++] !== ")") fail();
      var tot = vals.reduce(function (a, b) { return a + b; }, 0);
      if (name === "SUM") return tot;
      if (name === "AVERAGE") { if (!vals.length) fail("div0"); return tot / vals.length; }
      if (name === "MAX") return vals.length ? Math.max.apply(null, vals) : 0;
      if (name === "MIN") return vals.length ? Math.min.apply(null, vals) : 0;
      if (name === "COUNT") return vals.length;
      return fail("name");
    }
    var out = expr();
    if (i < s.length) fail();
    return out;
  }
  function isFormula(raw) { return typeof raw === "string" && raw.charAt(0) === "="; }
  function shiftRows(f, fn) { return f.replace(/([A-Z])(\d+)/g, function (m, L, n) { return L + fn(parseInt(n, 10)); }); }

  ENGINES.sheet = function (root, ms, done) {
    var cells = ms.grid.map(function (row) { return row.slice(); });
    var nRows = cells.length, nCols = cells[0].length;
    var money = ms.money || [], toolsWanted = ms.tools || [];
    var hard = hardMode();
    var ti = 0, active = null, solved = false, chartCol = null, lastShown = {};
    var used = {};
    function header(c) { return String(cells[0][c]); }
    function rand(list) { return list[Math.floor(Math.random() * list.length)]; }
    function prep(t) {
      var o = {}; Object.keys(t).forEach(function (k) { o[k] = t[k]; });
      var spots = [];
      if (o.k === "tap" && !o.ref) {
        for (var r = 0; r < nRows; r++) for (var c = 0; c < nCols; c++) if (!used[refName(c, r)]) spots.push(refName(c, r));
        o.ref = rand(spots);
      } else if (o.k === "find" && !o.text) {
        for (var r2 = 1; r2 < nRows; r2++) if (typeof cells[r2][0] === "string") spots.push(r2);
        o.text = cells[rand(spots)][0];
      } else if (o.k === "read" && !o.ref) {
        for (var r3 = 1; r3 < nRows; r3++) for (var c3 = 1; c3 < nCols; c3++) if (typeof cells[r3][c3] === "number" && !used[refName(c3, r3)]) spots.push(refName(c3, r3));
        o.ref = rand(spots);
      }
      if (o.ref) used[o.ref] = true;
      return o;
    }
    var tasks = ms.tasks.slice(0, countFor(ms.counts, ms.tasks.length)).map(prep);
    function value(c, r, seen) {
      var raw = cells[r] ? cells[r][c] : null;
      if (isFormula(raw)) {
        var key = c + "," + r;
        if (seen[key]) throw new Error("cycle");
        seen[key] = true;
        var v = evalFormula(raw.slice(1), function (cc, rr) { return value(cc, rr, seen); });
        delete seen[key];
        return v;
      }
      return raw === undefined ? null : raw;
    }
    function safe(c, r) { try { return value(c, r, {}); } catch (e) { return null; } }
    function fmt(v, c) {
      if (money.indexOf(colName(c)) >= 0) return "£" + v.toFixed(2);
      return String(Math.round(v * 100) / 100);
    }
    function display(c, r) {
      try {
        var v = value(c, r, {});
        if (v === null || v === "") return "";
        return typeof v === "number" ? fmt(v, c) : String(v);
      } catch (e) {
        return e.message === "div0" ? "#DIV/0!" : e.message === "text" ? "#VALUE!" : e.message === "name" ? "#NAME?" : "#ERROR!";
      }
    }
    var fb = feedbackEl();
    var askBox = el("div", { class: "task-head" });
    var prog = el("p", { class: "spot-count" });
    var nameBox = el("span", { class: "sh-name", "aria-label": "Cell name" });
    var input = el("input", { class: "sh-input", type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Formula bar", readonly: true, placeholder: tapWord(true) + " a cell" });
    var okBtn = el("button", { class: "btn small lime sh-ok", type: "button", "aria-label": "Enter" }, "✔");
    var table = el("table", { class: "sh-grid" });
    var opts = el("div", { class: "options sh-opts" });
    var chartBox = el("div", { class: "sh-chart" });
    var nextRow = el("div", { class: "row center" });
    var sortUp = el("button", { class: "btn small", type: "button", onclick: function () { doSort(false); } });
    var sortDown = el("button", { class: "btn small", type: "button", onclick: function () { doSort(true); } });
    var chartBtn = el("button", { class: "btn small yellow", type: "button", onclick: doChart }, "📊 Chart");
    var fillBtn = el("button", { class: "btn small", type: "button", onclick: doFill }, "⬇️ Fill down");
    var toolbar = el("div", { class: "sh-tools" },
      toolsWanted.indexOf("sort") >= 0 ? [sortUp, sortDown] : null,
      toolsWanted.indexOf("chart") >= 0 ? chartBtn : null,
      toolsWanted.indexOf("fill") >= 0 ? fillBtn : null);
    function sortLabels() {
      var numeric = active && typeof safe(active.c, 1) === "number";
      sortUp.textContent = numeric ? "⬆️ Sort smallest first" : "⬆️ Sort A to Z";
      sortDown.textContent = numeric ? "⬇️ Sort largest first" : "⬇️ Sort Z to A";
    }
    function render() {
      table.innerHTML = "";
      var head = el("tr", null, el("th", { class: "sh-corner" }));
      for (var c = 0; c < nCols; c++) head.appendChild(el("th", { class: "sh-col" + (active && active.c === c ? " on" : ""), scope: "col" }, colName(c)));
      table.appendChild(head);
      for (var r = 0; r < nRows; r++) {
        var tr = el("tr", null, el("th", { class: "sh-row" + (active && active.r === r ? " on" : ""), scope: "row" }, String(r + 1)));
        for (c = 0; c < nCols; c++) tr.appendChild(cellEl(c, r));
        table.appendChild(tr);
      }
      sortLabels();
    }
    function cellEl(c, r) {
      var ref = refName(c, r), v = display(c, r);
      var cls = "sh-cell" + (r === 0 ? " head" : "") + (typeof safe(c, r) === "number" ? " num" : "") +
        (active && active.c === c && active.r === r ? " active" : "") +
        (lastShown[ref] !== undefined && lastShown[ref] !== v ? " changed" : "");
      lastShown[ref] = v;
      var td = el("td", { class: cls, role: "button", tabindex: "0", "aria-label": ref + (v ? ": " + v : ", empty") }, v);
      td.addEventListener("click", function () { pick(c, r); });
      td.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(c, r); } });
      return td;
    }
    function success(msg) {
      solved = true; sfx("good"); setFb(fb, "good", msg);
      input.readOnly = true;
      var last = ti >= tasks.length - 1;
      nextRow.innerHTML = "";
      nextRow.appendChild(el("button", { class: "btn big lime", type: "button", onclick: function () { if (last) done(); else { ti++; startTask(); } } }, last ? "Finish ✅" : "Next job ▶"));
    }
    function hint(msg) { sfx("soft"); setFb(fb, "hint", msg); }
    function askText(t) {
      if (hard && t.askHard) return t.askHard;
      if (t.ask) return t.ask;
      if (t.k === "tap") return tapWord(true) + " cell " + t.ref + ".";
      if (t.k === "find") return tapWord(true) + " the cell that says " + t.text + ".";
      if (t.k === "read") return "What is in cell " + t.ref + "?";
      return "";
    }
    function pick(c, r) {
      active = { c: c, r: r };
      var raw = cells[r][c], ref = refName(c, r);
      nameBox.textContent = ref;
      input.value = raw === null || raw === undefined ? "" : String(raw);
      render(); sfx("pop");
      var t = tasks[ti];
      if (!t || solved) { input.readOnly = true; return; }
      if (t.k === "tap") {
        if (ref === t.ref) success("Yes! That's cell " + ref + ".");
        else hint("That's " + ref + ". Find column " + t.ref.charAt(0) + " first, then go down to row " + t.ref.slice(1) + ".");
      } else if (t.k === "find") {
        if (display(c, r) === t.text) success("Yes! " + t.text + " is in cell " + ref + ".");
        else hint("That's " + ref + ". Look for the word " + t.text + ".");
      } else if (t.k === "type" || t.k === "formula" || t.k === "change") {
        if (ref === t.ref) {
          input.readOnly = false; input.focus(); input.select();
          setFb(fb, "neutral", "Now type in the box at the top, then press Enter.");
        } else {
          input.readOnly = true;
          hint("That's " + ref + ". You need cell " + t.ref + ".");
        }
      } else if (t.k === "fill") {
        if (ref === t.ref) setFb(fb, "neutral", "Good. Now press ⬇️ Fill down.");
        else setFb(fb, "", "");
      } else if (t.k === "sort" || t.k === "chart") {
        if (colName(c) === t.col) setFb(fb, "neutral", "Good, that's the " + header(c) + " column. Now press " + (t.k === "chart" ? "📊 Chart." : "the right Sort button."));
        else setFb(fb, "", "");
      }
    }
    function parseInput(txt) {
      if (!txt) return null;
      if (txt.charAt(0) === "=") return "=" + txt.slice(1).replace(/\s+/g, "").toUpperCase();
      var n = txt.replace(/^£/, "").replace(/,/g, "");
      if (/^-?(\d+(\.\d+)?|\.\d+)$/.test(n)) return parseFloat(n);
      return txt;
    }
    function commit() {
      var t = tasks[ti];
      if (!active || input.readOnly || !t || solved) return;
      var txt = input.value.trim();
      var w = t.watch ? parseRef(t.watch) : null;
      var before = w ? display(w.c, w.r) : "";
      var val = parseInput(txt);
      cells[active.r][active.c] = val;
      input.value = val === null ? "" : String(val);
      render();
      if (chartCol !== null) drawChart(chartCol);
      if (t.k === "type") {
        if (val === t.value) success("Yes! " + t.ref + " now says " + display(active.c, active.r) + ".");
        else hint("Type " + t.value + " into " + t.ref + ", then press Enter.");
      } else if (t.k === "change") {
        if (val === t.value) {
          var after = w ? display(w.c, w.r) : "";
          success(w && before !== after ? "Look! " + t.watch + " changed from " + before + " to " + after + " by itself. That's a formula at work." : "Changed!");
        } else hint("Type " + t.value + " into " + t.ref + ", then press Enter.");
      } else if (t.k === "formula") checkFormula(t, txt);
    }
    function checkFormula(t, txt) {
      if (txt.charAt(0) !== "=") { hint("Formulas start with =. Try again."); return; }
      var body = txt.slice(1).replace(/\s+/g, "").toUpperCase();
      if (/[X×÷]/.test(body.replace(/MAX/g, ""))) { hint("Use * to times and / to divide."); return; }
      var got;
      try { got = value(active.c, active.r, {}); } catch (e) { hint("That formula has a mistake. Check the brackets, the colon and the cell names."); return; }
      if (!/[A-Z]\d/.test(body)) { hint("Use cell names like B2, not numbers, so the answer updates by itself."); return; }
      if (t.needs && body.indexOf(t.needs + "(") < 0) { hint("This time, use " + t.needs + "."); return; }
      var want = evalFormula(t.want.slice(1), function (c, r) { return value(c, r, {}); });
      if (typeof got !== "number" || Math.abs(got - want) > 1e-9) { hint("That gives " + display(active.c, active.r) + ". Check your cell names and try again."); return; }
      success("It works! " + t.ref + " = " + display(active.c, active.r) + ". " + tapWord(true) + " it any time to see the formula in the box at the top.");
    }
    function doSort(desc) {
      var t = tasks[ti];
      if (!active) { hint(tapWord(true) + " a cell in the column you want to sort by first."); return; }
      var c = active.c;
      var rows = [];
      for (var r = 1; r < nRows; r++) rows.push({ r: r, k: safe(c, r) });
      rows.sort(function (a, b) {
        var x = a.k, y = b.k, cmp;
        if (typeof x === "number" && typeof y === "number") cmp = x - y;
        else cmp = String(x === null ? "" : x).localeCompare(String(y === null ? "" : y));
        return desc ? -cmp : cmp;
      });
      var next = [cells[0]];
      rows.forEach(function (o, i) {
        next.push(cells[o.r].map(function (raw) {
          return isFormula(raw) ? shiftRows(raw, function (n) { return n === o.r + 1 ? i + 2 : n; }) : raw;
        }));
      });
      cells = next;
      active = { c: c, r: 1 };
      nameBox.textContent = refName(c, 1);
      input.value = cells[1][c] === null ? "" : String(cells[1][c]);
      render(); sfx("pop");
      if (chartCol !== null) drawChart(chartCol);
      if (!t || solved || t.k !== "sort") return;
      if (colName(c) === t.col && !!desc === (t.dir === "desc")) success("Sorted! Every row moved together, so the facts stay with the right " + header(0).toLowerCase() + ".");
      else if (colName(c) !== t.col) hint("That sorted by " + header(c) + ". " + tapWord(true) + " a cell in the " + header(parseRef(t.col + "1").c) + " column first.");
      else hint(desc ? "That put the largest first. Try the other Sort button." : "That put the smallest first. Try the other Sort button.");
    }
    function drawChart(c) {
      chartBox.innerHTML = "";
      var vals = [];
      for (var r = 1; r < nRows; r++) { var v = safe(c, r); vals.push(typeof v === "number" ? v : 0); }
      var max = Math.max.apply(null, vals.concat([1]));
      chartBox.appendChild(el("p", { class: "sh-chart-title" }, "📊 " + header(c) + " for each " + header(0).toLowerCase()));
      vals.forEach(function (v, k) {
        chartBox.appendChild(el("div", { class: "sh-bar-row" },
          el("span", { class: "sh-bar-label" }, display(0, k + 1)),
          el("span", { class: "sh-bar-track" }, el("span", { class: "sh-bar-fill", style: "width:" + Math.max(2, Math.round(v / max * 100)) + "%" })),
          el("span", { class: "sh-bar-val" }, display(c, k + 1))));
      });
    }
    function doChart() {
      var t = tasks[ti];
      if (!active) { hint(tapWord(true) + " a cell in the column you want to chart first."); return; }
      var c = active.c;
      if (typeof safe(c, 1) !== "number") { hint("Charts need numbers. " + tapWord(true) + " a cell in a column with numbers in it."); return; }
      chartCol = c; drawChart(c); sfx("good");
      if (!t || solved || t.k !== "chart") return;
      if (colName(c) === t.col) success("Chart made! The longest bar shows the biggest number.");
      else hint("That's a chart of " + header(c) + ". Try the " + header(parseRef(t.col + "1").c) + " column.");
    }
    function doFill() {
      var t = tasks[ti];
      if (!active) { hint(tapWord(true) + " the cell with the formula first."); return; }
      var raw = cells[active.r][active.c];
      if (!isFormula(raw)) { hint("Fill down copies a formula. " + tapWord(true) + " a cell with a formula in it first."); return; }
      var to = t && t.k === "fill" ? parseInt(t.to, 10) - 1 : nRows - 1;
      var from = active.r;
      for (var r = from + 1; r <= Math.min(to, nRows - 1); r++) {
        var d = r - from;
        cells[r][active.c] = shiftRows(raw, function (n) { return n + d; });
      }
      render(); sfx("good");
      if (!t || solved || t.k !== "fill") return;
      if (refName(active.c, from) === t.ref) success("Copied! " + refName(active.c, from + 1) + " now says " + cells[from + 1][active.c] + ". The cell names changed to match each row.");
      else hint("Fill down from " + t.ref + ".");
    }
    function startTask() {
      var t = tasks[ti];
      solved = false;
      askBox.innerHTML = "";
      var a = askText(t);
      add(askBox, [el("h2", { class: "q-text" }, a), sayBtn(a)]);
      prog.textContent = "📋 Job " + (ti + 1) + " of " + tasks.length;
      opts.innerHTML = ""; nextRow.innerHTML = ""; setFb(fb, "", "");
      input.readOnly = true;
      if (t.k === "read") showRead(t);
    }
    function showRead(t) {
      var p = parseRef(t.ref), right = display(p.c, p.r), pool = [];
      var isNum = typeof safe(p.c, p.r) === "number";
      function maybe(c, r) {
        var d = display(c, r);
        if (d && d !== right && pool.indexOf(d) < 0 && (typeof safe(c, r) === "number") === isNum) pool.push(d);
      }
      for (var r = 1; r < nRows; r++) maybe(p.c, r);
      for (var c = 0; c < nCols; c++) maybe(c, p.r);
      for (var k = 1; isNum && pool.length < 3; k++) {
        var v = safe(p.c, p.r) + k * (k % 2 ? 1 : -1);
        var dv = fmt(v, p.c);
        if (dv !== right && pool.indexOf(dv) < 0) pool.push(dv);
      }
      shuffle([right].concat(shuffle(pool).slice(0, optionCount() - 1))).forEach(function (ch) {
        var b = el("button", { class: "opt", type: "button" }, ch);
        b.addEventListener("click", function () {
          if (solved) return;
          if (ch === right) { b.classList.add("right"); success(t.ask ? "Yes! " + right + "." : "Yes! " + t.ref + " says " + right + "."); }
          else { b.classList.add("wrong"); b.disabled = true; hint(t.hint || "Find column " + t.ref.charAt(0) + ", then go down to row " + t.ref.slice(1) + "."); }
        });
        opts.appendChild(b);
      });
    }
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); commit(); } });
    okBtn.addEventListener("click", commit);
    root.appendChild(el("p", { class: "tip" }, ms.prompt + " It's pretend, so you can't break anything."));
    root.appendChild(prog);
    root.appendChild(askBox);
    root.appendChild(el("div", { class: "sheet" },
      toolsWanted.length ? toolbar : null,
      el("div", { class: "sh-bar" }, nameBox, el("span", { class: "sh-fx", "aria-hidden": "true" }, "fx"), input, okBtn),
      el("div", { class: "sh-wrap" }, table)));
    root.appendChild(opts);
    root.appendChild(chartBox);
    root.appendChild(fb);
    root.appendChild(nextRow);
    render();
    startTask();
  };

  /* ---------- Code the robot: build blocks, run them, debug them ---------- */
  var FACE = { up: 0, right: 1, down: 2, left: 3 };
  var STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  var CMDS = { F: { icon: "⬆️", label: "Forward" }, L: { icon: "↩️", label: "Turn left" }, R: { icon: "↪️", label: "Turn right" } };
  function robotBoard(host, maze, onSolved) {
    var rows = maze.rows, H = rows.length, W = rows[0].length, start = null, goal = null;
    rows.forEach(function (row, y) {
      for (var x = 0; x < W; x++) {
        if (row[x] === "S") start = { x: x, y: y };
        if (row[x] === "G") goal = { x: x, y: y };
      }
    });
    var prog = [], reps = 1, running = false, solved = false, fails = 0;
    function home() { return { x: start.x, y: start.y, d: FACE[maze.face || "right"] }; }
    var bot = home();
    var fb = feedbackEl();
    var board = el("div", { class: "rb-grid", role: "img", "aria-label": "Maze. Get the robot to the battery.", style: "grid-template-columns:repeat(" + W + ",1fr);max-width:" + (W * 66) + "px" });
    var progEl = el("div", { class: "rb-prog", "aria-label": "Your code" });
    var countEl = el("span", { class: "rb-count" });
    function wall(x, y) { return x < 0 || y < 0 || x >= W || y >= H || rows[y][x] === "#"; }
    function drawBoard(crash) {
      board.innerHTML = "";
      for (var y = 0; y < H; y++) {
        for (var x = 0; x < W; x++) {
          var ch = rows[y][x], here = bot.x === x && bot.y === y;
          var cell = el("div", { class: "rb-cell" + (ch === "#" ? " wall" : "") + (ch === "G" ? " goal" : "") + (here && crash ? " crash" : "") });
          if (ch === "#") cell.appendChild(el("span", { class: "emoji" }, "🧱"));
          else if (here) cell.appendChild(el("span", { class: "rb-bot" }, el("span", { class: "emoji" }, ch === "G" ? "⚡" : "🤖"),
            el("span", { class: "rb-face", style: "transform:rotate(" + (bot.d * 90) + "deg)" }, "▲")));
          else if (ch === "G") cell.appendChild(el("span", { class: "emoji" }, "🔋"));
          else if (ch === "S") cell.appendChild(el("span", { class: "rb-start" }, "start"));
          board.appendChild(cell);
        }
      }
    }
    function drawProg(now, bad) {
      progEl.innerHTML = "";
      if (!prog.length) progEl.appendChild(el("span", { class: "rb-empty" }, tapWord(true) + " the blocks below to build your code."));
      prog.forEach(function (c, k) {
        var b = el("button", { class: "rb-block" + (k === now ? " now" : "") + (k === bad ? " bad" : ""), type: "button", "aria-label": "Block " + (k + 1) + ": " + CMDS[c].label + ". " + tapWord(true) + " to remove it." },
          el("span", { class: "rb-n" }, String(k + 1)), el("span", { class: "emoji" }, CMDS[c].icon), el("span", null, CMDS[c].label));
        b.addEventListener("click", function () {
          if (running || solved) return;
          prog.splice(k, 1); sfx("soft"); bot = home(); drawBoard(); drawProg();
        });
        progEl.appendChild(b);
      });
      countEl.textContent = prog.length + (maze.max ? " of " + maze.max : "") + (prog.length === 1 ? " block" : " blocks");
    }
    var palette = el("div", { class: "rb-palette" });
    ["F", "L", "R"].forEach(function (c) {
      palette.appendChild(el("button", { class: "btn rb-add", type: "button", onclick: function () {
        if (running || solved) return;
        if (maze.max && prog.length >= maze.max) { sfx("soft"); setFb(fb, "hint", "Only " + maze.max + " blocks allowed here. Use Repeat to do more with less."); return; }
        prog.push(c); sfx("pop"); bot = home(); drawBoard(); drawProg(); setFb(fb, "", "");
      } }, el("span", { class: "emoji" }, CMDS[c].icon), " " + CMDS[c].label));
    });
    var repOut = el("span", { class: "tool-val" }, "1");
    var repeat = maze.loop ? el("div", { class: "tool-group rb-repeat" }, el("span", { class: "tool-label" }, "🔁 Repeat my code"),
      el("button", { class: "btn small", type: "button", "aria-label": "Fewer times", onclick: function () { if (running || solved) return; reps = Math.max(1, reps - 1); repOut.textContent = reps; sfx("pop"); } }, "−"),
      repOut,
      el("button", { class: "btn small", type: "button", "aria-label": "More times", onclick: function () { if (running || solved) return; reps = Math.min(8, reps + 1); repOut.textContent = reps; sfx("pop"); } }, "+"),
      el("span", { class: "tool-label" }, "times")) : null;
    var runBtn = el("button", { class: "btn big lime", type: "button" }, "▶ Run");
    var clearBtn = el("button", { class: "btn ghost", type: "button" }, "🗑️ Clear");
    clearBtn.addEventListener("click", function () { if (running || solved) return; prog = []; bot = home(); drawBoard(); drawProg(); setFb(fb, "", ""); });
    function tip() { return fails >= 2 && maze.hint ? " Hint: " + maze.hint : ""; }
    runBtn.addEventListener("click", function () {
      if (running || solved) return;
      if (!prog.length) { sfx("soft"); setFb(fb, "hint", "Add some blocks first."); return; }
      running = true; bot = home(); drawBoard(); drawProg();
      var seq = [];
      for (var r = 0; r < reps; r++) prog.forEach(function (c, k) { seq.push(k); });
      var s = 0;
      setFb(fb, "neutral", "Running your code...");
      var timer = setInterval(function () {
        if (!document.body.contains(board)) { clearInterval(timer); return; }
        if (s >= seq.length) {
          clearInterval(timer); running = false; fails++; sfx("soft");
          setFb(fb, "hint", "The robot stopped before the battery. Add more blocks, or fix the ones you have." + tip());
          return;
        }
        var k = seq[s++], c = prog[k];
        if (c === "L") bot.d = (bot.d + 3) % 4;
        else if (c === "R") bot.d = (bot.d + 1) % 4;
        else {
          var nx = bot.x + STEP[bot.d][0], ny = bot.y + STEP[bot.d][1];
          if (wall(nx, ny)) {
            clearInterval(timer); running = false; fails++; sfx("soft");
            drawBoard(true); drawProg(k, k);
            board.classList.remove("shake"); void board.offsetWidth; board.classList.add("shake");
            setFb(fb, "hint", "💥 Bump! Block " + (k + 1) + " sent the robot into a wall. Find the bug, fix it and run it again." + tip());
            return;
          }
          bot.x = nx; bot.y = ny;
        }
        drawBoard(); drawProg(k);
        if (bot.x === goal.x && bot.y === goal.y) {
          clearInterval(timer); running = false; solved = true; sfx("good");
          drawProg();
          setFb(fb, "good", "🔋 Charged! Your code works." + (reps > 1 ? " Your loop did the hard work." : ""));
          onSolved(prog.length, reps);
        }
      }, 420);
    });
    drawBoard(); drawProg();
    add(host, el("div", { class: "rb-wrap" },
      el("div", { class: "rb-left" }, board),
      el("div", { class: "rb-right" },
        el("div", { class: "rb-head" }, el("strong", null, "💻 Your code"), countEl),
        progEl, palette, repeat,
        el("div", { class: "row center" }, runBtn, clearBtn))));
    host.appendChild(fb);
  }
  ENGINES.code = function (root, ms, done) {
    var mazes = ms.mazes.slice(0, countFor(ms.counts, ms.mazes.length));
    var i = 0;
    var prog = el("p", { class: "spot-count" }), head = el("div"), host = el("div"), nextRow = el("div", { class: "row center" });
    function start() {
      var m = mazes[i], ask = m.ask || ms.prompt;
      host.innerHTML = ""; nextRow.innerHTML = ""; head.innerHTML = "";
      prog.textContent = "🤖 Maze " + (i + 1) + " of " + mazes.length;
      add(head, el("div", { class: "task-head" }, el("h2", { class: "q-text" }, ask), sayBtn(ask)));
      robotBoard(host, m, function () {
        var last = i >= mazes.length - 1;
        nextRow.appendChild(el("button", { class: "btn big lime", type: "button", onclick: last ? done : function () { i++; start(); } }, last ? "Finish ✅" : "Next maze ▶"));
      });
    }
    root.appendChild(el("p", { class: "tip" }, "Build your code, then press Run. " + tapWord(true) + " a block to remove it. If it goes wrong, find the bug and try again."));
    add(root, [prog, head, host, nextRow]);
    start();
  };
  function robotRun() {
    var mazes = C.robotRun || [], i = 0;
    var prog = el("p", { class: "spot-count" }), host = el("div"), nextRow = el("div", { class: "row center" });
    function start() {
      host.innerHTML = ""; nextRow.innerHTML = "";
      prog.textContent = "🤖 Maze " + (i + 1) + " of " + mazes.length + " · Best: " + (S.best.robot || 0);
      robotBoard(host, mazes[i], function () {
        if (i + 1 > (S.best.robot || 0)) { S.best.robot = i + 1; save(); toast("🏆 New best: " + (i + 1) + (i ? " mazes" : " maze")); }
        prog.textContent = "🤖 Maze " + (i + 1) + " of " + mazes.length + " · Best: " + (S.best.robot || 0);
        if (i < mazes.length - 1) nextRow.appendChild(el("button", { class: "btn big lime", type: "button", onclick: function () { i++; start(); } }, "Next maze ▶"));
        else { confetti(80); nextRow.appendChild(el("div", { class: "banner good" }, "🏆 You beat every maze! You're a real coder.")); }
      });
    }
    mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "player" },
      el("div", { class: "player-head" },
        el("button", { class: "btn ghost small", type: "button", onclick: function () { goMap(); warmupMenu(); } }, "← Warm-ups"),
        el("div", { class: "ptitle" }, el("p", { class: "kicker" }, "🏃 Warm-up"), el("h1", null, "Robot Run")),
        el("span", { class: "spacer" })),
      el("div", { class: "stage" },
        el("p", { class: "tip" }, "Code the robot to its battery. Each maze is a bit harder. How far can you get?"),
        prog, host, nextRow),
      footer())));
    start();
  }

  /* ---------- Teach the AI: it learns from examples, so better examples make a better AI ---------- */
  ENGINES.train = function (root, ms, done) {
    var items = {};
    ms.items.forEach(function (it) { items[it.id] = it; });
    var train = ms.start.slice(), added = {}, tests = 0, best = -1, won = false;
    var fb = feedbackEl();
    var robo = el("div", { class: "robo-say", "aria-live": "polite" });
    var panel = el("div", { class: "train-panel" });
    var results = el("div", { class: "train-results" });
    var optsEl = el("div", { class: "train-opts" });
    var finishRow = el("div", { class: "row center" });
    function guess(it) {
      var yes = 0, no = 0;
      train.forEach(function (id) { var t = items[id]; if (t.colour === it.colour) { if (t.label) yes++; else no++; } });
      return yes > no ? true : no > yes ? false : null;
    }
    function say(t) { robo.innerHTML = ""; add(robo, [el("span", { class: "emoji robo-face" }, "🤖"), el("span", { class: "robo-text" }, t)]); }
    function name(label) { return (label ? ms.yes : ms.no).toLowerCase(); }
    function drawPanel() {
      panel.innerHTML = "";
      [[true, ms.yes], [false, ms.no]].forEach(function (pair) {
        var row = el("div", { class: "train-row" }, el("span", { class: "train-label" }, pair[1]));
        train.filter(function (id) { return items[id].label === pair[0]; }).forEach(function (id) {
          var it = items[id];
          row.appendChild(el("span", { class: "train-item" + (added[id] ? " new" : ""), title: it.name },
            el("span", { class: "emoji" }, it.pic), el("span", { class: "train-col" }, it.colour)));
        });
        panel.appendChild(row);
      });
    }
    var testBtn = el("button", { class: "btn big yellow", type: "button" }, "🧪 Test Robo");
    testBtn.addEventListener("click", function () {
      if (won) return;
      tests++;
      results.innerHTML = "";
      var right = 0;
      ms.test.forEach(function (id) {
        var it = items[id], g = guess(it), ok = g === it.label;
        if (ok) right++;
        results.appendChild(el("div", { class: "train-res " + (ok ? "ok" : "bad") },
          el("span", { class: "emoji" }, it.pic),
          el("span", { class: "train-name" }, it.name),
          el("span", { class: "train-guess" }, "Robo says: " + (g === null ? "Not sure 🤷" : g ? ms.yes : ms.no)),
          el("span", { class: "emoji" }, ok ? "✅" : "❌")));
      });
      var n = ms.test.length;
      if (right === n) {
        won = true; sfx("win"); confetti(40);
        say(ms.winSay);
        setFb(fb, "good", "Robo got " + right + " out of " + n + "! Better examples make a better AI.");
        testBtn.disabled = true; optsEl.classList.add("done");
        finishRow.appendChild(el("button", { class: "btn big lime", type: "button", onclick: done }, "Finish ✅"));
      } else if (tests === 1) {
        sfx("soft"); say(ms.firstSay);
        setFb(fb, "hint", "Robo got " + right + " out of " + n + ". Look at the examples it learned from. Can you see why?");
        showOpts();
      } else {
        sfx("pop");
        say(right > best ? "I'm getting better! Teach me some more." : "Hmm, that didn't help me much.");
        setFb(fb, "hint", "Robo got " + right + " out of " + n + ". " + (tests >= 3 ? ms.hint : "Keep teaching it, then test again."));
      }
      best = Math.max(best, right);
      if (!won) testBtn.textContent = "🧪 Test Robo again";
    });
    function showOpts() {
      optsEl.innerHTML = "";
      optsEl.appendChild(el("h2", { class: "q-text" }, ms.addPrompt));
      var grid = el("div", { class: "order-tray" });
      ms.options.forEach(function (id) {
        var it = items[id];
        var b = el("button", { class: "order-card", type: "button" }, el("span", { class: "emoji" }, it.pic), el("span", null, it.name + " (" + it.colour + ")"));
        b.addEventListener("click", function () {
          if (added[id] || won) return;
          added[id] = true; train.push(id); b.disabled = true; b.classList.add("used");
          sfx("pop"); drawPanel();
          var known = ms.start.some(function (sid) { return items[sid].colour === it.colour && items[sid].label === it.label; });
          say(known ? "I already know " + it.colour + " " + name(it.label) + ". Show me something different!" : "Ooh, " + it.colour + " " + name(it.label) + "? I didn't know that!");
          setFb(fb, "neutral", "Added to Robo's examples. Test it again when you're ready.");
        });
        grid.appendChild(b);
      });
      optsEl.appendChild(grid);
    }
    root.appendChild(el("div", { class: "task-head" }, el("h2", { class: "q-text" }, ms.prompt), sayBtn(ms.prompt)));
    root.appendChild(robo);
    root.appendChild(el("p", { class: "train-title" }, "📚 What Robo learned from"));
    root.appendChild(panel);
    root.appendChild(el("div", { class: "row center" }, testBtn));
    root.appendChild(results);
    root.appendChild(optsEl);
    root.appendChild(fb);
    root.appendChild(finishRow);
    say(ms.introSay);
    drawPanel();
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
      var hide = hardMode();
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
          el("span", { class: "emoji big" }, "🔤"), el("strong", null, "Word Up"), el("span", { class: "small" }, "Best streak: " + (S.best.words || 0) + " words")),
        el("button", { class: "warm-card", type: "button", onclick: function () { m.close(); robotRun(); } },
          el("span", { class: "emoji big" }, "🤖"), el("strong", null, "Robot Run"), el("span", { class: "small" }, "Best: " + (S.best.robot || 0) + " mazes"))),
      el("div", { class: "row end" }, el("button", { class: "btn ghost", type: "button", onclick: function () { m.close(); } }, "Close"))));
  }

  function typingGame() {
    var words = shuffle(C.typingWords[S.difficulty] || (hardMode() ? C.typingWords.spicy : C.typingWords.normal));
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
    var size = S.difficulty === "chilled" ? 92 : S.difficulty === "elite" ? 46 : S.difficulty === "spicy" ? 54 : 72;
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
    var lens = S.difficulty === "chilled" ? [3, 4] : hardMode() ? [5] : [4, 5];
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
      el("div", { class: "row center" }, hardMode() ? null : hintBtn),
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
    function toggle(label, key, after) {
      var b = el("button", { class: "switch", type: "button", role: "switch", "aria-checked": String(!!S[key]), "aria-label": label }, S[key] ? "On" : "Off");
      b.addEventListener("click", function () {
        S[key] = !S[key]; save();
        b.setAttribute("aria-checked", String(S[key])); b.textContent = S[key] ? "On" : "Off";
        sfx("pop");
        if (after) after();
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
      toggle("Bigger text", "bigText", applyBigText),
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
      el("p", { class: "lead" }, "Your teacher has a 3-picture code for each world. Tap the pictures in order."),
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
      } else if (C.finishCode && code === C.finishCode.join("")) {
        S.finishOpen = true; save(); sfx("win");
        setFb(fb, "good", "The Finish Line is open! 🏆");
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
    m = modal(el("div", { class: "center" }, el("h2", null, "🔐 Teacher menu"), el("p", { class: "small" }, "Enter the 4-digit PIN from the teacher page."), dots, pad,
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
    var emailIn = el("input", { class: "type-input email-input", type: "email", autocomplete: "off", spellcheck: "false", placeholder: "you@school.net", "aria-label": "Teacher email" });
    emailIn.value = teacherEmail();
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
      el("p", { class: "set-label" }, "Finish Line (week 10)"),
      el("div", { class: "row wrap" },
        act("Open the Finish Line", function () { S.finishOpen = true; }),
        el("button", { class: "btn small", type: "button", onclick: function () {
          if (finishDone()) { m.close(); mount(el("main", { class: "screen sl" }, el("p", { class: "kicker" }, "🏆 Finish Line"), el("h1", null, "Finish Line results"),
            finishCard(S.finishLine, S.startLine), el("div", { class: "row center" }, el("button", { class: "btn big lime", type: "button", onclick: goMap }, "Back to map 🗺️")), footer())); }
          else toast("No Finish Line results on this laptop yet.");
        } }, "See Finish Line results")),
      el("p", { class: "set-label" }, "Time on task"),
      el("p", { class: "small" }, "How long this pupil has spent on each mission on this laptop. Only you can see this."),
      el("div", { class: "row wrap" }, el("button", { class: "btn small", type: "button", onclick: function () { m.close(); timeScreen(); } }, "See time on task")),
      el("p", { class: "set-label" }, "Progress emails"),
      el("p", { class: "small" }, "Pupils' Send my progress emails go to this address. It's saved on this laptop only."),
      el("div", { class: "row wrap" }, emailIn, el("button", { class: "btn small", type: "button", onclick: function () {
        try { localStorage.setItem(TEACHER_EMAIL_KEY, emailIn.value.trim()); } catch (e) {}
        toast(emailIn.value.trim() ? "Email saved ✓" : "Email cleared ✓");
      } }, "Save email")),
      el("p", { class: "set-label" }, "Careful"),
      el("div", { class: "row wrap" }, resetBtn),
      el("div", { class: "row end" }, el("button", { class: "btn lime", type: "button", onclick: function () { m.close(); if (S.character) goMap(); } }, "Done"))), { wide: true });
  }

  function timeScreen() {
    var T = S.time || {}, total = 0, count = 0, text = ["World\tLevel\tMission\tMinutes\tOpened"];
    // shown: the level name on its first row only; level: always, for the copied table
    function row(wName, shown, level, title, key) {
      var r = T[key];
      if (r) { total += r.s; count++; text.push([wName, level, title, (r.s / 60).toFixed(1), r.n].join("\t")); }
      return el("tr", { class: r ? null : "none" },
        el("td", null, shown), el("td", null, title),
        el("td", { class: "num" }, r ? fmtTime(r.s) : "–"), el("td", { class: "num" }, r ? String(r.n) : "–"));
    }
    function table(rows) {
      return el("div", { class: "time-wrap" }, el("table", { class: "time-table" },
        el("thead", null, el("tr", null, el("th", null, "Level"), el("th", null, "Mission"), el("th", { class: "num" }, "Time"), el("th", { class: "num" }, "Opened"))),
        el("tbody", null, rows)));
    }
    function sum(keys) { return keys.reduce(function (a, k) { return a + (T[k] ? T[k].s : 0); }, 0); }
    var parts = [];
    C.worlds.forEach(function (w) {
      var rows = [], keys = [], wName = "World " + w.num;
      w.levels.forEach(function (lv) {
        var all = lv.missions.map(function (ms) { return { t: ms.title, k: lv.id + "|" + ms.id }; });
        if (lv.side) all.push({ t: "💎 " + lv.side.title, k: lv.id + "|side" });
        all.forEach(function (x, i) { keys.push(x.k); rows.push(row(wName, i === 0 ? lv.title : "", lv.title, x.t, x.k)); });
      });
      [[w.id + "|fixit", "🛠️ Fix-it round"], [w.id + "|career", "💼 Career Mode"]].forEach(function (x) { keys.push(x[0]); rows.push(row(wName, "", "", x[1], x[0])); });
      parts.push(el("h2", { class: "time-head" }, el("span", { class: "emoji" }, w.icon), " World " + w.num + ": " + w.name, el("span", { class: "learn-count" }, fmtTime(sum(keys)))), table(rows));
    });
    var krows = [], kkeys = [];
    (C.ks4.missions || []).forEach(function (ms, i) { var k = "ks4|" + ms.id; kkeys.push(k); krows.push(row("KS4", i === 0 ? "KS4 Taster" : "", "KS4 Taster", ms.title, k)); });
    parts.push(el("h2", { class: "time-head" }, el("span", { class: "emoji" }, "🎓"), " KS4 Taster", el("span", { class: "learn-count" }, fmtTime(sum(kkeys)))), table(krows));
    var fb = feedbackEl();
    var copy = el("button", { class: "btn", type: "button" }, "📋 Copy as a table");
    copy.addEventListener("click", function () {
      var t = text.join("\n");
      function ok() { sfx("good"); setFb(fb, "good", "Copied. Paste it into Excel or your notes."); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { setFb(fb, "hint", "Copying didn't work on this laptop."); });
      else setFb(fb, "hint", "Copying didn't work on this laptop.");
    });
    mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "screen" },
      el("p", { class: "kicker" }, "🧑‍🏫 Teacher only"),
      el("h1", null, "Time on task"),
      el("p", { class: "lead" }, count ? "Total: " + fmtTime(total) + " on " + count + (count === 1 ? " mission" : " missions") + " on this laptop." : "No time recorded on this laptop yet."),
      el("p", { class: "small" }, "Only active time counts: the clock pauses when Level Up is in the background, or when nobody has touched anything for 90 seconds, unless a clip is playing. Opened is how many times the pupil started it. Career Mode time only covers the Level Up screen, not the work done in Word, Excel or other apps."),
      parts,
      el("div", { class: "row center" }, copy, el("button", { class: "btn big lime", type: "button", onclick: goMap }, "Back to map 🗺️")),
      fb,
      footer())));
  }

  /* ================= KS4 Taster world ================= */
  function ks4Data() { return S.ks4done || (S.ks4done = {}); }
  function ks4AllDone() { var d = ks4Data(); return (C.ks4.missions || []).every(function (m) { return d[m.id]; }); }
  function ks4World() {
    var picks = S.ks4plan || [];
    return {
      id: "ks4", num: "KS4", name: "KS4 Taster", ocn: "KS4 Ready", certLabel: "KS4 Taster",
      certTitle: "the KS4 Taster",
      certSub: "and is KS4 Ready 🎓" + (picks.length ? "  ·  My units: " + picks.join(", ") : ""),
      certMail: "I finished the KS4 Taster in Level Up and I'm KS4 Ready!" + (picks.length ? " The units I'd like to study are: " + picks.join(", ") + "." : "")
    };
  }
  function runKs4(ms) {
    var stage = el("div", { class: "stage" });
    var head = el("div", { class: "player-head" },
      el("button", { class: "btn ghost small", type: "button", onclick: ks4Screen }, "← Back"),
      el("div", { class: "ptitle" }, el("p", { class: "kicker" }, "🎓 KS4 Taster"), el("h1", null, ms.title)),
      el("span", { class: "spacer" }),
      el("span", { class: "pill", title: "Difficulty" }, diff().icon + " " + diff().label));
    mount(el("main", { class: "player" }, head, stage, footer()));
    timeOn("ks4|" + ms.id);
    (ENGINES[ms.type] || ENGINES.quiz)(stage, ms, function () {
      var d = ks4Data(), first = !d[ms.id];
      d[ms.id] = true; save(); sfx("win");
      var all = ks4AllDone();
      if (all && C.ks4.learnt && !rateRec("ks4").seen) learntScreen({ id: "ks4" }, celebrate); else celebrate();
      function celebrate() {
      mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "screen center" },
        el("div", { class: "celebrate" },
          el("span", { class: "emoji big-emoji" }, all ? "🎓" : ms.icon),
          el("p", { class: "kicker" }, "KS4 Taster"),
          el("h1", null, first ? "Taster done!" : "Done again!"),
          el("p", { class: "lead" }, all ? "You've tried every taster. You're KS4 Ready!" : "On to the next taster."),
          el("div", { class: "row center" },
            all ? el("button", { class: "btn big yellow", type: "button", onclick: function () { certificateScreen(ks4World()); } }, "📜 Get your KS4 Ready certificate") : null,
            el("button", { class: "btn big lime", type: "button", onclick: function () {
              var nxt = (C.ks4.missions || []).filter(function (m) { return !ks4Data()[m.id]; })[0];
              if (nxt) runKs4(nxt); else ks4Screen();
            } }, all ? "Back to the KS4 Taster" : "Next taster ▶")),
          progressBtn()),
        footer())));
      confetti(all ? 120 : 50);
      }
    });
  }
  function ks4Screen() {
    var d = ks4Data(), ms = C.ks4.missions || [], picks = S.ks4plan || [];
    var list = el("div", { class: "mission-list ks4-list" });
    ms.forEach(function (m, i) {
      var done = !!d[m.id], open = done || i === 0 || S.teacherOpen || !!d[ms[i - 1].id];
      list.appendChild(el("button", {
        class: "mission-btn" + (done ? " done" : "") + (open ? "" : " locked"), type: "button", "aria-disabled": String(!open),
        onclick: function () { if (!open) { toast("🔒 Finish taster " + i + " first."); return; } runKs4(m); }
      }, el("span", { class: "mnum" }, done ? "⭐" : open ? String(i + 1) : "🔒"),
        el("span", { class: "mtitle" }, el("span", { class: "emoji" }, m.icon + " "), m.title),
        el("span", { class: "mstate" }, done ? "Done ✓" : open ? "Go ▶" : "🔒")));
    });
    var cards = el("div", { class: "unit-grid" });
    C.ks4.units.forEach(function (u) {
      var tried = u.world && S.bosses[u.world], picked = picks.indexOf(u.name) >= 0;
      cards.appendChild(el("div", { class: "unit" + (tried ? " tried" : "") + (picked ? " picked" : "") },
        el("span", { class: "emoji big" }, u.pic), el("strong", null, u.name),
        el("span", { class: "small" }, picked ? "📋 In your plan" + (tried ? " · ✅ tried" : "") : tried ? "✅ You've tried this" : u.world ? "In Level Up" : "New at KS4")));
    });
    mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "screen" },
      el("p", { class: "kicker" }, "🎓 Secret world"),
      el("h1", null, C.ks4.title),
      el("p", { class: "lead" }, C.ks4.intro),
      list,
      ks4AllDone() ? el("div", { class: "row center" }, el("button", { class: "btn big yellow", type: "button", onclick: function () { certificateScreen(ks4World()); } },
        "📜 KS4 Ready certificate" + (S.certs.ks4 ? " ✓" : ""))) : null,
      el("h2", null, "The real units"),
      el("p", null, C.ks4.unitsIntro),
      cards,
      el("div", { class: "row center" }, el("button", { class: "btn big lime", type: "button", onclick: goMap }, "Back to map 🗺️")),
      footer())));
  }
  /* Pick units for a KS4 plan */
  ENGINES.plan = function (root, ms, done) {
    var picks = (S.ks4plan || []).slice(), need = ms.pick || 3;
    var fb = feedbackEl();
    var grid = el("div", { class: "unit-grid pick" });
    var countEl = el("p", { class: "spot-count" });
    var finishRow = el("div", { class: "row center" });
    function draw() {
      grid.innerHTML = "";
      C.ks4.units.forEach(function (u) {
        var on = picks.indexOf(u.name) >= 0, tried = u.world && S.bosses[u.world];
        var b = el("button", { class: "unit" + (on ? " picked" : "") + (tried ? " tried" : ""), type: "button", "aria-pressed": String(on) },
          el("span", { class: "emoji big" }, u.pic), el("strong", null, u.name),
          el("span", { class: "small" }, on ? "📋 Picked" : tried ? "✅ You've tried this" : u.world ? "In Level Up" : "New at KS4"));
        b.addEventListener("click", function () {
          var k = picks.indexOf(u.name);
          if (k >= 0) picks.splice(k, 1);
          else if (picks.length >= need) { sfx("soft"); setFb(fb, "hint", "You've picked " + need + ". " + tapWord(true) + " one you've picked to swap it."); return; }
          else picks.push(u.name);
          sfx("pop"); setFb(fb, "", ""); draw();
        });
        grid.appendChild(b);
      });
      countEl.textContent = "📋 Picked: " + picks.length + " of " + need;
      finishRow.innerHTML = "";
      if (picks.length === need) {
        setFb(fb, "good", "Great picks! Your units will go on your KS4 Ready certificate.");
        finishRow.appendChild(el("button", { class: "btn big lime", type: "button", onclick: function () { S.ks4plan = picks.slice(); save(); done(); } }, "Save my plan ✅"));
      }
    }
    root.appendChild(el("div", { class: "task-head" }, el("h2", { class: "q-text" }, ms.prompt), sayBtn(ms.prompt)));
    if (ms.tip) root.appendChild(el("p", { class: "tip" }, ms.tip));
    root.appendChild(countEl);
    root.appendChild(grid);
    root.appendChild(fb);
    root.appendChild(finishRow);
    draw();
  };

  /* ================= Send my progress to my teacher ================= */
  var TEACHER_EMAIL_KEY = "levelup-teacher-email";
  function teacherEmail() {
    try { return localStorage.getItem(TEACHER_EMAIL_KEY) || C.teacherEmail || ""; } catch (e) { return C.teacherEmail || ""; }
  }
  function shortDate(iso, long) {
    return new Date(iso || Date.now()).toLocaleDateString("en-GB", long ? { weekday: "short", day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short", year: "numeric" });
  }
  function progressReport() {
    var lines = [], row = [], ch = character(), sl = S.startLine;
    var tStars = 0, tBadges = 0, tCareer = 0;
    lines.push("Level Up progress report");
    lines.push("Sent: " + shortDate(null, true));
    if (ch) lines.push("Character: " + ch.name);
    lines.push("Level: " + diff().label);
    var CONF_NAMES = { good: "good with computers", like: "likes computers", safe: "safe online", job: "wants a tech job" };
    function confText(c) {
      var t = C.startLine.confidence.map(function (x) { return CONF_NAMES[x.id] + " " + ((c || {})[x.id] || "?"); }).join(", ");
      return t.charAt(0).toUpperCase() + t.slice(1);
    }
    function confVals(c) { return C.startLine.confidence.map(function (x) { return (c || {})[x.id] || ""; }); }
    var putOff = (sl && sl.putOff || []).map(function (id) { var x = C.startLine.putOff.filter(function (q) { return q.id === id; })[0]; return x ? x.t : id; });
    var hadStart = sl && sl.done && !sl.skipped, fl = S.finishLine;
    lines.push("Start Line: " + (!sl || !sl.done ? "not done yet" : sl.skipped ? "skipped (" + shortDate(sl.date) + ")" :
      "done " + shortDate(sl.date) + ". Skills " + sl.skills + "/5, knowledge " + sl.knowledge + "/8, total " + sl.total + "/13. " +
      confText(sl.conf) + " (1 to 3). Puts them off: " + (putOff.length ? putOff.join(", ") : "nothing picked") + "."));
    if (fl && fl.done) lines.push("Finish Line: done " + shortDate(fl.date) + ". Skills " + fl.skills + "/5, knowledge " + fl.knowledge + "/8, total " + fl.total + "/13" +
      (hadStart ? (fl.total === sl.total ? " (same as the Start Line)" : " (" + (fl.total > sl.total ? "+" : "") + (fl.total - sl.total) + " since the Start Line)") : "") + ". " + confText(fl.conf) + ".");
    lines.push("");
    C.worlds.forEach(function (w) {
      var parts = [], sides = 0;
      w.levels.forEach(function (lv, k) {
        if (lv.boss) return;
        var st = starsFor(lv), d = S.levels[lv.id];
        tStars += st; row.push(st);
        if (d && d.side) sides++;
        parts.push("Level " + (k + 1) + " " + st + "/3");
      });
      var boss = !!S.bosses[w.id], career = !!(S.career[w.id] && S.career[w.id].done);
      if (boss) tBadges++;
      if (career) tCareer++;
      row.push(sides, boss ? "Y" : "N", career ? "Y" : "N");
      lines.push("World " + w.num + " " + w.name + ": " + parts.join(", ") + ", side quests " + sides + "/3, boss " + (boss ? "Yes" : "No") +
        ", Career Mode " + (career ? "Yes" : "No") + (S.certs[w.id] ? ", certificate Yes" : ""));
    });
    lines.push("");
    function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
    lines.push("Totals: " + plural(tStars, "star") + ", " + plural(tBadges, "badge") + ", " + plural(tCareer, "Career Mode job"));
    var kd = ks4Data(), kn = (C.ks4.missions || []).filter(function (m) { return kd[m.id]; }).length;
    lines.push("KS4 Taster: " + (!S.ks4 ? "not open yet" : kn + " of " + C.ks4.missions.length + " tasters") +
      ((S.ks4plan || []).length ? ", units picked: " + S.ks4plan.join(", ") : ""));
    var learnt = [];
    function learntSummary(w, label) {
      var r = ((S.rate || {})[w.id] || {}).r || [], cov = [];
      learntItems(w).forEach(function (it, i) { if (learntCovered(w, it)) cov.push({ t: it.t, v: r[i] }); });
      if (!cov.length) return;
      function n(v) { return cov.filter(function (x) { return x.v === v; }).length; }
      var none = cov.filter(function (x) { return !x.v; }).length;
      learnt.push(label + ": " + n(3) + " got it, " + n(2) + " getting there, " + n(1) + " not yet" + (none ? ", " + none + " not rated" : ""));
      cov.forEach(function (x) { if (x.v === 1) learnt.push("  Not yet: " + x.t); });
      cov.forEach(function (x) { if (x.v === 2) learnt.push("  Getting there: " + x.t); });
    }
    C.worlds.forEach(function (w) { if (w.learnt) learntSummary(w, "World " + w.num); });
    if (S.ks4 && C.ks4.learnt) learntSummary({ id: "ks4" }, "KS4 Taster");
    if (learnt.length) { lines.push(""); lines.push("What I've learnt (my own rating):"); lines = lines.concat(learnt); }
    lines.push("");
    lines.push("For the class tracker: click the cell named, then paste the line under it.");
    if (hadStart) {
      lines.push("Start Line Skills /5 cell:");
      lines.push([sl.skills, sl.knowledge].concat(confVals(sl.conf), [putOff.join(", ") || "nothing picked"]).join("\t"));
    }
    lines.push("World 1 Level 1 stars cell:");
    lines.push(row.join("\t"));
    if (fl && fl.done) {
      lines.push("Finish Line Skills /5 cell:");
      lines.push([fl.skills, fl.knowledge].concat(confVals(fl.conf)).join("\t"));
    }
    return lines.join("\n");
  }
  function progressBtn() {
    return el("div", { class: "row center progress-row" },
      el("button", { class: "btn progress-btn", type: "button", onclick: progressScreen }, "📤 Send my progress to my teacher"));
  }
  function aOrAn(word) { return /^[aeiou]/i.test(word) ? "an " : "a "; }
  function progressScreen() {
    var text = progressReport(), to = teacherEmail(), touch = isTouch();
    var fb = feedbackEl();
    var pre = el("pre", { class: "report", tabindex: "0", "aria-label": "Your progress report" }, text);
    var mail = el("a", {
      class: "btn big lime", role: "button",
      href: "mailto:" + encodeURIComponent(to).replace(/%40/g, "@") + "?subject=" + encodeURIComponent("Level Up progress") + "&body=" + encodeURIComponent(text)
    }, "📧 Email it to my teacher");
    mail.addEventListener("click", function () {
      S.lastReport = new Date().toISOString(); save(); sfx("good");
      setFb(fb, "good", "Your email should open now. Check it's going to your teacher, then press Send. Nothing opened? Use Copy it instead.");
    });
    var copy = el("button", { class: "btn", type: "button" }, "📋 Copy it");
    copy.addEventListener("click", function () {
      function ok() { sfx("good"); setFb(fb, "good", "Copied! Open your email, start a new message to your teacher and paste it" + (touch ? "." : " with Ctrl + V.")); }
      function fallback() {
        try {
          var r = document.createRange(); r.selectNodeContents(pre);
          var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
          if (document.execCommand("copy")) ok(); else throw new Error("no copy");
        } catch (e) { setFb(fb, "hint", "Select the report below and copy it" + (touch ? "." : " with Ctrl + C.")); }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
    });
    mount(el("div", { class: "map-screen" }, topbar(), el("main", { class: "screen" },
      el("p", { class: "kicker" }, "📤 My progress"),
      el("h1", null, "Send my progress to my teacher"),
      el("p", { class: "lead" }, to
        ? "Your school email will open with this report, ready to send to " + to + "."
        : "Your school email will open with this report. Type your teacher's email address in the To box, then press Send."),
      el("div", { class: "row center" }, mail, copy, el("button", { class: "btn ghost", type: "button", onclick: goMap }, "Back to map 🗺️")),
      fb,
      pre,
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
  applyBigText();
  if (!S.character) welcome(); else goMap();
})();
