// Livello 5 — Salva Giada in montagna.
// Giada sale da sola un sentiero (scorrimento laterale automatico). Quattro barre calano: Fame, Sete,
// Caldo, Stanchezza. Lui tocca gli aiuti (baguette, acqua, ventilatore portatile, panchina). Se una barra arriva a zero
// Giada si accascia in modo drammatico e riparte dall'ultimo checkpoint. Vince quando arriva in cima.
import { Level } from "./base.js";
import { el, esc, pick, rand } from "../js/ui.js";
import { giadaHikerSVG, luiHikerSVG } from "../js/characters.js";
import { PICONS, FAN_ICON } from "../js/picons.js";
import { tr } from "../js/i18n.js";

const LEN = 3000;                 // lunghezza del sentiero (px)
const CHECKPOINTS = [0, 1000, 2000];
const WALK = 50;                  // px al secondo (passo lento, circa un minuto fino in cima)
// secondi per passare da pieno a vuoto
const DECAY = { fame: 34, sete: 24, caldo: 28, stanco: 32 };
const KEYS = ["fame", "sete", "caldo", "stanco"];
const pi = (svg) => `<span class="pi">${svg}</span>`;
const ICON = { fame: pi(PICONS["🥖"]), sete: "💧", caldo: pi(FAN_ICON), stanco: "🪑", choco: "🍫" };
const HELP = [...KEYS, "choco"]; // il cioccolatino si usa una volta sola
const BAR_ICON = { fame: "🍞", sete: "🥤", caldo: "☀️", stanco: "😮‍💨" };
const COOLDOWN = 1;

// azioni: braccio destro piegato con la mano davanti alla bocca/viso e l'oggetto in mano
// (coordinate del disegno di Giada, 120×200: spalla destra in 80,92; bocca in 60,68)
const SKIN = "#f6d5c1", TEE = "#3b3d42";
const bentArm = (ex, ey, hx, hy) => `
  <path d="M80 92 L${ex} ${ey}" stroke="${TEE}" stroke-width="10" stroke-linecap="round"/>
  <path d="M${ex} ${ey} L${hx} ${hy}" stroke="${SKIN}" stroke-width="7.5" stroke-linecap="round"/>`;
const hand = (hx, hy) => `<circle cx="${hx}" cy="${hy}" r="4.4" fill="${SKIN}"/>`;
const ACTS = {
  sete: { dur: 1.5, mood: "happy", draw: () => `${bentArm(93, 110, 72, 79)}
    <g class="pa" style="transform-origin:72px 79px"><g transform="translate(72 79) rotate(-55)">
      <rect x="-6" y="-15" width="12" height="22" rx="5" fill="#4f7d63" stroke="#2f4a3c" stroke-width="1.2"/>
      <rect x="-6" y="-8" width="12" height="4.5" fill="#86a891"/>
      <rect x="-3.5" y="-21" width="7" height="6.5" rx="1.5" fill="#c9a45c" stroke="#8a6a3a" stroke-width="1"/>
    </g></g>${hand(72, 79)}` },
  fame: { dur: 1.7, mood: "happy", draw: () => `${bentArm(93, 112, 73, 82)}
    <g class="pa" style="transform-origin:73px 82px"><g transform="translate(73 82) rotate(-48)">
      <g class="bag-full"><path d="M-3.5 -24 C-3.5 -27 3.5 -27 3.5 -24 L3.5 18 C3.5 21 -3.5 21 -3.5 18 Z" fill="#e3c28f" stroke="#a8733f" stroke-width="1.2"/>
        <path d="M-2.5 -18 l4 2.5 M-2.5 -8 l4 2.5 M-2.5 2 l4 2.5 M-2.5 12 l4 2.5" stroke="#b98b62" stroke-width="1.3" stroke-linecap="round"/></g>
      <g class="bag-half"><path d="M-3.5 -7 L-1.5 -9 L0 -7 L1.8 -9.5 L3.5 -7 L3.5 18 C3.5 21 -3.5 21 -3.5 18 Z" fill="#e3c28f" stroke="#a8733f" stroke-width="1.2"/>
        <path d="M-1.5 -7 L1.5 -7" stroke="#f6ecd4" stroke-width="2"/>
        <path d="M-2.5 2 l4 2.5 M-2.5 12 l4 2.5" stroke="#b98b62" stroke-width="1.3" stroke-linecap="round"/></g>
    </g></g>${hand(73, 82)}` },
  choco: { dur: 1.4, mood: "laugh", draw: () => `${bentArm(93, 110, 70, 79)}
    <g class="pa" style="transform-origin:70px 79px"><g transform="translate(70 79) rotate(-35)">
      <rect x="-5" y="-12" width="10" height="16" rx="1.5" fill="#5a3324" stroke="#3a2016" stroke-width="1"/>
      <path d="M-5 -6 H5 M0 -12 V4" stroke="#7a4a34" stroke-width="1"/>
      <rect x="-5.5" y="-2" width="11" height="9" rx="1" fill="#c9a45c" stroke="#8a6a3a" stroke-width="1"/>
    </g></g>${hand(70, 79)}` },
  caldo: { dur: 1.9, mood: "happy", draw: () => `${bentArm(96, 112, 86, 86)}
    <g transform="translate(86 86) rotate(-28)">
      <rect x="-2.5" y="-6" width="5" height="16" rx="2.5" fill="#86a891" stroke="#2f4a3c" stroke-width="1"/>
      <circle cx="0" cy="-15" r="10" fill="#fbf6ee" stroke="#2f4a3c" stroke-width="1.4"/>
      <g class="blades" style="transform-origin:0px -15px"><path d="M0 -15 C-2.5 -21 -0.5 -22.5 1.5 -21.5 C2.5 -19 1.5 -16.5 0 -15 Z M0 -15 C6 -17 7.5 -15 6.5 -13 C4 -12 1.5 -13 0 -15 Z M0 -15 C-3.5 -10 -5.5 -10.5 -6 -12.5 C-4.5 -14.5 -2 -15 0 -15 Z" fill="#9e2a3a"/></g>
      <circle cx="0" cy="-15" r="1.6" fill="#2f4a3c"/>
    </g>
    <path class="wind" d="M72 60 q-4 2 -8 0 M72 66 q-5 2 -10 0 M72 72 q-4 2 -8 0" stroke="#cfd8d1" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    ${hand(86, 86)}` },
};

