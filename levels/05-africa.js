// Livello 5 — Intervista davanti a tutta l'Africa.
// Giada usa un ombrello come microfono e fa 5 domande assurde; lui sceglie tra 3 risposte (tutte buffe).
// L'"applausometro dell'Africa" (mappa stilizzata con tante lucine) si accende in base a quanto la risposta
// è teatrale. Si vince sempre: alla fine standing ovation continentale.
import { Level } from "./base.js";
import { el, esc, pick, shuffle } from "../js/ui.js";
import { giadaSVG } from "../js/characters.js";

// Africa stilizzata (disegnata a mano, viewBox 200×220)
const AFRICA = [
  [38, 40], [58, 27], [88, 28], [112, 36], [134, 33], [152, 40], [160, 66], [174, 92], [196, 96],
  [186, 116], [168, 134], [162, 160], [150, 182], [134, 202], [114, 210], [100, 204], [95, 184],
  [90, 160], [86, 138], [78, 122], [58, 118], [38, 114], [21, 99], [14, 79], [21, 59],
];
const MADAGASCAR = { cx: 178, cy: 172, rx: 7, ry: 16 };

function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// lucine dentro la sagoma (il "pubblico"), in ordine casuale ma fisso
function makeLights() {
  const pts = [];
  for (let y = 40; y < 210; y += 12) for (let x = 20; x < 196; x += 12) {
    const ox = (Math.floor(y / 12) % 2) * 6;
    if (inPoly(x + ox, y, AFRICA)) pts.push([x + ox, y]);
  }
  pts.push([MADAGASCAR.cx, MADAGASCAR.cy - 8], [MADAGASCAR.cx, MADAGASCAR.cy + 6]);
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return pts.map((p) => ({ p, k: rnd() })).sort((a, b) => a.k - b.k).map((o) => o.p);
}

// ombrello chiuso usato come microfono, nel sistema di coordinate di giadaSVG (120×200)
const UMBRELLA = `
  <g>
    <path d="M86 142 q-2 12 6 13 q7 0 7 -7" stroke="#6d4a31" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M87 138 L104 84" stroke="#6d4a31" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M98 112 C96 100 102 80 112 64 C114 82 110 102 104 116 Z" fill="#2f8a58"/>
    <path d="M101 112 C102 98 106 82 112 64" stroke="#1d6040" stroke-width="1.5" fill="none"/>
    <path d="M97 112 L105 116" stroke="#ffd34e" stroke-width="3" stroke-linecap="round"/>
    <path d="M112 64 L115 56" stroke="#6d4a31" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="87" cy="135" r="5" fill="#f6d5c1"/>
  </g>`;

