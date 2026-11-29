// Livello 16 — Le stelle di Ceresole (finale). Notte stellata sul lago, noi due sdraiati sul prato visti da dietro.
// Nel cielo è nascosta una costellazione, ma le sue stelle sono uguali a tutte le altre.
// Ogni stella cadente presa al volo disegna qualche pezzo della figura (in ordine casuale).
// Lui deve indovinare cos'è e scriverlo: nessun suggerimento, nessuna risposta tra cui scegliere.
// Quattro costellazioni: un cuore, la nostra 500, il Nivolet, le nostre iniziali.
import { Level } from "./base.js";
import { el, esc, pick } from "../js/ui.js";
import { PAL } from "../js/characters.js";

// lettere in "font a tratti": ogni lettera è una lista di tratti, ogni tratto una lista di punti (0..1, y verso il basso)
const FONT = {
  A: [[[0, 1], [0.5, 0], [1, 1]], [[0.25, 0.55], [0.75, 0.55]]],
  B: [[[0, 1], [0, 0], [0.65, 0], [0.88, 0.14], [0.85, 0.36], [0.6, 0.5], [0, 0.5]], [[0.6, 0.5], [0.92, 0.66], [0.9, 0.88], [0.65, 1], [0, 1]]],
  C: [[[0.92, 0.15], [0.6, 0], [0.22, 0.06], [0, 0.42], [0.08, 0.8], [0.4, 1], [0.75, 0.98], [0.95, 0.84]]],
  D: [[[0, 0], [0, 1], [0.55, 1], [0.92, 0.7], [0.92, 0.3], [0.55, 0], [0, 0]]],
  E: [[[0.9, 0], [0, 0], [0, 1], [0.9, 1]], [[0, 0.5], [0.7, 0.5]]],
  F: [[[0.9, 0], [0, 0], [0, 1]], [[0, 0.5], [0.7, 0.5]]],
  G: [[[0.92, 0.15], [0.6, 0], [0.22, 0.06], [0, 0.42], [0.08, 0.8], [0.4, 1], [0.75, 0.98], [0.95, 0.78], [0.95, 0.55], [0.55, 0.55]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]],
  I: [[[0.5, 0], [0.5, 1]]],
  J: [[[0.8, 0], [0.8, 0.75], [0.55, 1], [0.25, 1], [0.05, 0.8]]],
  K: [[[0, 0], [0, 1]], [[0.9, 0], [0, 0.55]], [[0.3, 0.4], [0.9, 1]]],
  L: [[[0, 0], [0, 1], [0.85, 1]]],
  M: [[[0, 1], [0, 0], [0.5, 0.55], [1, 0], [1, 1]]],
  N: [[[0, 1], [0, 0], [1, 1], [1, 0]]],
  O: [[[0.5, 0], [0.1, 0.2], [0, 0.5], [0.1, 0.8], [0.5, 1], [0.9, 0.8], [1, 0.5], [0.9, 0.2], [0.5, 0]]],
  P: [[[0, 1], [0, 0], [0.65, 0], [0.9, 0.2], [0.65, 0.45], [0, 0.45]]],
  Q: [[[0.5, 0], [0.1, 0.2], [0, 0.5], [0.1, 0.8], [0.5, 1], [0.9, 0.8], [1, 0.5], [0.9, 0.2], [0.5, 0]], [[0.6, 0.7], [1, 1]]],
  R: [[[0, 1], [0, 0], [0.65, 0], [0.9, 0.2], [0.65, 0.45], [0, 0.45]], [[0.4, 0.45], [0.9, 1]]],
  S: [[[0.9, 0.1], [0.55, 0], [0.15, 0.08], [0.1, 0.35], [0.85, 0.6], [0.9, 0.88], [0.45, 1], [0.05, 0.9]]],
  T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]],
  U: [[[0, 0], [0, 0.75], [0.3, 1], [0.7, 1], [1, 0.75], [1, 0]]],
  V: [[[0, 0], [0.5, 1], [1, 0]]],
  W: [[[0, 0], [0.25, 1], [0.5, 0.45], [0.75, 1], [1, 0]]],
  X: [[[0, 0], [1, 1]], [[1, 0], [0, 1]]],
  Y: [[[0, 0], [0.5, 0.5], [1, 0]], [[0.5, 0.5], [0.5, 1]]],
  Z: [[[0, 0], [1, 0], [0, 1], [1, 1]]],
  "+": [[[0.5, 0.2], [0.5, 0.8]], [[0.2, 0.5], [0.8, 0.5]]],
};
const HEART = [[[0.5, 0.28], [0.36, 0.07], [0.13, 0.04], [0, 0.3], [0.14, 0.62], [0.5, 1], [0.86, 0.62], [1, 0.3], [0.87, 0.04], [0.64, 0.07], [0.5, 0.28]]];