const ground = (x) => -x * 0.13 - 22 * Math.sin(x / 170) - 10 * Math.sin(x / 61 + 2) * Math.min(1, x / 300);
const groundEnd = (x) => (x <= LEN ? ground(x) : ground(LEN) + Math.min(26, (x - LEN) * 0.4)); // alla fine: la riva del lago

const CSS = `
.mt-wrap { position:absolute; inset:0; display:flex; flex-direction:column; padding:50px 12px 12px; gap:8px; align-items:center; }
.mt-bars { width:100%; max-width:420px; display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; }
.mt-bar { background:#fff; border-radius:12px; padding:4px 6px 5px; box-shadow:0 3px 0 rgba(158,42,58,.18), var(--shadow-sm); }
.mt-bar .top { display:flex; align-items:center; gap:3px; font-family:var(--font-title); font-weight:700; font-size:.66rem; color:var(--ink); white-space:nowrap; overflow:hidden; }
.mt-bar .track { height:9px; border-radius:999px; background:#efe6d6; margin-top:3px; overflow:hidden; }
.mt-bar .track i { display:block; height:100%; border-radius:999px; background:#4f7d63; transition: background .3s; }
.mt-bar.low { animation: mt-flash .6s ease-in-out infinite; }
.mt-bar.drop { animation: shake .4s ease; }
.mt-bar.low .track i { background:#9e2a3a; }
.mt-bar.mid .track i { background:#e6cc8a; }
@keyframes mt-flash { 50% { box-shadow:0 0 0 3px #9e2a3a, var(--shadow-sm); } }
.mt-scene { position:relative; flex:1; min-height:0; width:100%; max-width:420px; border-radius:20px; overflow:hidden; box-shadow:var(--shadow); }
.mt-scene canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
.mt-giada { position:absolute; width:92px; aspect-ratio:120/200; transform-origin:50% 100%; pointer-events:none; z-index:2; }
.mt-giada .spr { width:100%; height:100%; transform-origin:50% 100%; }
.mt-giada .spr svg { width:100%; height:100%; display:block; filter: drop-shadow(0 3px 2px rgba(0,0,0,.25)); }
.mt-giada.walk .spr { animation: mt-walk .7s ease-in-out infinite; }
@keyframes mt-walk { 0%,50%,100% { transform: translateY(0); } 25%,75% { transform: translateY(-3px); } }
.mt-giada .leg-l, .mt-giada .leg-r, .mt-giada .arm-l, .mt-giada .arm-r { transform-box: view-box; }
.mt-giada.walk .leg-l { animation: mt-leg .7s ease-in-out infinite; }
.mt-giada.walk .leg-r { animation: mt-leg .7s ease-in-out -.35s infinite; }
.mt-giada.walk .arm-l { animation: mt-arm .7s ease-in-out -.35s infinite; }
.mt-giada.walk .arm-r { animation: mt-arm .7s ease-in-out infinite; }
@keyframes mt-leg { 0%,100% { transform: rotate(14deg); } 50% { transform: rotate(-14deg); } }
@keyframes mt-arm { 0%,100% { transform: rotate(-12deg); } 50% { transform: rotate(12deg); } }
.mt-giada.act .arm-r { opacity: 0; }
.mt-giada .act-layer, .mt-giada .pa, .mt-giada .blades { transform-box: view-box; }
.mt-giada.act .act-layer { animation: mt-raise .25s ease-out; }
@keyframes mt-raise { from { opacity: 0; transform: translateY(8px); } }
.mt-giada.act-sete .pa { animation: mt-drink .55s ease-in-out .25s infinite; }
@keyframes mt-drink { 50% { transform: rotate(-16deg); } }
.mt-giada.act-fame .pa, .mt-giada.act-choco .pa { animation: mt-munch .32s ease-in-out .25s infinite; }
@keyframes mt-munch { 50% { transform: translate(-1.5px, -1.5px); } }
.mt-giada .bag-half { display: none; }
.mt-giada.bitten .bag-full { display: none; }
.mt-giada.bitten .bag-half { display: inline; }
.mt-giada.act-caldo .blades { animation: mt-spin .18s linear infinite; }
@keyframes mt-spin { to { transform: rotate(360deg); } }
.mt-giada.act-caldo .wind { animation: mt-wind .5s ease-in-out infinite; }
@keyframes mt-wind { 50% { opacity: .2; transform: translateX(-2px); } }
.mt-crumb { position:absolute; z-index:3; width:5px; height:4px; border-radius:2px; background:#e3c28f; pointer-events:none; animation: mt-crumb .7s ease-in forwards; }
@keyframes mt-crumb { to { transform: translate(var(--dx), 40px) rotate(120deg); opacity:0; } }
.mt-giada.sit .spr { transform: scaleY(.86); }
.mt-giada.down .spr { transform: translate(-6px, 8px) rotate(80deg); transition: transform .5s cubic-bezier(.5,-0.4,.6,1.4); }
.mt-giada.cheer .spr { animation: mt-cheer .5s ease-in-out infinite; }
@keyframes mt-cheer { 50% { transform: translateY(-14px); } }
.mt-lui { position:absolute; width:98px; aspect-ratio:120/210; pointer-events:none; z-index:2; }
.mt-lui .spr { width:100%; height:100%; transform-origin:50% 100%; }
.mt-lui .spr svg { width:100%; height:100%; display:block; filter: drop-shadow(0 3px 2px rgba(0,0,0,.25)); }
.mt-lui .leg-l, .mt-lui .leg-r, .mt-lui .arm-l, .mt-lui .arm-r { transform-box: view-box; }
.mt-lui.walk .spr { animation: mt-walk .7s ease-in-out -.2s infinite; }
.mt-lui.walk .leg-l { animation: mt-leg .7s ease-in-out -.2s infinite; }
.mt-lui.walk .leg-r { animation: mt-leg .7s ease-in-out -.55s infinite; }
.mt-lui.walk .arm-l { animation: mt-arm .7s ease-in-out -.55s infinite; }
.mt-lui.walk .arm-r { animation: mt-arm .7s ease-in-out -.2s infinite; }
.mt-lui .arm-r { transition: transform .2s ease; }
.mt-lui.give .arm-r { animation: none; transform: rotate(-72deg); }
.mt-lui.worried .spr { animation: shake .45s ease 2; }
.mt-bubble.lui { border-color:#4f7d63; transform:translate(-70%, -100%); border-radius:16px 16px 4px 16px; }
.mt-bench { position:absolute; width:96px; transform:translate(-50%, 0); z-index:1; pointer-events:none; }
.mt-bubble { position:absolute; z-index:3; transform:translate(-20%, -100%); max-width:62%; pointer-events:none;
  background:#fff; border:3px solid var(--ink); border-radius:16px 16px 16px 4px; padding:5px 10px;
  font-family:var(--font-title); font-weight:600; font-size:.95rem; line-height:1.2; color:var(--ink); animation: mt-pop .3s cubic-bezier(.2,1.6,.4,1); }
@keyframes mt-pop { from { transform:translate(-20%, -100%) scale(.4); opacity:0 } to { transform:translate(-20%, -100%); opacity:1 } }
.mt-gift { position:absolute; z-index:4; font-size:1.8rem; pointer-events:none; transform:translate(-50%,-50%);
  transition: left .45s cubic-bezier(.4,0,.6,1), top .45s cubic-bezier(.3,-0.5,.7,1), opacity .45s, transform .45s; }
.mt-help { width:100%; max-width:420px; display:grid; grid-template-columns:repeat(5, 1fr); gap:6px; }
.mt-btn.special { box-shadow:0 4px 0 #c9a45c, 0 0 0 2px #d9bc76, var(--shadow-sm); font-size:.6rem; }
.mt-btn.special .once { position:absolute; top:3px; right:4px; font-size:.5rem; letter-spacing:.5px; color:#a8823e; text-transform:uppercase; }
.mt-btn.used { opacity:.35; box-shadow:var(--shadow-sm); cursor:default; }
.mt-btn { position:relative; border:0; border-radius:18px; background:#fff; padding:6px 2px 6px; cursor:pointer; overflow:hidden;
  box-shadow:0 4px 0 #e6cc8a, var(--shadow-sm); display:flex; flex-direction:column; align-items:center; gap:1px;
  font-family:var(--font-title); font-weight:700; font-size:.72rem; color:var(--red-deep); }
.mt-btn .e { font-size:1.9rem; line-height:1.15; }
.mt-btn:active { transform: translateY(3px); box-shadow:0 1px 0 #e6cc8a, var(--shadow-sm); }
.mt-btn .cd { position:absolute; left:0; right:0; bottom:0; height:0; background:rgba(74,52,38,.18); }
.mt-btn.need { box-shadow:0 4px 0 #9e2a3a, 0 0 0 3px #9e2a3a; }
`;