const CSS = `
.af-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 14px 14px; gap:10px; }
.af-map { width:100%; max-width:420px; background:#1f2a4d; border-radius:22px; padding:10px 12px 12px; position:relative;
  box-shadow: 0 5px 0 #121a33, var(--shadow); display:flex; gap:10px; align-items:center; }
.af-map svg { height:150px; width:auto; flex:none; overflow:visible; }
.af-map .land { fill:#33406b; stroke:#4d5c8c; stroke-width:2; stroke-linejoin:round; }
.af-map .dot { fill:#56628c; transition: fill .3s, r .3s; }
.af-map .dot.on { fill:#ffd34e; animation: af-twinkle 1.2s ease-in-out infinite; }
@keyframes af-twinkle { 50% { fill:#fff3b8; } }
.af-map.ovation svg { animation: af-jump .5s ease-in-out infinite; }
@keyframes af-jump { 50% { transform: translateY(-5px) scale(1.03); } }
.af-side { flex:1; min-width:0; color:#fff; }
.af-side .lbl { font-family:var(--font-title); font-weight:700; font-size:.95rem; line-height:1.15; color:#ffd34e; }
.af-bar { margin-top:8px; height:16px; border-radius:999px; background:#121a33; overflow:hidden; box-shadow: inset 0 2px 3px rgba(0,0,0,.4); }
.af-bar i { display:block; height:100%; width:0; border-radius:999px; background:linear-gradient(90deg, #4fc28b, #ffd34e, #ff5a5f);
  transition: width .9s cubic-bezier(.3,1.3,.5,1); }
.af-pct { margin-top:6px; font-family:var(--font-title); font-weight:700; font-size:1.5rem; }
.af-react { margin-top:4px; font-size:.85rem; line-height:1.2; min-height:2.4em; opacity:.95; }
.af-scene { position:relative; flex:1; min-height:0; width:100%; max-width:420px; display:flex; align-items:flex-end; }
.af-giada { height:min(100%, 250px); aspect-ratio:120/200; flex:none; transform-origin:50% 100%; }
.af-giada svg { width:100%; height:100%; display:block; }
.af-giada.talk { animation: af-talk .35s ease-in-out 2; }
@keyframes af-talk { 50% { transform: rotate(-2deg) translateY(-3px); } }
.af-q { position:absolute; left:min(46%, 190px); right:0; top:6%;
  background:#fff; border:3px solid var(--ink); border-radius:18px; padding:10px 12px;
  font-family:var(--font-title); font-weight:600; font-size:1.08rem; line-height:1.25; color:var(--ink);
  animation: af-pop .35s cubic-bezier(.2,1.6,.4,1); }
.af-q::after { content:""; position:absolute; left:-11px; bottom:18px; width:16px; height:16px; background:#fff;
  border-left:3px solid var(--ink); border-bottom:3px solid var(--ink); transform: rotate(45deg); }
.af-q small { display:block; font-size:.72rem; letter-spacing:1px; text-transform:uppercase; color:var(--red); margin-bottom:2px; }
.af-me { position:absolute; right:0; bottom:4%; max-width:62%;
  background:var(--green); color:#fff; border-radius:18px 18px 4px 18px; padding:9px 13px;
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; box-shadow:0 4px 0 #1d6040;
  animation: af-pop .35s cubic-bezier(.2,1.6,.4,1); }
@keyframes af-pop { from { transform: scale(.4); opacity:0 } to { transform: none; opacity:1 } }
.af-answers { width:100%; max-width:420px; display:flex; flex-direction:column; gap:9px; }
.af-ans { border:0; border-radius:18px; padding:12px 14px; cursor:pointer; text-align:left;
  background:#fff; color:var(--ink); font-family:var(--font-title); font-weight:600; font-size:1.02rem; line-height:1.2;
  box-shadow: 0 4px 0 #ffd34e, var(--shadow-sm); display:flex; gap:10px; align-items:center;
  animation: af-pop .3s cubic-bezier(.2,1.6,.4,1) both; }
.af-ans b { flex:none; width:28px; height:28px; border-radius:50%; display:grid; place-items:center; background:var(--red); color:#fff; font-size:.9rem; }
.af-ans:active { transform: translateY(3px); box-shadow: 0 1px 0 #ffd34e, var(--shadow-sm); }
.af-ans:disabled { animation:none; opacity:.45; }
.af-ans.picked { opacity:1; background:#fff6d6; }
.af-clap { position:absolute; pointer-events:none; font-size:1.6rem; animation: af-clap 1.1s ease-out forwards; z-index:6; }
@keyframes af-clap { from { opacity:1; transform: translate(-50%, 0) scale(.6); } to { opacity:0; transform: translate(calc(-50% + var(--dx)), -90px) scale(1.2); } }
`;