const place = (strokes, x, y, w, h) => strokes.map((st) => st.map(([a, b]) => [x + a * w, y + b * h]));
/** cerchio/ellisse come polilinea (coordinate già nel viewBox) */
const ring = (cx, cy, rx, ry, n = 10) => [Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos((i / n) * 2 * Math.PI), cy + ry * Math.sin((i / n) * 2 * Math.PI)])];

// la Fiat 500 di lato (muso a destra)
const CAR = [
  [[0.12, 0.78], [0.04, 0.76], [0.02, 0.55], [0.12, 0.45], [0.25, 0.42], [0.33, 0.12], [0.45, 0.02], [0.62, 0.02], [0.74, 0.12], [0.84, 0.4], [0.96, 0.48], [0.99, 0.7], [0.96, 0.78], [0.87, 0.78]],
  [[0.32, 0.78], [0.67, 0.78]],
  [[0.37, 0.4], [0.42, 0.15], [0.52, 0.12], [0.52, 0.4], [0.37, 0.4]],
  [[0.56, 0.4], [0.56, 0.12], [0.64, 0.14], [0.72, 0.4], [0.56, 0.4]],
];
// il Nivolet: le cime, la neve, i tornanti e i due laghi
const MOUNT = [
  [[0, 0.62], [0.18, 0.28], [0.3, 0.42], [0.5, 0], [0.66, 0.3], [0.78, 0.18], [1, 0.62]],
  [[0.42, 0.16], [0.46, 0.2], [0.5, 0.13], [0.54, 0.21], [0.58, 0.16]],
  [[0.6, 0.6], [0.44, 0.52], [0.58, 0.44], [0.46, 0.36], [0.53, 0.28]],
];

// risposta normalizzata: minuscole, senza accenti né punteggiatura (anche in cirillico)
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ё/g, "е")
  .replace(/[^a-z0-9а-я+&]+/g, " ").trim();
const lev = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};
/** la risposta va bene se contiene una delle parole giuste (con un errore di battitura concesso sulle parole lunghe) */
function matches(answer, accepted) {
  const a = norm(answer);
  if (!a) return false;
  const words = a.split(" "), joined = a.replace(/ /g, "");
  return accepted.some((acc) => {
    const t = norm(acc);
    if (!t) return false;
    if (t.includes(" ") || t.length <= 3) return a === t || joined === t.replace(/ /g, "") || ` ${a} `.includes(` ${t} `);
    return words.some((w) => w === t || (w.length >= 4 && lev(w, t) <= (t.length >= 7 ? 2 : 1)));
  });
}

const REVEAL = 0.2;      // quota di tratti svelati da ogni stella cadente
const GIVE_UP = 4;       // risposte sbagliate a figura completa prima che Giada la sveli