export default class Montagna extends Level {
  build() {
    const cfg = this.ctx.content.montagna || {};
    this.cfg = cfg;
    this.x = 0;
    this.check = 0;
    this.bars = { fame: 100, sete: 100, caldo: 100, stanco: 100 };
    this.cd = { fame: 0, sete: 0, caldo: 0, stanco: 0 };
    this.state = "wait"; // wait | walk | sit | down | top
    this.sitT = 0;
    this.lowSaid = {};
    // ogni barra cala a una velocità che cambia a caso; ogni tanto c'è un calo improvviso
    this.rate = { fame: 1, sete: 1, caldo: 1, stanco: 1 };
    this.rateT = { fame: 0, sete: 0, caldo: 0, stanco: 0 };

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const bars = KEYS.map((k) => `<div class="mt-bar" data-k="${k}"><div class="top">${BAR_ICON[k]} ${esc(cfg.bars?.[k] || k)}</div><div class="track"><i></i></div></div>`).join("");
    const help = HELP.map((k) => `<button class="mt-btn ${k === "choco" ? "special" : ""}" data-k="${k}">${k === "choco" ? `<span class="once">×1</span>` : ""}<span class="e">${ICON[k]}</span>${esc(cfg.help?.[k] || k)}<span class="cd"></span></button>`).join("");
    const wrap = el(`<div class="mt-wrap">
      <div class="mt-bars">${bars}</div>
      <div class="mt-scene"><canvas></canvas>
        <svg class="mt-bench" viewBox="0 0 96 40" style="display:none"><rect x="6" y="8" width="84" height="7" rx="3" fill="#a8794d"/><rect x="6" y="18" width="84" height="7" rx="3" fill="#8a5a36"/>
          <rect x="14" y="24" width="6" height="16" fill="#5a3a24"/><rect x="76" y="24" width="6" height="16" fill="#5a3a24"/></svg>
        <div class="mt-lui walk"><div class="spr">${luiHikerSVG({ mood: "smile" })}</div></div>
        <div class="mt-giada"><div class="spr">${giadaHikerSVG({ mood: "smile" })}</div></div>
      </div>
      <div class="mt-help">${help}</div>
    </div>`);
    this.stage.appendChild(wrap);
    this.scene = wrap.querySelector(".mt-scene");
    this.canvas = wrap.querySelector("canvas");
    this.giada = wrap.querySelector(".mt-giada");
    this.lui = wrap.querySelector(".mt-lui");
    this.luiSpr = wrap.querySelector(".mt-lui .spr");
    this.spr = wrap.querySelector(".mt-giada .spr");
    this.bench = wrap.querySelector(".mt-bench");
    this.barEls = Object.fromEntries(KEYS.map((k) => [k, wrap.querySelector(`.mt-bar[data-k=${k}]`)]));
    this.btnEls = Object.fromEntries(HELP.map((k) => [k, wrap.querySelector(`.mt-btn[data-k=${k}]`)]));
    HELP.forEach((k) => this.listen(this.btnEls[k], "click", () => this.give(k)));
    this.listen(window, "keydown", (e) => { const n = +e.key; if (n >= 1 && n <= 5) this.give(HELP[n - 1]); });

    this.fit();
    this._ro = new ResizeObserver(() => this.fit());
    this._ro.observe(this.scene);
    this.loop((dt) => { this.update(dt); this.draw(); });
    this.renderBars();
    this.hud("⛰️ 0%");
  }

