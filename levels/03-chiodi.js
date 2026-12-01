// Livello 3 — Attento ai chiodi.
// Camera vista dall'alto, griglia 6×8, al buio. Giada parte dall'interruttore e deve arrivare al letto.
// Chiodi invisibili: un lampo ogni tanto (o il telefono, 3 volte per tentativo) li mostra per un secondo.
// Se Giada pesta un chiodo: "AHIA!", il chiodo resta visibile e si riparte dall'interruttore.
// Comandi: frecce sullo schermo, swipe o tocco sulla camera, frecce/WASD da tastiera, L = telefono.
import { Level } from "./base.js";
import { el, esc, pick } from "../js/ui.js";
import { giadaSVG, luiSVG } from "../js/characters.js";

const COLS = 6, ROWS = 8;
const START = { c: 0, r: 7 };
// mobili che non si attraversano (c, r, w, h)
const FURNITURE = [
  { id: "wardrobe", c: 0, r: 0, w: 2, h: 1 },
  { id: "nightstand", c: 3, r: 0, w: 1, h: 1 },
  { id: "desk", c: 0, r: 3, w: 1, h: 2 },
  { id: "tree", c: 5, r: 7, w: 1, h: 1 },
  { id: "gifts", c: 4, r: 7, w: 1, h: 1 },
];
const BED = { c: 4, r: 0, w: 2, h: 2 };
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

const inRect = (p, o) => p.c >= o.c && p.c < o.c + o.w && p.r >= o.r && p.r < o.r + o.h;
const key = (p) => `${p.c},${p.r}`;

const NAIL = `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="20" cy="30" rx="11" ry="3.5" fill="rgba(0,0,0,.35)"/>
  <path d="M19 8 L21 8 L22 29 L18 29 Z" fill="#9aa3ab" stroke="#4d555c" stroke-width="1"/>
  <ellipse cx="20" cy="8" rx="8" ry="3.2" fill="#c3cbd2" stroke="#4d555c" stroke-width="1.2"/>
  <path d="M15 7 q5 -2 9 0" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/>
</svg>`;

