(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const home = $("home"), play = $("play"), stage = $("stage"), dotsEl = $("dots");
  const done = $("done"), statusEl = $("status"), shelf = $("shelf");
  const KEY = "melo-stars", ROUNDS = 5, SLOTS = 10;

  const LETTERS = "ABCDMOPSTL".split("");
  const NUMBER_ROUNDS = [[1, 2], [2, 3], [1, 2, 3], [4, 5], [3, 4, 5]];
  const PICS = ["🐸", "🚗", "🐱", "⚽", "🦖", "🚁", "🐧", "🍎", "🦋", "🚂"];
  const SHAPES = {
    circle: { color: "#ff7a6b", d: '<circle cx="50" cy="50" r="40"/>' },
    square: { color: "#3ec1d3", d: '<rect x="12" y="12" width="76" height="76" rx="8"/>' },
    triangle: { color: "#ffb703", d: '<path d="M50 10 L92 86 H8 Z"/>' },
    star: { color: "#a98bff", d: '<path d="M50 8 L61 38 L93 39 L68 59 L77 91 L50 73 L23 91 L32 59 L7 39 L39 38 Z"/>' }
  };

  let stars = loadStars();
  let s = null;           // current session
  let lastGame = null;

  function loadStars() {
    try { return Math.max(0, parseInt(localStorage.getItem(KEY) || "0", 10) || 0); } catch (e) { return 0; }
  }
  function saveStars() {
    try { localStorage.setItem(KEY, String(stars)); } catch (e) { /* storage unavailable */ }
  }
  const say = (t) => { statusEl.textContent = t; };
  const shuffle = (a) => {
    const r = [...a];
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  };
  const svg = (k, fill) =>
    `<svg viewBox="0 0 100 100" aria-hidden="true" fill="${fill}" stroke="${fill}" stroke-width="6" stroke-linejoin="round">${SHAPES[k].d}</svg>`;

  function renderShelf() {
    const filled = stars === 0 ? 0 : (stars % SLOTS || SLOTS);
    const full = stars > 0 ? Math.floor((stars - 1) / SLOTS) : 0;
    let html = "";
    for (let i = 0; i < SLOTS; i++) html += `<span class="star${i < filled ? " on" : ""}">★</span>`;
    if (full > 0) html += `<span class="count">🏅×${full}</span>`;
    shelf.innerHTML = html;
    shelf.setAttribute("aria-label", stars + (stars === 1 ? " star" : " stars"));
  }

  function pickShapes() {
    const keys = Object.keys(SHAPES), out = [];
    let prev = null;
    for (let i = 0; i < ROUNDS; i++) {
      const opts = keys.filter((k) => k !== prev);
      prev = opts[Math.floor(Math.random() * opts.length)];
      out.push(prev);
    }
    return out;
  }

  function start(game) {
    lastGame = game;
    const rounds =
      game === "letters" ? shuffle(LETTERS).slice(0, ROUNDS) :
      game === "numbers" ? NUMBER_ROUNDS :
      game === "mouse" ? shuffle(PICS).slice(0, ROUNDS) :
      pickShapes();
    s = { game, rounds, round: 0, step: 0, misses: 0, locked: false };
    home.hidden = true; done.hidden = true; play.hidden = false;
    dotsEl.innerHTML = Array.from({ length: ROUNDS }, () => '<span class="star">★</span>').join("");
    renderRound();
  }

  function renderRound() {
    s.step = 0; s.misses = 0; s.locked = false;
    const t = s.rounds[s.round];
    if (s.game === "letters") {
      stage.innerHTML = `<div class="card" id="target"><div class="letter">${t}</div></div><div class="keycap" id="keycap">${t}</div>`;
    } else if (s.game === "numbers") {
      stage.innerHTML = `<div class="boxes" id="target">${t.map((n, i) => `<div class="box${i === 0 ? " next" : ""}">${n}</div>`).join("")}</div>`;
    } else if (s.game === "mouse") {
      const pool = shuffle([t, ...shuffle(PICS.filter((x) => x !== t)).slice(0, 5)]);
      stage.innerHTML = `<div class="card target pic">${t}</div><div class="choices">${pool.map((x) => `<button class="choice" type="button" data-v="${x}">${x}</button>`).join("")}</div>`;
    } else {
      const pool = shuffle([t, ...shuffle(Object.keys(SHAPES).filter((x) => x !== t)).slice(0, 2)]);
      stage.innerHTML = `<div class="card target">${svg(t, "#d5deeb")}</div><div class="choices">${pool.map((k) => `<button class="choice" type="button" data-v="${k}" aria-label="${k}">${svg(k, SHAPES[k].color)}</button>`).join("")}</div>`;
    }
  }

  function miss(el) {
    s.misses++;
    if (el) { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
    say("Try again");
    if (s.misses >= 3) showHint();
  }

  function showHint() {
    const t = String(s.rounds[s.round]);
    let el = null;
    if (s.game === "letters") el = $("keycap");
    else if (s.game === "numbers") el = stage.querySelector(".box.next");
    else el = [...stage.querySelectorAll(".choice")].find((b) => b.dataset.v === t);
    if (el) el.classList.add("hint");
    say("Here is a hint");
  }

  function win(el) {
    const me = s;
    me.locked = true;
    if (el) el.classList.add("glow");
    stars++; saveStars();
    const dot = dotsEl.children[me.round];
    if (dot) dot.classList.add("on", "pop");
    say("Star!");
    setTimeout(() => {
      if (s !== me) return;
      if (me.round === ROUNDS - 1) finish();
      else { me.round++; renderRound(); }
    }, 1000);
  }

  function finish() {
    done.hidden = false;
    say("All done");
  }

  function goHome() {
    s = null;
    done.hidden = true; play.hidden = true; home.hidden = false;
    renderShelf();
  }

  function numberKey(n) {
    const seq = s.rounds[s.round], boxes = stage.querySelectorAll(".box");
    if (n === seq[s.step]) {
      boxes[s.step].classList.remove("next", "hint");
      boxes[s.step].classList.add("done");
      s.step++; s.misses = 0;
      if (s.step === seq.length) win($("target"));
      else boxes[s.step].classList.add("next");
    } else {
      miss(boxes[s.step]);
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (s || !done.hidden) goHome(); return; }
    if (!s || s.locked || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (s.game === "letters" && /^[a-z]$/i.test(e.key)) {
      if (e.key.toUpperCase() === s.rounds[s.round]) win($("target"));
      else miss($("target"));
    } else if (s.game === "numbers" && /^[0-9]$/.test(e.key)) {
      numberKey(Number(e.key));
    }
  });

  stage.addEventListener("click", (e) => {
    const b = e.target.closest(".choice");
    if (!b || !s || s.locked) return;
    if (b.dataset.v === String(s.rounds[s.round])) win(b); else miss(b);
  });

  document.querySelectorAll("[data-game]").forEach((b) => b.addEventListener("click", () => start(b.dataset.game)));
  $("homeBtn").addEventListener("click", goHome);
  $("doneHomeBtn").addEventListener("click", goHome);
  $("againBtn").addEventListener("click", () => start(lastGame));

  renderShelf();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }
})();