  destroy() { this._ro?.disconnect(); super.destroy(); }
  reset() { this._ro?.disconnect(); super.reset(); }

  start() { this.state = "walk"; this.giada.classList.add("walk"); }

  fit() {
    const r = this.scene.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = r.width; this.H = r.height; this.dpr = dpr;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
  }

  mood(m) { this.spr.innerHTML = giadaHikerSVG({ mood: m }); }

  bubble(text, ms = 1600) {
    this.scene.querySelectorAll(".mt-bubble").forEach((b) => b.remove());
    if (!text) return;
    const b = el(`<div class="mt-bubble">${esc(text)}</div>`);
    b.style.left = `${this.gx + 30}px`;
    b.style.top = `${this.gy - 120}px`;
    this.scene.appendChild(b);
    if (ms) this.timeout(() => b.remove(), ms);
  }

  // ---------- aiuti ----------
  give(k) {
    if (k === "choco") return this.giveChoco();
    if (this.state !== "walk" && this.state !== "sit" && this.state !== "act") return;
    if (this.cd[k] > 0) return;
    this.cd[k] = COOLDOWN;
    this.ctx.sfx.pop();
    this.flyGift(k);
    this.timeout(() => {
      this.bars[k] = 100;
      this.lowSaid[k] = false;
      if (this.state === "down" || this.state === "top") return;
      if (k === "stanco") this.sit();
      else this.act(k);
      if (Math.random() < 0.6) this.bubble(pick(this.cfg.thanks || ["Grazie!"]), 1200);
      this.renderBars();
    }, 380);
  }