const CSS = `
.st-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px; }
.st-say { min-height:2.4em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.st-say span { background:#fff; border-radius:16px; padding:5px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; animation: st-pop .3s cubic-bezier(.2,1.6,.4,1); }
.st-say b { color:var(--red); }
@keyframes st-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.st-scene { position:relative; flex:1; min-height:0; width:100%; max-width:440px; border-radius:20px; overflow:hidden; box-shadow:var(--shadow); touch-action:none; background:#0d1230; }
.st-svg { position:absolute; inset:0; width:100%; height:100%; display:block; }
.st-bg circle { animation: st-tw 3s ease-in-out infinite; }
@keyframes st-tw { 50% { opacity:.25; } }
.st-line { stroke:#fff6d6; stroke-width:2.2; stroke-linecap:round; filter: drop-shadow(0 0 4px #e6cc8a); animation: st-draw .7s ease-out; }
@keyframes st-draw { from { opacity:0; stroke-width:6; } }
.st-cons.done .st-line { stroke:#ffe9a8; animation: st-done 1s ease-out; }
.st-cons.heart.done .st-line { stroke:#ff9ac8; filter: drop-shadow(0 0 5px #ff5a9f); }
@keyframes st-done { 0% { stroke-width:6; } 100% { stroke-width:2.2; } }
.st-cons { transition: transform 1.4s cubic-bezier(.4,0,.2,1), opacity 1s; transform-box: view-box; transform-origin: 0 0; }
.st-star, .st-decoy { fill:#fff; transition: fill .4s; }
.st-star.lit { fill:#fff3b8; }
.st-decoys { transition: opacity 1s; }
.st-decoys.hide { opacity:0; }
.st-guess { display:flex; gap:8px; width:100%; max-width:440px; }
.st-guess input { flex:1; min-width:0; font:inherit; font-size:1.05rem; padding:10px 14px; border-radius:14px; border:2px solid rgba(158,42,58,.25); background:#fff; color:inherit; }
.st-guess input:focus { outline:none; border-color:var(--red); }
.st-guess input.no { animation: st-shake .4s; border-color:#e06a6a; }
@keyframes st-shake { 25% { transform:translateX(-6px) } 75% { transform:translateX(6px) } }
.st-guess button { flex:none; }
.st-shoot { position:absolute; z-index:5; left:0; top:0; aspect-ratio:2/1; border:0; background:none; padding:0; cursor:pointer; }
.st-shoot svg { width:100%; height:100%; overflow:visible; }
.st-burst { position:absolute; z-index:6; pointer-events:none; font-size:1.6rem; transform:translate(-50%,-50%); animation: st-burst 1s ease-out forwards; }
@keyframes st-burst { from { opacity:1; transform:translate(-50%,-50%) scale(.4); } to { opacity:0; transform:translate(-50%,-50%) scale(2.6); } }
`;