export default class Africa extends Level {
  build() {
    const cfg = this.ctx.content.africa || {};
    this.cfg = cfg;
    this.questions = cfg.questions || [];
    this.max = this.questions.length * 3;
    this.i = 0;
    this.score = 0;
    this.busy = true;
    this.lightsOrder = makeLights();

    const poly = AFRICA.map((p) => p.join(",")).join(" ");
    const dots = this.lightsOrder.map(([x, y], k) => `<circle class="dot" data-k="${k}" cx="${x}" cy="${y}" r="3.6"/>`).join("");
    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="af-wrap">
      <div class="af-map">
        <svg viewBox="0 0 200 220" aria-label="Africa">
          <polygon class="land" points="${poly}"/>
          <ellipse class="land" cx="${MADAGASCAR.cx}" cy="${MADAGASCAR.cy}" rx="${MADAGASCAR.rx}" ry="${MADAGASCAR.ry}" transform="rotate(18 ${MADAGASCAR.cx} ${MADAGASCAR.cy})"/>
          ${dots}
        </svg>
        <div class="af-side">
          <div class="lbl">${esc(cfg.meter || "Applausometro dell'Africa")}</div>
          <div class="af-bar"><i></i></div>
          <div class="af-pct">0%</div>
          <div class="af-react"></div>
        </div>
      </div>
      <div class="af-scene"><div class="af-giada">${giadaSVG({ mood: "smile", extra: UMBRELLA })}</div></div>
      <div class="af-answers"></div>
    </div>`);
    this.stage.appendChild(wrap);
    this.map = wrap.querySelector(".af-map");
    this.dots = [...wrap.querySelectorAll(".dot")];
    this.bar = wrap.querySelector(".af-bar i");
    this.pct = wrap.querySelector(".af-pct");
    this.react = wrap.querySelector(".af-react");
    this.scene = wrap.querySelector(".af-scene");
    this.giada = wrap.querySelector(".af-giada");
    this.answers = wrap.querySelector(".af-answers");

    this.listen(window, "keydown", (e) => {
      const n = +e.key;
      if (n >= 1 && n <= 3) this.answers.children[n - 1]?.click();
    });
  }

  start() { this.ask(); }

  setGiada(mood) { this.giada.innerHTML = giadaSVG({ mood, extra: UMBRELLA }); }

  ask() {
    const q = this.questions[this.i];
    this.hud(`🎤 Domanda ${this.i + 1}/${this.questions.length}`);
    this.scene.querySelectorAll(".af-q, .af-me").forEach((n) => n.remove());
    this.setGiada("talk");
    this.giada.classList.remove("talk"); void this.giada.offsetWidth; this.giada.classList.add("talk");
    this.scene.appendChild(el(`<div class="af-q"><small>In diretta 🎙️</small>${esc(q.q)}</div>`));
    this.answers.innerHTML = "";
    shuffle(q.answers).forEach((a, k) => {
      const b = el(`<button class="af-ans" style="animation-delay:${k * 70}ms"><b>${k + 1}</b><span>${esc(a.t)}</span></button>`);
      b.addEventListener("click", () => this.answer(b, a));
      this.answers.appendChild(b);
    });
    this.busy = false;
  }

  answer(btn, a) {
    if (this.busy || this.won) return;
    this.busy = true;
    [...this.answers.children].forEach((b) => { b.disabled = true; });
    btn.classList.add("picked");
    this.ctx.sfx.tap();
    this.scene.appendChild(el(`<div class="af-me">${esc(a.t)}</div>`));

    const s = Math.max(1, Math.min(3, a.s || 1));
    this.timeout(() => {
      this.score += s;
      this.ctx.sfx.applause(s);
      this.setGiada(s === 3 ? "laugh" : "happy");
      this.react.textContent = pick(this.cfg.reactions?.[s] || ["Applausi!"]);
      this.setMeter(this.score / this.max);
      for (let k = 0; k < 2 + s * 2; k++) this.timeout(() => this.clap(), k * 120);
    }, 450);
    this.timeout(() => {
      this.i++;
      if (this.i >= this.questions.length) this.ovation();
      else this.ask();
    }, 2600);
  }

  setMeter(f) {
    const p = Math.round(Math.min(1, f) * 100);
    this.bar.style.width = `${p}%`;
    this.pct.textContent = `${p}%`;
    const n = Math.round(Math.min(1, f) * this.dots.length);
    this.dots.forEach((d, k) => d.classList.toggle("on", k < n));
  }

  clap() {
    const r = this.map.getBoundingClientRect(), s = this.stage.getBoundingClientRect();
    const x = r.left - s.left + 20 + Math.random() * (r.width * 0.45);
    const y = r.top - s.top + r.height * (0.4 + Math.random() * 0.5);
    const c = el(`<div class="af-clap" style="left:${x}px;top:${y}px;--dx:${(Math.random() * 60 - 30).toFixed(0)}px">${pick(["👏", "👏", "🙌", "✨", "❤️"])}</div>`);
    this.stage.appendChild(c);
    this.timeout(() => c.remove(), 1150);
  }

  ovation() {
    this.answers.innerHTML = "";
    this.scene.querySelectorAll(".af-q, .af-me").forEach((n) => n.remove());
    this.setGiada("laugh");
    this.setMeter(1);
    this.map.classList.add("ovation");
    this.react.textContent = this.cfg.ovation || "Standing ovation continentale!";
    this.scene.appendChild(el(`<div class="af-q"><small>Fine della diretta</small>${esc(this.cfg.ovation || "Standing ovation continentale!")}</div>`));
    this.hud("🌍 100%");
    this.ctx.sfx.applause(3);
    this.timeout(() => this.ctx.sfx.applause(3), 700);
    for (let k = 0; k < 16; k++) this.timeout(() => this.clap(), k * 90);
    this.timeout(() => this.onWin(), 1900);
  }
}