  flyGift(k) {
    // è lui che glielo passa: parte dalla sua mano
    this.lui.classList.remove("give"); void this.lui.offsetWidth; this.lui.classList.add("give");
    this.timeout(() => this.lui.classList.remove("give"), 650);
    if (Math.random() < 0.4) this.luiSay(pick(this.cfg.lui || ["Tieni!"]));
    const g = el(`<div class="mt-gift">${ICON[k]}</div>`);
    g.style.left = `${this.lx + 40}px`;
    g.style.top = `${this.ly - 85}px`;
    this.scene.appendChild(g);
    void g.offsetWidth;
    g.style.left = `${this.gx}px`;
    g.style.top = `${this.gy - 110}px`;
    g.style.transform = "translate(-50%,-50%) scale(.6)";
    g.style.opacity = "0";
    this.timeout(() => g.remove(), 480);
  }

  /** cioccolatino (una volta sola): riempie la barra più bassa in quel momento */
  giveChoco() {
    if (this.chocoUsed || !["walk", "sit", "act"].includes(this.state)) return;
    this.chocoUsed = true;
    const low = KEYS.reduce((a, b) => (this.bars[b] < this.bars[a] ? b : a));
    this.btnEls.choco.classList.add("used");
    this.btnEls.choco.disabled = true;
    this.ctx.sfx.pop();
    this.flyGift("choco");
    this.timeout(() => {
      if (this.state === "down" || this.state === "top") return;
      this.bars[low] = 100;
      this.lowSaid[low] = false;
      this.barEls[low].classList.remove("drop"); void this.barEls[low].offsetWidth; this.barEls[low].classList.add("drop");
      this.ctx.sfx.chime();
      if (this.state !== "sit") this.act("choco");
      this.bubble(this.cfg.chocoLine || "Cioccolato!", 1500);
      this.renderBars();
    }, 380);
  }

  luiMood(m) { this.luiSpr.innerHTML = luiHikerSVG({ mood: m }); }
  luiSay(text, ms = 1300) {
    this.scene.querySelectorAll(".mt-bubble.lui").forEach((b) => b.remove());
    const b = el(`<div class="mt-bubble lui">${esc(text)}</div>`);
    b.style.left = `${this.lx + 10}px`;
    b.style.top = `${this.ly - 175}px`;
    this.scene.appendChild(b);
    this.timeout(() => b.remove(), ms);
  }

  /** Giada si ferma un attimo: beve dalla borraccia, mangia mezza baguette o si fa vento */
  act(k) {
    const a = ACTS[k];
    if (!a || this.state === "down" || this.state === "top") return;
    this.clearAct();
    this.state = "act";
    this.actT = a.dur;
    this.mood(a.mood);
    const g = this.giada;
    g.classList.remove("sit");
    g.classList.add("walk");
    g.querySelector(".act-layer").innerHTML = a.draw();
    void g.offsetWidth;
    g.classList.add("act", `act-${k}`);
    if (k === "fame") this.timeout(() => { if (this.state === "act") { g.classList.add("bitten"); this.crumbs(); this.ctx.sfx.bite?.(); } }, 750);
    if (k === "sete") this.timeout(() => this.ctx.sfx.drink?.(), 150);
    if (k === "caldo") this.timeout(() => this.ctx.sfx.fan?.(a.dur - 0.3), 250);
    if (k === "choco") this.timeout(() => this.ctx.sfx.choco?.(), 100);
  }
  clearAct() {
    const g = this.giada;
    g.classList.remove("act", "act-sete", "act-fame", "act-caldo", "act-choco", "bitten");
    const layer = g.querySelector(".act-layer"); if (layer) layer.innerHTML = "";
  }
  crumbs() {
    for (let i = 0; i < 5; i++) {
      const c = el(`<div class="mt-crumb" style="left:${this.gx + 6 + Math.random() * 10}px;top:${this.gy - 118}px;--dx:${(Math.random() * 30 - 15).toFixed(0)}px"></div>`);
      this.scene.appendChild(c);
      this.timeout(() => c.remove(), 750);
    }
  }

  sit() {
    this.clearAct();
    this.state = "sit";
    this.sitT = 1.3;
    this.ctx.sfx.sitDown?.();
    this.giada.classList.remove("walk");
    this.giada.classList.add("sit");
    this.bench.style.display = "";
  }