export default class Stelle extends Level {
  build() {
    const cfg = this.ctx.content.stelle || {};
    this.cfg = cfg;
    const ini = (this.ctx.level.initials || ["B", "G"]).map((c) => String(c || "?").toUpperCase()[0]);
    const g = (c) => FONT[c] || FONT.O;
    const A = cfg.answers || {};
    // quattro costellazioni (coordinate nel viewBox 360×640, cielo tra y 60 e 290)
    this.cons = [
      { name: "heart", strokes: place(HEART, 100, 90, 160, 150), ok: A.heart || ["cuore"] },
      { name: "car", strokes: [...place(CAR, 50, 120, 260, 140), ...ring(50 + 0.22 * 260, 120 + 0.8 * 140, 24, 24), ...ring(50 + 0.77 * 260, 120 + 0.8 * 140, 24, 24)], ok: A.car || ["500"] },
      { name: "mount", strokes: [...place(MOUNT, 40, 80, 280, 170), ...ring(40 + 0.3 * 280, 80 + 0.82 * 170, 36, 9), ...ring(40 + 0.72 * 280, 80 + 0.86 * 170, 30, 8)], ok: A.mount || ["montagna"] },
      {
        name: "ini",
        strokes: [...place(g(ini[0]), 40, 110, 100, 150), ...place(FONT["+"], 152, 155, 56, 56), ...place(g(ini[1]), 220, 110, 100, 150)],
        ok: [...(A.ini || []), ini.join(""), ini.join(" "), `${ini[0]}+${ini[1]}`, `${ini[0]} + ${ini[1]}`, ini.slice().reverse().join("")],
      },
    ];
    this.ci = 0;
    this.done = false;
    this.caught = 0;
    this.totalCaught = 0;

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="st-wrap"><div class="st-say"></div><div class="st-scene">${this.sceneSVG()}</div>
      <form class="st-guess" autocomplete="off"><input type="text" enterkeyhint="send" placeholder="${esc(cfg.placeholder || "La tua risposta")}" aria-label="${esc(cfg.placeholder || "La tua risposta")}">
      <button class="btn" type="submit">${esc(cfg.guessButton || "Indovina")}</button></form></div>`);
    this.stage.appendChild(wrap);
    this.sayBox = wrap.querySelector(".st-say");
    this.scene = wrap.querySelector(".st-scene");
    this.svg = wrap.querySelector(".st-svg");
    this.layer = this.svg.querySelector(".st-layer");
    this.form = wrap.querySelector(".st-guess");
    this.input = this.form.querySelector("input");
    this.listen(this.form, "submit", (e) => { e.preventDefault(); this.guess(this.input.value); });
    this.showCons(0);
    this.updateHud();
  }

  start() {
    this.say(this.cfg.start);
    this.scheduleShooting(2200);
  }

  updateHud() {
    this.hud(`✨ ${(this.cfg.roundLabel || "Costellazione {n}/{t}").replace("{n}", Math.min(this.ci + 1, this.cons.length)).replace("{t}", this.cons.length)} · 🌠 ${this.totalCaught}`);
  }
  say(t) { this.sayBox.innerHTML = t ? `<span>${esc(t)}</span>` : ""; }

  // ---------- scena ----------
  sceneSVG() {
    let seed = 3;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    let bg = "";
    for (let i = 0; i < 140; i++) {
      bg += `<circle cx="${(r() * 360).toFixed(1)}" cy="${(r() * 330).toFixed(1)}" r="${(r() * 1.1 + 0.3).toFixed(2)}" fill="#fff" opacity="${(0.3 + r() * 0.6).toFixed(2)}" style="animation-delay:${(r() * 3).toFixed(2)}s"/>`;
    }
    return `<svg class="st-svg" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a22"/><stop offset=".6" stop-color="#1a2150"/><stop offset="1" stop-color="#3a3f78"/></linearGradient>
        <linearGradient id="st-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3266"/><stop offset="1" stop-color="#0d1230"/></linearGradient>
        <radialGradient id="st-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d6" stop-opacity=".5"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="360" height="400" fill="url(#st-sky)"/>
      <path d="M0 250 Q90 200 180 230 Q270 260 360 215 L360 250 Q270 280 180 255 Q90 225 0 270 Z" fill="rgba(200,190,255,.07)"/>
      <g class="st-bg">${bg}</g>
      <circle cx="300" cy="50" r="28" fill="url(#st-glow)"/><circle cx="300" cy="50" r="13" fill="#fbf1cf"/><circle cx="306" cy="45" r="12" fill="#0b0f2c"/>
      <path d="M0 360 L40 318 L80 345 L130 290 L175 335 L220 300 L265 340 L310 305 L360 335 L360 410 L0 410 Z" fill="#12173a"/>
      <path d="M118 302 L130 290 L143 305 L134 302 L130 308 Z M210 309 L220 300 L231 312 Z M300 312 L310 305 L320 314 Z" fill="#c9cfe8" opacity=".8"/>
      <rect y="400" width="360" height="130" fill="url(#st-lake)"/>
      <path d="M0 405 L40 438 L80 418 L130 458 L175 424 L220 452 L265 422 L310 450 L360 428 L360 405 Z" fill="#0f1433" opacity=".8"/>
      <g fill="#fbf1cf" opacity=".5"><rect x="292" y="420" width="16" height="2"/><rect x="295" y="430" width="10" height="2"/><rect x="290" y="442" width="20" height="2"/><rect x="296" y="455" width="8" height="2"/></g>
      <path d="M0 520 Q180 500 360 520 L360 640 L0 640 Z" fill="#14241e"/>
      <!-- noi due sdraiati, visti da dietro (le teste verso di noi) -->
      <g transform="translate(0 4)">
        <ellipse cx="138" cy="610" rx="46" ry="30" fill="${PAL.dress}" opacity=".85"/>
        <path d="M110 590 C104 560 120 540 142 540 C164 540 178 558 172 588 C178 610 168 632 150 636 L128 636 C112 630 104 612 110 590 Z" fill="${PAL.giadaHair}"/>
        <path d="M118 600 C112 620 100 630 92 640 M168 604 C176 620 186 630 194 640" stroke="${PAL.giadaHair}" stroke-width="10" stroke-linecap="round" fill="none"/>
        <ellipse cx="226" cy="612" rx="48" ry="30" fill="${PAL.shirt}" opacity=".9"/>
        <path d="M200 590 C196 562 210 546 228 546 C248 546 260 562 256 590 C256 604 246 612 228 612 C210 612 200 604 200 590 Z" fill="${PAL.luiHair}"/>
        <path d="M212 548 l-4 -8 l9 4 M228 545 l2 -9 l5 8 M242 549 l7 -6 l-1 9" fill="${PAL.luiHair}" stroke="${PAL.luiHair}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M256 600 C276 570 286 530 296 480" stroke="${PAL.shirt}" stroke-width="13" stroke-linecap="round" fill="none"/>
        <circle cx="297" cy="474" r="7" fill="${PAL.skin}"/>
      </g>
      <line class="st-rubber" x1="0" y1="0" x2="0" y2="0" visibility="hidden"/>
      <g class="st-layer"></g>
    </svg>`;
  }

  /** la costellazione: le sue stelle si confondono con quelle "finte"; i tratti sono nascosti */
  showCons(i) {
    const c = this.cons[i];
    const NS = "http://www.w3.org/2000/svg";
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", `st-cons ${c.name}`);
    const lines = document.createElementNS(NS, "g");
    g.appendChild(lines);
    const seen = new Map();
    const star = (x, y) => {
      const k = `${x.toFixed(1)},${y.toFixed(1)}`;
      if (!seen.has(k)) {
        const s = document.createElementNS(NS, "circle");
        s.setAttribute("class", "st-star"); s.setAttribute("cx", x); s.setAttribute("cy", y); s.setAttribute("r", 3.2);
        g.appendChild(s);
        seen.set(k, s);
      }
      return { x, y, el: seen.get(k) };
    };
    // tutti i segmenti della figura, in ordine casuale: le stelle cadenti li svelano a gruppi
    c.segs = [];
    c.strokes.forEach((st) => st.forEach((p, k) => { if (k) c.segs.push([star(...st[k - 1]), star(...p)]); }));
    if (c.strokes.some((st) => st.length === 1)) c.strokes.filter((st) => st.length === 1).forEach((st) => star(...st[0]));
    for (let k = c.segs.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [c.segs[k], c.segs[j]] = [c.segs[j], c.segs[k]]; }
    c.shown = 0;
    c.wrong = 0;
    // stelle "finte" sparse in cielo, uguali a quelle vere
    this.layer.querySelector(".st-decoys")?.remove();
    const dg = document.createElementNS(NS, "g");
    dg.setAttribute("class", "st-decoys");
    const real = [...seen.values()].map((s) => [+s.getAttribute("cx"), +s.getAttribute("cy")]);
    let n = 0;
    for (let k = 0; k < 600 && n < 26; k++) {
      const x = 16 + Math.random() * 328, y = 66 + Math.random() * 222; // nel cielo, sopra le montagne
      if (real.some(([a, b]) => Math.hypot(a - x, b - y) < 16)) continue;
      if ([...dg.children].some((d) => Math.hypot(d.cx.baseVal.value - x, d.cy.baseVal.value - y) < 24)) continue;
      const d = document.createElementNS(NS, "circle");
      d.setAttribute("class", "st-decoy"); d.setAttribute("cx", x); d.setAttribute("cy", y); d.setAttribute("r", 3.2);
      dg.appendChild(d); n++;
    }
    this.layer.insertBefore(dg, this.layer.firstChild);
    c.g = g; c.lines = lines;
    this.layer.appendChild(g);
    this.ci = i;
    this.busy = false;
    this.input.value = "";
    this.updateHud();
  }

  current() { return this.cons[this.ci]; }

  addLine([a, b]) {
    const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
    l.setAttribute("class", "st-line");
    l.setAttribute("x1", a.x); l.setAttribute("y1", a.y); l.setAttribute("x2", b.x); l.setAttribute("y2", b.y);
    this.current().lines.appendChild(l);
    a.el.classList.add("lit"); b.el.classList.add("lit");
  }

  /** una stella cadente presa: compare un altro pezzo della figura */
  reveal() {
    const c = this.current();
    const k = Math.max(1, Math.ceil(c.segs.length * REVEAL));
    const to = Math.min(c.segs.length, c.shown + k);
    for (let j = c.shown; j < to; j++) this.timeout(() => this.addLine(c.segs[j]), (j - c.shown) * 90);
    c.shown = to;
    this.ctx.sfx.chime();
    if (c.shown >= c.segs.length) this.say(this.cfg.allShown || "Ecco tutta la figura!");
    else this.say(pick(this.cfg.more || ["Un pezzo in più…"]));
  }

  guess(text) {
    if (this.busy || this.done || !norm(text)) return;
    const c = this.current();
    if (matches(text, c.ok)) return this.solved(false);
    this.ctx.sfx.wrong();
    this.input.classList.remove("no"); void this.input.offsetWidth; this.input.classList.add("no");
    this.input.select();
    if (c.shown >= c.segs.length && ++c.wrong >= GIVE_UP) return this.solved(true);
    this.say(pick(this.cfg.wrong || ["No… guarda meglio!"]));
  }

  /** indovinata (o svelata da Giada dopo troppi tentativi): si accende tutta, poi sale in cima al cielo */
  solved(gaveUp) {
    const c = this.current();
    this.busy = true;
    for (let j = c.shown; j < c.segs.length; j++) this.addLine(c.segs[j]);
    const used = this.caught;
    c.shown = c.segs.length;
    c.g.classList.add("done");
    this.layer.querySelector(".st-decoys")?.classList.add("hide");
    this.input.blur();
    this.ctx.sfx.good?.();
    this.ctx.sfx.chime();
    const right = (this.cfg.right || {})[c.name] || "Esatto!";
    const how = gaveUp ? (this.cfg.gaveUp || "Era questa! ") : used <= 1 ? (this.cfg.fast || "Al primo colpo! ") : "";
    this.say(`${how}${right}`);
    this.caught = 0;
    const last = this.ci >= this.cons.length - 1;
    this.timeout(() => {
      // la costellazione si fa piccola e va in fila in cima al cielo (la luna resta a destra)
      if (!last) {
        const bb = c.g.getBBox(), s = 0.2;
        const tx = 24 + this.ci * 62, ty = 22;
        c.g.style.transform = `translate(${(tx - bb.x * s).toFixed(1)}px, ${(ty - bb.y * s).toFixed(1)}px) scale(${s})`;
      }
    }, 2200);
    this.timeout(() => {
      if (!last) { this.showCons(this.ci + 1); this.say(pick(this.cfg.next || ["Un'altra costellazione…"])); return; }
      this.done = true;
      this.say(this.cfg.allDone || "Tutto il nostro anno, scritto nel cielo ✨");
      this.timeout(() => this.onWin(), 2600);
    }, 3600);
  }

  /** stelle cadenti: passano spesso finché c'è qualcosa da svelare */
  scheduleShooting(ms) {
    clearTimeout(this._shootT);
    this._shootT = this.timeout(() => {
      if (this.done) return;
      const c = this.current();
      if (!this.busy && c.shown < c.segs.length) this.shootingStar();
      this.scheduleShooting(2600 + Math.random() * 1600);
    }, ms);
  }

  shootingStar() {
    if (this.scene.querySelector(".st-shoot")) return;
    const fromRight = Math.random() < 0.5;
    const b = el(`<button class="st-shoot" type="button" aria-label="Stella cadente">
      <svg viewBox="0 0 120 60"><defs><linearGradient id="st-tail" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff6d6"/></linearGradient></defs>
      <path d="M110 4 L18 48" stroke="url(#st-tail)" stroke-width="4" stroke-linecap="round"/>
      <circle cx="16" cy="49" r="6" fill="#fff"/><circle cx="16" cy="49" r="13" fill="#fff6d6" opacity=".35"/></svg></button>`);
    b.style.width = `${Math.min(130, this.scene.clientWidth * 0.34)}px`;
    if (!fromRight) b.querySelector("svg").style.transform = "scaleX(-1)";
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault(); // non chiude la tastiera
      e.stopPropagation();
      if (this.busy || this.done) return;
      const s = this.scene.getBoundingClientRect(), r = b.getBoundingClientRect();
      const x = r.left + r.width * (fromRight ? 0.15 : 0.85) - s.left, y = r.top + r.height * 0.8 - s.top;
      b.remove();
      this.caught++; this.totalCaught++;
      this.updateHud();
      const burst = el(`<div class="st-burst" style="left:${x}px;top:${y}px">✨</div>`);
      this.scene.appendChild(burst);
      this.timeout(() => burst.remove(), 1000);
      this.reveal();
    });
    this.scene.appendChild(b);
    // attraversa il cielo in diagonale, veloce: va presa al volo
    const W = this.scene.clientWidth, H = this.scene.clientHeight, w = b.offsetWidth;
    const y0 = H * (0.04 + Math.random() * 0.22), y1 = y0 + H * (0.18 + Math.random() * 0.12);
    const [x0, x1] = fromRight ? [W, -w] : [-w, W];
    const anim = b.animate([
      { transform: `translate(${x0}px, ${y0}px)`, opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, offset: 0.85 },
      { transform: `translate(${x1}px, ${y1}px)`, opacity: 0 },
    ], { duration: 2300, easing: "linear" });
    anim.onfinish = () => b.remove();
  }
}