const CSS = `
.nc-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:10px; }
.nc-say { min-height:2.6em; max-width:420px; text-align:center; font-family:var(--font-title); font-weight:600; font-size:1.05rem;
  line-height:1.25; display:flex; align-items:center; justify-content:center; }
.nc-say span { background:var(--paper); border-radius:16px; padding:6px 12px; box-shadow:var(--shadow-sm); animation: nc-pop .3s cubic-bezier(.2,1.6,.4,1); }
.nc-say b { color:var(--red-deep); }
.nc-holder { flex:1; min-height:0; width:100%; display:grid; place-items:center; }
.nc-board { position:relative; border-radius:10px; overflow:hidden; touch-action:none; cursor:pointer;
  --cw: calc(100% / ${COLS}); --rh: calc(100% / ${ROWS});
  background:
    repeating-linear-gradient(90deg, rgba(0,0,0,.10) 0 2px, transparent 2px calc(100% / ${COLS} / 2)),
    repeating-linear-gradient(0deg, rgba(255,255,255,.05) 0 1px, transparent 1px 37px),
    linear-gradient(160deg, #c79a6b, #a8794d);
  box-shadow: inset 0 0 0 7px #e9dcc6, inset 0 0 0 9px #b8a68c, var(--shadow); }
.nc-o { position:absolute; left:calc(var(--c) * 100% / ${COLS}); top:calc(var(--r) * 100% / ${ROWS});
  width:calc(var(--w, 1) * 100% / ${COLS}); height:calc(var(--h, 1) * 100% / ${ROWS}); }
.nc-o svg { width:100%; height:100%; display:block; }
.nc-step { opacity:0; transition:opacity .4s; }
.nc-step.on { opacity:1; }
.nc-step::after { content:""; position:absolute; inset:34%; border-radius:50%; background:rgba(255,240,200,.22); }
.nc-nail { opacity:0; transition: opacity .5s; z-index:1; }
.nc-nail svg { width:70%; height:70%; margin:15%; }
.nc-board.lit .nc-nail, .nc-nail.found { opacity:1; transition: opacity .06s; }
.nc-nail.found::before { content:""; position:absolute; inset:12%; border-radius:50%; border:3px dashed rgba(192,57,63,.85); }
.nc-dark { position:absolute; z-index:5; width:400%; height:400%; pointer-events:none;
  left:calc(var(--gx) - 200%); top:calc(var(--gy) - 200%);
  transition: left .18s ease, top .18s ease, opacity .6s;
  background: radial-gradient(circle at 50% 50%, rgba(12,14,34,.30) 0, rgba(12,14,34,.62) calc(var(--cell) * .9), rgba(9,10,26,.90) calc(var(--cell) * 1.9)); }
.nc-board.lit .nc-dark { opacity:0; transition: left .18s ease, top .18s ease, opacity .06s; }
.nc-board.lights .nc-dark { opacity:0; transition: opacity .3s; }
.nc-board.phone .nc-dark { opacity:.15; }
.nc-board.phone::after { content:""; position:absolute; inset:0; z-index:5; pointer-events:none; background: rgba(140,180,255,.16); }
.nc-flash { position:absolute; inset:0; z-index:8; background:#f4f6ff; opacity:0; pointer-events:none; }
.nc-flash.go { animation: nc-flash .9s ease-out; }
@keyframes nc-flash { 0%{opacity:0} 6%{opacity:.85} 14%{opacity:.1} 22%{opacity:.65} 100%{opacity:0} }
.nc-giada { position:absolute; z-index:6; width:calc(100% / ${COLS}); height:calc(100% / ${ROWS});
  left:calc(var(--gc) * 100% / ${COLS}); top:calc(var(--gr) * 100% / ${ROWS});
  transition: left .18s ease, top .18s ease, opacity .35s; pointer-events:none; }
.nc-giada .spr { position:absolute; left:4%; width:92%; bottom:6%; aspect-ratio:120/200; transform-origin:50% 100%; }
.nc-giada .spr svg { width:100%; height:100%; display:block; filter: drop-shadow(0 2px 2px rgba(0,0,0,.35)); }
.nc-giada.walk .spr { animation: nc-hop .18s ease; }
.nc-giada.bump .spr { animation: shake .35s ease; }
.nc-giada.ouch .spr { animation: nc-ouch .7s ease; }
.nc-giada.gone { opacity:0; }
.nc-giada.asleep { opacity:0; }
@keyframes nc-hop { 50% { transform: translateY(-10%) } }
@keyframes nc-ouch { 0%{transform:none} 20%{transform:translateY(-38%) rotate(-8deg)} 40%{transform:translateY(-30%) rotate(8deg)} 60%{transform:translateY(-12%) rotate(-5deg)} 100%{transform:none} }
.nc-bubble { position:absolute; z-index:9; transform:translate(-50%, -100%); white-space:nowrap; pointer-events:none;
  background:#fff; border:3px solid var(--ink); border-radius:16px; padding:5px 12px;
  font-family:var(--font-title); font-weight:700; font-size:1.2rem; color:var(--red); animation: nc-pop .3s cubic-bezier(.2,1.6,.4,1); }
.nc-bubble.soft { color:var(--ink); font-size:1rem; }
.nc-bubble.zz { color:#5b6fa8; background:rgba(255,255,255,.9); }
@keyframes nc-pop { from { transform:translate(-50%, -100%) scale(.3); opacity:0 } to { transform:translate(-50%, -100%) scale(1); opacity:1 } }
.nc-say span { animation-name: nc-pop2; }
@keyframes nc-pop2 { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.nc-pad { display:grid; grid-template-columns: repeat(3, 64px); grid-template-rows: 56px 56px; gap:8px; align-items:center; justify-items:center; }
.nc-pad button { width:64px; height:56px; border:0; border-radius:16px; background:var(--paper); color:var(--ink);
  font-size:1.6rem; font-weight:700; box-shadow:0 4px 0 var(--cream-2), var(--shadow-sm); cursor:pointer; }
.nc-pad button:active { transform:translateY(3px); box-shadow:0 1px 0 var(--cream-2), var(--shadow-sm); }
.nc-pad .phone { background:#2f4a3c; color:#fff; box-shadow:0 4px 0 #1c2e25, var(--shadow-sm); font-size:1.05rem; line-height:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; }
.nc-pad .phone small { font-size:.7rem; opacity:.85; }
.nc-pad .phone:disabled { opacity:.4; }
.nc-sleep { z-index:4; pointer-events:none; }
.nc-sleep.on { z-index:7; }
.nc-sleep .head { position:absolute; top:2%; width:40%; }
.nc-sleep .head.giada { left:6%; aspect-ratio:120/200; opacity:0; transition: opacity .45s; }
.nc-sleep.on .head.giada { opacity:1; }
.nc-sleep .head.lui { left:54%; aspect-ratio:120/210; }
.nc-sleep .head svg { width:100%; height:100%; display:block; }
.nc-sleep .cover { position:absolute; left:0; right:0; top:31%; bottom:0; }
.nc-lights { position:absolute; inset:0; z-index:6; pointer-events:none; }
.nc-lights svg { width:100%; height:100%; display:block; }
.nc-lights .b { animation: nc-tw 2.4s ease-in-out infinite; }
@keyframes nc-tw { 0%,100% { opacity:1; } 50% { opacity:.45; } }
.nc-tree { filter: drop-shadow(0 0 6px rgba(233,211,154,.55)); }
`;