  // ---------- gioco ----------
  update(dt) {
    if (!this.W) return;
    for (const k of KEYS) this.cd[k] = Math.max(0, this.cd[k] - dt);

    if (this.state === "walk" || this.state === "sit" || this.state === "act") {
      if (this.state === "walk" || this.state === "act") {
        // mentre beve, mangia o si fa vento continua a camminare
        if (this.state === "act") {
          this.actT -= dt;
          if (this.actT <= 0) { this.clearAct(); this.mood("smile"); this.state = "walk"; }
        }
        this.x = Math.min(LEN, this.x + WALK * dt);
        // checkpoint
        const cp = CHECKPOINTS.filter((c) => c <= this.x).pop();
        if (cp > this.check) { this.check = cp; this.ctx.sfx.good(); this.bubble(this.cfg.checkpoint, 1300); }
        if (this.x >= LEN) return this.summit();
      } else {
        this.sitT -= dt;
        if (this.sitT <= 0) { this.state = "walk"; this.giada.classList.remove("sit"); this.giada.classList.add("walk"); this.bench.style.display = "none"; }
      }
      // le barre calano (seduta si riposa e cala tutto più piano)
      const slow = this.state === "sit" ? 0.3 : 1;
      for (const k of KEYS) {
        this.rateT[k] -= dt;
        if (this.rateT[k] <= 0) { this.rate[k] = rand(0.5, 1.6); this.rateT[k] = rand(2, 4.5); }
        this.bars[k] = Math.max(0, this.bars[k] - (100 / DECAY[k]) * this.rate[k] * dt * slow);
        // calo improvviso (mai fino a zero di colpo: c'è sempre il tempo di reagire)
        if (this.state !== "sit" && Math.random() < dt * 0.03 && this.bars[k] > 45) {
          this.bars[k] = Math.max(30, this.bars[k] - rand(10, 20));
          const bEl = this.barEls[k]; bEl.classList.remove("drop"); void bEl.offsetWidth; bEl.classList.add("drop");
          this.ctx.sfx.tap();
        }
        if (this.bars[k] < 30 && !this.lowSaid[k]) { this.lowSaid[k] = true; this.bubble(this.cfg.low?.[k], 1500); }
        if (this.bars[k] <= 0) return this.collapse();
      }
      this.renderBars();
      const pct = Math.round((this.x / LEN) * 100);
      if (pct !== this._pct) { this._pct = pct; this.hud(`⛰️ ${pct}%`); }
    }
  }

  renderBars() {
    for (const k of KEYS) {
      const v = this.bars[k];
      const b = this.barEls[k];
      b.querySelector("i").style.width = `${v}%`;
      b.classList.toggle("low", v < 30);
      b.classList.toggle("mid", v >= 30 && v < 55);
      this.btnEls[k].classList.toggle("need", v < 30);
      this.btnEls[k].querySelector(".cd").style.height = `${(this.cd[k] / COOLDOWN) * 100}%`;
    }
  }

  collapse() {
    this.clearAct();
    this.luiMood("ouch");
    this.lui.classList.add("worried");
    this.luiSay(this.cfg.luiWorried || "Giada!", 2200);
    this.timeout(() => { this.lui.classList.remove("worried"); this.luiMood("smile"); }, 2800);
    this.state = "down";
    this.ctx.sfx.wrong();
    this.giada.classList.remove("walk", "sit");
    this.bench.style.display = "none";
    this.mood("sleep");
    this.giada.classList.add("down");
    this.bubble(this.cfg.collapse || "Non ce la faccio…", 0);
    this.renderBars();
    this.timeout(() => { this.giada.style.transition = "opacity .4s"; this.giada.style.opacity = "0"; }, 2300);
    this.timeout(() => {
      this.x = this.check;
      for (const k of KEYS) { this.bars[k] = 100; this.cd[k] = 0; this.lowSaid[k] = false; }
      this.bubble("");
      this.mood("smile");
      this.giada.classList.remove("down");
      this.giada.style.opacity = "1";
      this.giada.classList.add("walk");
      this.renderBars();
      this.state = "walk";
    }, 2800);
  }

  summit() {
    this.clearAct();
    this.state = "top";
    this.giada.classList.remove("walk", "sit");
    this.giada.classList.add("cheer");
    this.mood("laugh");
    this.ctx.sfx.good();
    this.hud("⛰️ Lago!");
    this.luiMood("happy");
    this.bubble(this.cfg.win || "In cima!", 0);
    this.timeout(() => this.onWin(), 1600);
  }

  // ---------- disegno ----------
  draw() {
    const { W, H, dpr } = this;
    if (!W) return;
    const cx = this.canvas.getContext("2d");
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gxScreen = W * 0.3;
    const camX = this.x - gxScreen;
    const baseY = H * 0.74;
    const sy = (x) => baseY + (groundEnd(x) - ground(this.x));   // dove stanno gli alberi
    const POFF = H * 0.09;
    const py = (x) => sy(x) + POFF;                                // il sentiero, un po' più avanti

    // cielo
    const sky = cx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#5fb4ff"); sky.addColorStop(0.6, "#bfe3f5"); sky.addColorStop(1, "#eaf6fb");
    cx.fillStyle = sky; cx.fillRect(0, 0, W, H);
    // sole
    cx.fillStyle = "rgba(255,230,120,.35)"; circle(cx, W * 0.82, H * 0.14, 34);
    cx.fillStyle = "#e6cc8a"; circle(cx, W * 0.82, H * 0.14, 20);
    // nuvole
    cx.fillStyle = "rgba(255,255,255,.9)";
    for (let i = 0; i < 4; i++) {
      const x = ((i * 190 - camX * 0.1) % (W + 160) + W + 160) % (W + 160) - 80, y = H * (0.1 + (i % 2) * 0.1);
      circle(cx, x, y, 14); circle(cx, x + 16, y - 6, 17); circle(cx, x + 34, y, 13);
    }
    // montagne lontane (parallasse)
    mountains(cx, W, H, camX * 0.15, H * 0.5, 110, "#9fb6d6", "#fff");
    mountains(cx, W, H, camX * 0.35 + 300, H * 0.62, 80, "#7fa98a", null);
    forest(cx, W, camX * 0.5, H * 0.66, "#3f6b52");

    // terreno
    cx.beginPath();
    cx.moveTo(-10, H + 10);
    for (let px = -10; px <= W + 10; px += 6) cx.lineTo(px, sy(camX + px));
    cx.lineTo(W + 10, H + 10); cx.closePath();
    cx.fillStyle = "#62b660"; cx.fill();
    cx.beginPath();
    for (let px = -10; px <= W + 10; px += 6) cx.lineTo(px, sy(camX + px) - 2);
    cx.strokeStyle = "#7cc77a"; cx.lineWidth = 3; cx.lineJoin = "round"; cx.stroke();
    // lago alpino alla fine del percorso
    const lakeX = LEN + 40 - camX;
    if (lakeX < W + 20) {
      const top = sy(LEN + 200) - 8;
      const g2 = cx.createLinearGradient(0, top, 0, H);
      g2.addColorStop(0, "#7fb6c4"); g2.addColorStop(0.5, "#4f8fa3"); g2.addColorStop(1, "#3b7085");
      cx.fillStyle = g2;
      cx.beginPath(); cx.moveTo(lakeX + 30, top); cx.quadraticCurveTo(lakeX - 10, top + (H - top) * 0.4, lakeX + 10, H + 10);
      cx.lineTo(W + 20, H + 10); cx.lineTo(W + 20, top); cx.closePath(); cx.fill();
      // riflessi delle montagne e luccichii
      cx.fillStyle = "rgba(255,255,255,.18)";
      for (let i = 0; i < 4; i++) { const rx = lakeX + 70 + i * 90; cx.beginPath(); cx.moveTo(rx - 40, top + 2); cx.lineTo(rx + 40, top + 2); cx.lineTo(rx, top + 46); cx.closePath(); cx.fill(); }
      cx.fillStyle = "rgba(255,255,255,.7)";
      for (let i = 0; i < 10; i++) { const sx2 = lakeX + 40 + ((i * 53) % 280), sy2 = top + 18 + ((i * 37) % 120); cx.fillRect(sx2, sy2, 10 + (i % 3) * 6, 2); }
      // abeti sulla riva lontana
      for (let i = 0; i < 6; i++) pine(cx, lakeX + 50 + i * 55, top + 2, 1.1 + (i % 3) * 0.25);
      // sassi sulla riva
      cx.fillStyle = "#9aa3ab"; ellipse(cx, lakeX + 14, py(LEN + 54) + 4, 12, 6); ellipse(cx, lakeX + 30, py(LEN + 70) + 12, 8, 4);
    }

    // pini lungo il sentiero (sul pendio); tra uno e l'altro sassi e fiori
    // pini alti (circa il doppio di Giada), con radici sul pendio sopra il sentiero
    const step = 120;
    for (let k = Math.floor((camX - 160) / step); k <= Math.floor((camX + W + 160) / step); k++) {
      const h = (((k * 9301 + 49297) % 233280) + 233280) % 233280 / 233280;
      const wx = k * step + h * 50, px = wx - camX;
      if (wx > LEN - 30) continue; // verso il lago: spazio libero
      const gy = sy(wx);
      pine(cx, px, gy - 4 - h * 8, 4.2 + h * 1.6);
      if (k % 2 === 0) {
        const fx = px + 60, fy = sy(wx + 60) + 14;
        if (h < 0.5) { cx.fillStyle = "#9aa3ab"; ellipse(cx, fx, fy, 8, 4.5); }
        else { cx.fillStyle = ["#9e2a3a", "#e6cc8a", "#fff"][Math.floor(h * 6) % 3]; for (let f = 0; f < 3; f++) circle(cx, fx + f * 6, fy + (f % 2) * 3, 2.4); }
      }
    }
    // sentiero: una striscia più avanti rispetto agli alberi, dove camminano Giada e lui
    const pathEnd = Math.min(W + 10, LEN + 46 - camX);
    cx.beginPath();
    for (let px = -10; px <= pathEnd; px += 6) cx.lineTo(px, py(camX + px) - 7);
    for (let px = pathEnd; px >= -10; px -= 6) cx.lineTo(px, py(camX + px) + 8);
    cx.closePath(); cx.fillStyle = "#d8b27a"; cx.fill();
    cx.beginPath();
    for (let px = -10; px <= pathEnd; px += 6) cx.lineTo(px, py(camX + px) + 8);
    cx.strokeStyle = "#b9935d"; cx.lineWidth = 2; cx.stroke();
    cx.fillStyle = "#c49a63";
    for (let k = Math.floor((camX - 20) / 37); k <= Math.floor((camX + pathEnd) / 37); k++) { const wx = k * 37 + 11; ellipse(cx, wx - camX, py(wx) + ((k * 7) % 9) - 3, 2.4, 1.4); }
    // checkpoint
    for (const c of CHECKPOINTS.slice(1)) flag(cx, c - camX, py(c) - 8, c <= this.check ? "#4f7d63" : "#9e2a3a");
    // cartello del lago
    const tx = LEN + 30 - camX;
    if (tx > -60 && tx < W + 60) {
      const ty = py(LEN + 30) - 6;
      cx.fillStyle = "#6d4a31"; cx.fillRect(tx - 2, ty - 52, 4, 52);
      cx.fillStyle = "#b98b62"; cx.fillRect(tx - 24, ty - 66, 48, 18);
      cx.strokeStyle = "#6d4a31"; cx.lineWidth = 2; cx.strokeRect(tx - 24, ty - 66, 48, 18);
      cx.fillStyle = "#fbf6ee"; cx.font = "700 11px Jost, sans-serif"; cx.textAlign = "center"; cx.fillText(tr("LAGO"), tx, ty - 53); cx.textAlign = "start";
    }

    // posizione di Giada
    const gx = gxScreen, gy = py(this.x);
    this.gx = gx; this.gy = gy;
    const gw = this.giada.offsetWidth || 92, gh = gw * (200 / 120);
    this.giada.style.left = `${gx - gw / 2}px`;
    this.giada.style.top = `${gy - gh + 6}px`;
    const slope = Math.atan2(ground(this.x + 10) - ground(this.x - 10), 20);
    this.giada.style.transform = this.state === "down" ? "" : `rotate(${(slope * 0.35).toFixed(3)}rad)`;
    if (this.bench.style.display !== "none") { this.bench.style.left = `${gx}px`; this.bench.style.top = `${gy - 44}px`; }
    // lui cammina qualche passo dietro di lei
    const lx = gx - 68, ly = py(camX + lx);
    this.lx = lx; this.ly = ly;
    const lw = this.lui.offsetWidth || 98, lh = lw * (210 / 120);
    this.lui.style.left = `${lx - lw / 2}px`;
    this.lui.style.top = `${ly - lh + 6}px`;
    this.lui.style.transform = `rotate(${(slope * 0.35).toFixed(3)}rad)`;
    this.lui.classList.toggle("walk", this.state === "walk" || this.state === "act");
  }
}