// ---------- disegni dei mobili (vista dall'alto) ----------
const ART = {
  wardrobe: `<svg viewBox="0 0 200 100" preserveAspectRatio="none"><rect x="4" y="2" width="192" height="86" rx="4" fill="#7a5134"/>
    <rect x="10" y="8" width="88" height="74" rx="3" fill="#8c603f"/><rect x="102" y="8" width="88" height="74" rx="3" fill="#8c603f"/>
    <rect x="92" y="40" width="4" height="14" rx="2" fill="#e0c27a"/><rect x="104" y="40" width="4" height="14" rx="2" fill="#e0c27a"/>
    <rect x="4" y="86" width="192" height="8" fill="rgba(0,0,0,.25)"/></svg>`,
  nightstand: `<svg viewBox="0 0 100 100"><rect x="12" y="6" width="76" height="76" rx="6" fill="#8c603f"/>
    <rect x="18" y="12" width="64" height="64" rx="4" fill="#9b6c48"/>
    <circle cx="40" cy="40" r="11" fill="#dfe9f2" stroke="#9fb3c4" stroke-width="3"/>
    <rect x="56" y="50" width="16" height="24" rx="3" fill="#2a2f3a"/><rect x="58" y="53" width="12" height="17" rx="1.5" fill="#4b6a92"/>
    <rect x="12" y="82" width="76" height="7" fill="rgba(0,0,0,.25)"/></svg>`,
  desk: `<svg viewBox="0 0 100 200" preserveAspectRatio="none"><rect x="6" y="8" width="70" height="184" rx="4" fill="#b98b5e"/>
    <rect x="16" y="40" width="44" height="58" rx="4" fill="#3e434c"/><rect x="20" y="44" width="36" height="50" rx="2" fill="#6f87a8"/>
    <rect x="18" y="130" width="34" height="40" rx="3" fill="#f4ecdc"/><path d="M24 140 h22 M24 148 h22 M24 156 h14" stroke="#b9ab94" stroke-width="2"/>
    <circle cx="86" cy="100" r="13" fill="#5b6c7d"/><circle cx="86" cy="100" r="8" fill="#6f8293"/></svg>`,
  bed: `<svg viewBox="0 0 200 200" preserveAspectRatio="none">
    <rect x="8" y="2" width="184" height="194" rx="10" fill="#6d4a31"/>
    <rect x="8" y="2" width="184" height="12" rx="6" fill="#5a3a24"/>
    <rect x="16" y="12" width="168" height="178" rx="8" fill="#f3ece0"/>
    <rect x="26" y="18" width="68" height="42" rx="14" fill="#fffaf0" stroke="#e1d5c2" stroke-width="2"/>
    <rect x="106" y="18" width="68" height="42" rx="14" fill="#fffaf0" stroke="#e1d5c2" stroke-width="2"/></svg>`,
  rug: `<svg viewBox="0 0 400 200" preserveAspectRatio="none"><ellipse cx="200" cy="100" rx="190" ry="90" fill="#7d1f2e" opacity=".9"/>
    <ellipse cx="200" cy="100" rx="168" ry="74" fill="none" stroke="#4f7d63" stroke-width="10"/>
    <ellipse cx="200" cy="100" rx="150" ry="62" fill="none" stroke="#d9bc76" stroke-width="4" stroke-dasharray="14 10"/>
    <g fill="#ead8a8" opacity=".9">${[[200, 100], [140, 80], [260, 120], [120, 118], [280, 82]].map(([x, y]) =>
      `<path d="M${x} ${y - 12} V${y + 12} M${x - 11} ${y - 6} L${x + 11} ${y + 6} M${x - 11} ${y + 6} L${x + 11} ${y - 6}" stroke="#ead8a8" stroke-width="3" stroke-linecap="round"/>`).join("")}</g></svg>`,
  window: `<svg viewBox="0 0 100 20" preserveAspectRatio="none"><rect x="0" y="0" width="100" height="14" fill="#1b2340"/>
    <rect x="4" y="2" width="44" height="9" fill="#2e3b63"/><rect x="52" y="2" width="44" height="9" fill="#2e3b63"/>
    <g fill="#fff"><circle cx="12" cy="5" r="1"/><circle cx="26" cy="8" r=".9"/><circle cx="38" cy="4" r="1"/><circle cx="60" cy="7" r="1"/><circle cx="74" cy="4" r=".9"/><circle cx="88" cy="8" r="1"/></g>
    <rect x="0" y="11" width="100" height="3" fill="#f3ece0"/></svg>`,
  tree: `<svg viewBox="0 0 100 100" class="nc-tree">
    <circle cx="50" cy="52" r="46" fill="#2f5d46"/>
    <path d="M50 6 L58 28 L82 20 L72 42 L94 52 L72 62 L82 84 L58 76 L50 98 L42 76 L18 84 L28 62 L6 52 L28 42 L18 20 L42 28 Z" fill="#3f7a58"/>
    <path d="M50 22 L55 38 L72 34 L64 48 L78 54 L64 60 L70 74 L55 68 L50 82 L45 68 L30 74 L36 60 L22 54 L36 48 L28 34 L45 38 Z" fill="#4f8a66"/>
    <g fill="#9e2a3a"><circle cx="30" cy="34" r="4.5"/><circle cx="72" cy="66" r="4.5"/><circle cx="66" cy="28" r="4"/><circle cx="28" cy="70" r="4"/></g>
    <g fill="#d9bc76"><circle cx="76" cy="40" r="4"/><circle cx="22" cy="52" r="4"/><circle cx="50" cy="80" r="4"/><circle cx="52" cy="24" r="3.5"/></g>
    <path d="M50 40 L53.5 48 L62 48 L55 53 L58 61 L50 56 L42 61 L45 53 L38 48 L46.5 48 Z" fill="#f1dfb3" stroke="#c9a45c" stroke-width="1.5"/></svg>`,
  gifts: `<svg viewBox="0 0 100 100">
    <rect x="10" y="40" width="44" height="44" rx="3" fill="#9e2a3a"/><rect x="29" y="40" width="6" height="44" fill="#d9bc76"/><rect x="10" y="59" width="44" height="6" fill="#d9bc76"/>
    <rect x="52" y="22" width="38" height="38" rx="3" fill="#4f7d63"/><rect x="68" y="22" width="6" height="38" fill="#ead8a8"/><rect x="52" y="38" width="38" height="6" fill="#ead8a8"/>
    <path d="M71 22 C64 12 58 16 62 22 Z M71 22 C78 12 84 16 80 22 Z" fill="#ead8a8"/>
    <path d="M32 40 C24 30 18 34 22 40 Z M32 40 C40 30 46 34 42 40 Z" fill="#d9bc76"/></svg>`,
  wreath: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="none" stroke="#3f7a58" stroke-width="8"/>
    <circle cx="20" cy="20" r="13" fill="none" stroke="#4f8a66" stroke-width="3" stroke-dasharray="3 4"/>
    <g fill="#9e2a3a"><circle cx="11" cy="14" r="2"/><circle cx="29" cy="15" r="2"/><circle cx="27" cy="29" r="2"/></g>
    <path d="M20 31 l-6 6 l6 -2 l6 2 Z" fill="#9e2a3a"/><circle cx="20" cy="32" r="2.6" fill="#7d1f2e"/></svg>`,
  door: `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M8 100 A 92 92 0 0 1 100 8" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-dasharray="5 5"/>
    <rect x="0" y="92" width="100" height="8" fill="#6d4a31"/></svg>`,
  switch: `<svg viewBox="0 0 30 40"><rect x="2" y="2" width="26" height="36" rx="5" fill="#f6efe2" stroke="#8b7a66" stroke-width="2"/>
    <rect x="10" y="10" width="10" height="20" rx="3" fill="#d9a441"/></svg>`,
  blanket: `<svg viewBox="0 0 200 140" preserveAspectRatio="none"><path d="M16 8 Q100 -4 184 8 V128 Q184 134 178 134 H22 Q16 134 16 128 Z" fill="#9e2a3a"/>
    <path d="M16 8 Q100 -4 184 8 V22 Q100 12 16 22 Z" fill="#f3ece0"/>
    <path d="M16 40 H184 M16 100 H184 M70 22 V134 M130 22 V134" stroke="#4f7d63" stroke-width="5" opacity=".55"/>
    <path d="M16 44 H184 M16 104 H184 M74 22 V134 M134 22 V134" stroke="#d9bc76" stroke-width="1.6" opacity=".8"/></svg>`,
};

export default class Chiodi extends Level {
  build() {
    const cfg = this.ctx.content.chiodi || {};
    this.cfg = cfg;
    this.phoneMax = cfg.phone ?? 3;
    this.phoneLeft = this.phoneMax;
    this.pos = { ...START };
    this.busy = true;          // fermo finché non si spegne la luce
    this.playing = false;
    this.ahia = 0;
    this.flashes = 0;
    this.visited = new Set([key(START)]);
    this.nails = this.makeNails(cfg.nails ?? 9);

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="nc-wrap">
      <div class="nc-say"></div>
      <div class="nc-holder"><div class="nc-board lights"></div></div>
      <div class="nc-pad">
        <span></span><button data-dir="up" aria-label="Su">↑</button>
        <button class="phone" data-act="phone" aria-label="${esc(cfg.phoneButton || "Accendi il telefono")}">📱<small></small></button>
        <button data-dir="left" aria-label="Sinistra">←</button><button data-dir="down" aria-label="Giù">↓</button><button data-dir="right" aria-label="Destra">→</button>
      </div>
    </div>`);
    this.stage.appendChild(wrap);
    this.say = wrap.querySelector(".nc-say");
    this.holder = wrap.querySelector(".nc-holder");
    this.board = wrap.querySelector(".nc-board");
    this.phoneBtn = wrap.querySelector("[data-act=phone]");
    this.drawRoom();
    this.updatePhone();
    this.fit();

    const ro = new ResizeObserver(() => this.fit());
    ro.observe(this.holder);
    this._ro = ro;

    // comandi
    wrap.querySelectorAll("[data-dir]").forEach((b) =>
      this.listen(b, "pointerdown", (e) => { e.preventDefault(); this.move(b.dataset.dir); }));
    this.listen(this.phoneBtn, "pointerdown", (e) => { e.preventDefault(); this.usePhone(); });
    this.listen(window, "keydown", (e) => {
      const k = e.key.toLowerCase();
      const map = { arrowup: "up", w: "up", arrowdown: "down", s: "down", arrowleft: "left", a: "left", arrowright: "right", d: "right" };
      if (map[k]) { e.preventDefault(); this.move(map[k]); }
      if (k === "l" || k === " ") { e.preventDefault(); this.usePhone(); }
    });
    // swipe o tocco sulla camera
    let down = null;
    this.listen(this.board, "pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; });
    this.listen(this.board, "pointerup", (e) => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      down = null;
      if (Math.hypot(dx, dy) > 24) return this.move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
      // tocco: un passo verso la casella toccata
      const r = this.board.getBoundingClientRect();
      const c = Math.floor((e.clientX - r.left) / (r.width / COLS));
      const rr = Math.floor((e.clientY - r.top) / (r.height / ROWS));
      const ddx = c - this.pos.c, ddy = rr - this.pos.r;
      if (!ddx && !ddy) return;
      this.move(Math.abs(ddx) >= Math.abs(ddy) ? (ddx > 0 ? "right" : "left") : (ddy > 0 ? "down" : "up"));
    });
  }

  destroy() { this._ro?.disconnect(); super.destroy(); }
  reset() { this._ro?.disconnect(); super.reset(); }

  start() {
    this.hud("Porta Giada a letto 🛏");
    this.bubble("click!", "soft");
    this.timeout(() => {
      this.ctx.sfx.click();
      this.board.classList.remove("lights");
      this.talk(this.cfg.lightsOff);
      this.busy = false;
      this.playing = true;
      this.scheduleLightning(3500);
    }, 700);
  }

  // ---------- costruzione ----------
  makeNails(n) {
    const blocked = (p) => FURNITURE.some((f) => inRect(p, f));
    const free = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const p = { c, r };
      if (blocked(p) || inRect(p, BED)) continue;
      if (Math.abs(c - START.c) + Math.abs(r - START.r) <= 1) continue; // il primo passo è sempre sicuro
      free.push(p);
    }
    for (let tries = 0; tries < 200; tries++) {
      const pool = free.slice();
      const set = new Set();
      while (set.size < n && pool.length) set.add(key(pool.splice((Math.random() * pool.length) | 0, 1)[0]));
      if (this.reachable(set)) return set;
    }
    return new Set();
  }

  walkable(p, nails = this.nails) {
    if (p.c < 0 || p.r < 0 || p.c >= COLS || p.r >= ROWS) return false;
    if (FURNITURE.some((f) => inRect(p, f))) return false;
    return !nails?.has(key(p));
  }

  reachable(nails) {
    const seen = new Set([key(START)]);
    const q = [START];
    while (q.length) {
      const p = q.shift();
      if (inRect(p, BED)) return true;
      for (const [dc, dr] of Object.values(DIRS)) {
        const n = { c: p.c + dc, r: p.r + dr };
        if (!seen.has(key(n)) && this.walkable(n, nails)) { seen.add(key(n)); q.push(n); }
      }
    }
    return false;
  }

  drawRoom() {
    const b = this.board;
    const o = (cls, p, html = "") => {
      const d = el(`<div class="nc-o ${cls}">${html}</div>`);
      d.style.setProperty("--c", p.c); d.style.setProperty("--r", p.r);
      if (p.w) d.style.setProperty("--w", p.w);
      if (p.h) d.style.setProperty("--h", p.h);
      b.appendChild(d);
      return d;
    };
    o("", { c: 1.2, r: 4.15, w: 3.6, h: 1.7 }, ART.rug);
    this.steps = {};
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) this.steps[`${c},${r}`] = o("nc-step", { c, r });
    this.nailEls = {};
    for (const k of this.nails) {
      const [c, r] = k.split(",").map(Number);
      this.nailEls[k] = o("nc-nail", { c, r }, NAIL);
    }
    for (const f of FURNITURE) o("", f, ART[f.id]);
    o("", BED, ART.bed);
    o("", { c: 2.1, r: -0.02, w: 0.8, h: 0.16 }, ART.window);
    o("", { c: 0.02, r: 6.95, w: 1, h: 1.05 }, ART.door);
    o("", { c: 0.03, r: 6.55, w: 0.14, h: 0.24 }, ART.switch);
    o("", { c: 0.3, r: 7.45, w: 0.4, h: 0.4 }, ART.wreath);
    this.sleep = o("nc-sleep", BED, `<div class="head lui">${luiSVG({ mood: "smile" })}</div><div class="head giada"></div><div class="cover">${ART.blanket}</div>`);
    this.steps[key(START)].classList.add("on");

    this.lights = el(`<div class="nc-lights">${lightsSVG()}</div>`);
    b.appendChild(this.lights);
    this.dark = el(`<div class="nc-dark"></div>`);
    this.flash = el(`<div class="nc-flash"></div>`);
    this.giada = el(`<div class="nc-giada"><div class="spr">${giadaSVG({ mood: "smile" })}</div></div>`);
    b.append(this.dark, this.giada, this.flash);
    this.placeGiada();
  }

  fit() {
    const w = this.holder.clientWidth, h = this.holder.clientHeight;
    if (!w || !h) return;
    const cell = Math.floor(Math.min(w / COLS, h / ROWS));
    this.board.style.width = `${cell * COLS}px`;
    this.board.style.height = `${cell * ROWS}px`;
    this.board.style.setProperty("--cell", `${cell}px`);
  }

  placeGiada() {
    const { c, r } = this.pos;
    this.giada.style.setProperty("--gc", c);
    this.giada.style.setProperty("--gr", r);
    this.board.style.setProperty("--gx", `${((c + 0.5) * 100) / COLS}%`);
    this.board.style.setProperty("--gy", `${((r + 0.5) * 100) / ROWS}%`);
    this.dark.style.setProperty("--gx", `${((c + 0.5) * 100) / COLS}%`);
    this.dark.style.setProperty("--gy", `${((r + 0.5) * 100) / ROWS}%`);
  }

  setMood(mood) { this.giada.querySelector(".spr").innerHTML = giadaSVG({ mood }); }

  anim(cls, ms) {
    this.giada.classList.remove("walk", "bump", "ouch");
    void this.giada.offsetWidth;
    this.giada.classList.add(cls);
    this.timeout(() => this.giada.classList.remove(cls), ms);
  }

  // ---------- testo ----------
  talk(text) {
    if (!text) { this.say.innerHTML = ""; return; }
    this.say.innerHTML = `<span><b>Tu:</b> «${esc(text)}»</span>`;
  }

  bubble(text, cls = "", at = this.pos) {
    this.board.querySelectorAll(".nc-bubble").forEach((b) => b.remove());
    if (!text) return;
    const b = el(`<div class="nc-bubble ${cls}">${esc(text)}</div>`);
    const x = Math.min(Math.max(((at.c + 0.5) * 100) / COLS, 18), 82);
    b.style.left = `${x}%`;
    b.style.top = `${Math.max(((at.r - 0.55) * 100) / ROWS, 7)}%`;
    this.board.appendChild(b);
    this.timeout(() => b.remove(), 1600);
  }

  // ---------- gioco ----------
  move(dir) {
    if (this.busy || !this.playing || this.won) return;
    const [dc, dr] = DIRS[dir];
    const n = { c: this.pos.c + dc, r: this.pos.r + dr };
    const outside = n.c < 0 || n.r < 0 || n.c >= COLS || n.r >= ROWS;
    if (outside || FURNITURE.some((f) => inRect(n, f))) {
      this.ctx.sfx.bump();
      this.anim("bump", 350);
      return;
    }
    this.pos = n;
    this.placeGiada();
    this.busy = true;
    this.timeout(() => { this.busy = false; }, 170);

    if (inRect(n, BED)) return this.toBed();
    if (this.nails.has(key(n))) return this.stepOnNail(n);

    this.ctx.sfx.step();
    this.anim("walk", 200);
    if (!this.visited.has(key(n))) { this.visited.add(key(n)); this.steps[key(n)].classList.add("on"); }
  }

  stepOnNail(p) {
    this.busy = true;
    this.ahia++;
    this.hud(`Ahia: ${this.ahia}`);
    this.nailEls[key(p)].classList.add("found");
    this.timeout(() => {
      this.ctx.sfx.ouch();
      if (navigator.vibrate) try { navigator.vibrate(120); } catch {}
      this.setMood("ouch");
      this.anim("ouch", 700);
      this.bubble(pick(this.cfg.ouch || ["AHIA!"]));
    }, 140);
    this.timeout(() => this.talk(pick(this.cfg.afterOuch || ["…forse uno c'era."])), 700);
    this.timeout(() => this.giada.classList.add("gone"), 1350);
    this.timeout(() => {
      this.giada.style.transition = "none";
      this.pos = { ...START };
      this.placeGiada();
      this.setMood("smile");
      this.phoneLeft = this.phoneMax;
      this.updatePhone();
      void this.giada.offsetWidth;
      this.giada.style.transition = "";
      this.giada.classList.remove("gone");
      this.busy = false;
    }, 1750);
  }

  toBed() {
    this.busy = true;
    this.playing = false;
    this.ctx.sfx.good();
    this.anim("walk", 200);
    // Giada si infila sotto le coperte accanto a lui: due teste sui cuscini
    this.sleep.querySelector(".head.giada").innerHTML = giadaSVG({ mood: "sleep" });
    this.timeout(() => {
      this.giada.classList.add("asleep");
      this.sleep.classList.add("on");
      this.sleep.querySelector(".head.lui").innerHTML = luiSVG({ mood: "sleep" });
    }, 260);
    this.timeout(() => {
      this.bubble("Zzz…", "zz", { c: 5, r: 1.25 });
      this.talk(this.cfg.win || "Buonanotte ❤");
      this.hud("");
    }, 700);
    this.timeout(() => this.onWin(), 1900);
  }

  updatePhone() {
    this.phoneBtn.querySelector("small").textContent = `×${this.phoneLeft}`;
    this.phoneBtn.disabled = this.phoneLeft <= 0;
  }

  usePhone() {
    if (!this.playing || this.won || this.phoneLeft <= 0 || this.board.classList.contains("phone")) return;
    this.phoneLeft--;
    this.updatePhone();
    this.ctx.sfx.click();
    this.board.classList.add("phone", "lit");
    this.timeout(() => this.board.classList.remove("phone", "lit"), 1100);
  }

  scheduleLightning(ms) {
    this.timeout(() => {
      if (!this.playing) return;
      this.flash.classList.remove("go"); void this.flash.offsetWidth; this.flash.classList.add("go");
      this.board.classList.add("lit");
      this.timeout(() => this.ctx.sfx.thunder(), 450);
      this.timeout(() => { if (!this.board.classList.contains("phone")) this.board.classList.remove("lit"); }, 1000);
      if (this.flashes++ === 0 && this.cfg.firstFlash) this.timeout(() => this.bubble(this.cfg.firstFlash, "soft"), 250);
      this.scheduleLightning(6000 + Math.random() * 4000);
    }, ms);
  }
}