function circle(cx, x, y, r) { cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill(); }
function ellipse(cx, x, y, rx, ry) { cx.beginPath(); cx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); cx.fill(); }
function mountains(cx, W, H, off, base, amp, col, snow) {
  // cime a punta ogni ~130px (altezze diverse ma fisse), scorrono con la parallasse
  const step = 130;
  const k0 = Math.floor((off - step) / step), k1 = Math.ceil((off + W + step) / step);
  const pts = [];
  for (let k = k0; k <= k1; k++) {
    const hsh = ((k * 9301 + 49297) % 233280 + 233280) % 233280 / 233280;
    const px = k * step - off + (hsh - 0.5) * 40;
    pts.push([px, base - amp * (0.45 + 0.55 * hsh)]);
    pts.push([px + step / 2, base - amp * 0.18 * hsh]);
  }
  cx.beginPath(); cx.moveTo(pts[0][0], H);
  for (const [x, y] of pts) cx.lineTo(x, y);
  cx.lineTo(pts[pts.length - 1][0], H); cx.closePath();
  cx.fillStyle = col; cx.fill();
  if (snow) {
    cx.fillStyle = snow;
    for (let i = 0; i < pts.length; i += 2) {
      const [x, y] = pts[i], d = 16;
      cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + d * 1.1, y + d); cx.lineTo(x + 4, y + d * 0.75); cx.lineTo(x - 4, y + d); cx.lineTo(x - d * 1.1, y + d); cx.closePath(); cx.fill();
    }
  }
}
function pine(cx, x, y, s) {
  cx.save(); cx.translate(x, y); cx.scale(s * 0.68, s); // più alto che largo, come un abete vero
  cx.fillStyle = "#6d4a31"; cx.fillRect(-3, -8, 6, 10);
  for (let i = 0; i < 4; i++) {
    const top = -62 + i * 13, w = 8 + i * 6, base = top + 22;
    cx.fillStyle = "#2f5d46"; cx.beginPath(); cx.moveTo(0, top); cx.lineTo(w, base); cx.lineTo(-w, base); cx.closePath(); cx.fill();
    cx.fillStyle = "#3f7a58"; cx.beginPath(); cx.moveTo(0, top); cx.lineTo(-w, base); cx.lineTo(0, base); cx.closePath(); cx.fill();
  }
  cx.restore();
}
/** fila di pini lontani (sagome) che scorre con la parallasse */
function forest(cx, W, off, base, col) {
  const step = 22;
  cx.fillStyle = col;
  for (let k = Math.floor(off / step) - 1; k <= Math.ceil((off + W) / step) + 1; k++) {
    const h = (((k * 7919 + 104729) % 1000) + 1000) % 1000 / 1000;
    const x = k * step - off, ht = 26 + h * 26, w = 9 + h * 5;
    cx.beginPath(); cx.moveTo(x, base - ht); cx.lineTo(x + w, base + 4); cx.lineTo(x - w, base + 4); cx.closePath(); cx.fill();
  }
  cx.fillRect(0, base + 2, W, 40);
}
function flag(cx, x, y, col) {
  cx.fillStyle = "#5a3a24"; cx.fillRect(x - 1.5, y - 46, 3, 46);
  cx.fillStyle = col; cx.beginPath(); cx.moveTo(x + 1.5, y - 46); cx.lineTo(x + 26, y - 39); cx.lineTo(x + 1.5, y - 32); cx.fill();
}