/** Filo di lucine lungo le pareti (brillano anche al buio). Coordinate in "caselle". */
function lightsSVG() {
  const cols = ["#f6e3b4", "#d16b74", "#f6e3b4", "#86b896", "#f6e3b4"];
  let wire = "", bulbs = "", k = 0;
  const bulb = (x, y) => { bulbs += `<circle class="b" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r=".09" fill="${cols[k % cols.length]}" style="animation-delay:${(k % 5) * 0.4}s;filter:drop-shadow(0 0 .12px ${cols[k % cols.length]})"/>`; k++; };
  // parete in alto (tra armadio e finestra non c'è spazio: va lungo tutto il muro) e parete di destra
  wire += `<path d="M0.05 0.06 ${Array.from({ length: 12 }, (_, i) => `Q${(i * 0.5 + 0.25).toFixed(2)} ${i % 2 ? 0.02 : 0.2} ${((i + 1) * 0.5).toFixed(2)} 0.06`).join(" ")}" fill="none" stroke="#2f4a3c" stroke-width=".03"/>`;
  for (let i = 0; i < 12; i++) bulb(i * 0.5 + 0.25, i % 2 ? 0.07 : 0.15);
  wire += `<path d="M5.94 0.1 ${Array.from({ length: 14 }, (_, i) => `Q${i % 2 ? 5.98 : 5.8} ${(i * 0.5 + 0.35).toFixed(2)} 5.94 ${((i + 1) * 0.5 + 0.1).toFixed(2)}`).join(" ")}" fill="none" stroke="#2f4a3c" stroke-width=".03"/>`;
  for (let i = 0; i < 14; i++) bulb(i % 2 ? 5.95 : 5.86, i * 0.5 + 0.35);
  return `<svg viewBox="0 0 6 8" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${wire}${bulbs}</svg>`;
}
