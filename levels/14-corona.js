// Livello 14 — La corona d'alloro. Il giorno della sua laurea non avevamo la corona: ora la crea lui, come gli piace.
// Sotto c'è una cassetta con foglie e decorazioni (alloro, ulivo, agrifoglio, bacche, fiocco, stelline, pigna,
// stella alpina): si trascinano sull'anello, dove si mettono da sole lungo la curva; toccandone una nella cassetta
// va nel primo posto libero; toccandone una sulla corona la si toglie. Con abbastanza decorazioni si preme
// "È pronta!": la corona vola sulla sua testa, "Dottore!", e poi compare la foto della laurea.
import { Level } from "./base.js";
import { el, esc, pick } from "../js/ui.js";
import { luiSVG } from "../js/characters.js";

const LAUREL = `<path d="M20 2 C31 14 32 36 20 58 C8 36 9 14 20 2 Z" fill="#2f6b3f"/>
  <path d="M20 6 L20 56" stroke="#9cc49a" stroke-width="1.6"/>
  <path d="M20 20 L27 15 M20 30 L28 25 M20 40 L27 35 M20 20 L13 15 M20 30 L12 25 M20 40 L13 35" stroke="#5e9466" stroke-width="1" fill="none"/>
  <path d="M15 12 Q13 22 14 32" stroke="rgba(255,255,255,.45)" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const fan = (leaf, list) => list.map(([r, k, dx]) => `<g transform="translate(${20 + dx} 58) rotate(${r}) scale(${k}) translate(-20 -58)">${leaf}</g>`).join("");
const OLIVE_LEAF = `<path d="M20 4 C25 18 25 40 20 58 C15 40 15 18 20 4 Z" fill="#8fa889"/><path d="M20 8 L20 56" stroke="#c9d6c4" stroke-width="1.4"/>`;
const HOLLY_LEAF = `<path d="M20 4 L24 12 L30 12 L27 20 L32 26 L26 30 L29 38 L23 38 L22 46 L20 58 L18 46 L17 38 L11 38 L14 30 L8 26 L13 20 L10 12 L16 12 Z" fill="#2c5e3a"/>
  <path d="M20 8 L20 56" stroke="#6f9c6f" stroke-width="1.4"/>`;
const berry = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b3122a"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.3}" fill="#fff" opacity=".75"/>`;

// le decorazioni: disegno (rivolto verso l'alto), larghezza sulla corona (% dell'anello), livello (foglie sotto)
const ITEMS = {
  alloro: { w: 27, z: 1, vb: "-30 -10 100 80", svg: fan(LAUREL, [[-46, 0.7, -6], [46, 0.7, 6], [-22, 0.85, -2], [22, 0.85, 2], [0, 1, 0]]) },
  ulivo: { w: 25, z: 1, vb: "-30 -10 100 80", svg: `<path d="M20 60 C18 40 22 20 20 2" stroke="#7a6a4a" stroke-width="2" fill="none"/>
      ${fan(OLIVE_LEAF, [[-52, 0.55, -2], [52, 0.55, 2], [-30, 0.7, 0], [30, 0.7, 0], [0, 0.85, 0]])}
      <ellipse cx="9" cy="40" rx="4" ry="5.5" fill="#3b3a2a"/><ellipse cx="32" cy="34" rx="4" ry="5.5" fill="#4a4a33"/>` },
  agrifoglio: { w: 24, z: 1, vb: "-25 -5 90 70", svg: `${fan(HOLLY_LEAF, [[-38, 0.75, -2], [38, 0.75, 2], [0, 0.9, 0]])}${berry(16, 50)}${berry(25, 50)}${berry(20.5, 58)}` },
  bacche: { w: 12, z: 2, vb: "0 0 40 40", svg: `${berry(13, 16, 7)}${berry(27, 16, 7)}${berry(20, 27, 7.5)}` },
  fiocco: { w: 16, z: 3, vb: "0 0 60 50", svg: `<path d="M30 22 C18 6 4 8 6 20 C8 30 20 28 30 22 Z M30 22 C42 6 56 8 54 20 C52 30 40 28 30 22 Z" fill="#b3122a" stroke="#7d1f2e" stroke-width="1.5"/>
      <path d="M28 24 L18 46 L24 44 L27 49 L31 26 Z M32 24 L42 46 L36 44 L33 49 L29 26 Z" fill="#9e1a2a"/>
      <rect x="25" y="17" width="10" height="10" rx="3" fill="#d02a3e" stroke="#7d1f2e" stroke-width="1.5"/>
      <path d="M12 14 Q16 12 20 15" stroke="rgba(255,255,255,.45)" stroke-width="2" fill="none" stroke-linecap="round"/>` },
  stelline: { w: 12, z: 3, vb: "0 0 40 40", svg: `<path d="M20 3 L24.5 15 L37 15.5 L27 23 L30.5 35.5 L20 28 L9.5 35.5 L13 23 L3 15.5 L15.5 15 Z" fill="#d9a93c" stroke="#a67c2a" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M20 9 L22.5 16 L20 22 Z" fill="#f6e3b4"/><circle cx="34" cy="6" r="2.2" fill="#f6e3b4"/>` },
  pigna: { w: 12, z: 2, vb: "0 0 40 50", svg: `<path d="M20 4 C30 6 34 20 32 32 C30 42 24 48 20 48 C16 48 10 42 8 32 C6 20 10 6 20 4 Z" fill="#8a5a36"/>
      <path d="M10 18 Q20 24 30 18 M9 27 Q20 34 31 27 M10 36 Q20 43 30 36 M15 10 Q20 14 25 10" stroke="#5a3a24" stroke-width="1.6" fill="none"/>
      <path d="M14 14 L14 42 M20 8 L20 48 M26 14 L26 42" stroke="#5a3a24" stroke-width="1" opacity=".6"/>
      <path d="M12 12 Q16 5 20 4" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>` },
  stellalpina: { w: 14, z: 3, vb: "0 0 50 50", svg: `${[0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<path d="M25 25 C22 17 22 8 25 4 C28 8 28 17 25 25 Z" fill="#f4f1e8" stroke="#c9c4b4" stroke-width="1" transform="rotate(${r} 25 25)"/>`).join("")}
      <circle cx="25" cy="25" r="6" fill="#dcd38a"/><g fill="#b8ad5a"><circle cx="23" cy="23" r="1.4"/><circle cx="27" cy="24" r="1.4"/><circle cx="24.5" cy="27.5" r="1.4"/></g>` },
};
const KINDS = Object.keys(ITEMS);
const itemSVG = (k) => `<svg viewBox="${ITEMS[k].vb}" xmlns="http://www.w3.org/2000/svg">${ITEMS[k].svg}</svg>`;
const MAX_ITEMS = 40;

const CSS = `
.cr-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px; }
.cr-say { min-height:2.6em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.cr-say span { background:#fff; border-radius:16px; padding:5px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; animation: cr-pop .3s cubic-bezier(.2,1.6,.4,1); }
.cr-say b { color:var(--red); }
@keyframes cr-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.cr-top { position:relative; flex:1; min-height:0; width:100%; max-width:420px; display:grid; place-items:center; }
.cr-crown { position:relative; height:min(100%, 300px); aspect-ratio:1; transition: transform 1.1s cubic-bezier(.4,-0.3,.4,1.3), opacity .4s; z-index:3; touch-action:none; }
.cr-crown svg.ring { position:absolute; inset:0; width:100%; height:100%; overflow:visible; pointer-events:none; }
.cr-crown .it { position:absolute; transform-origin:50% 50%; cursor:pointer; animation: cr-in .35s cubic-bezier(.2,1.8,.4,1); }
.cr-crown .it svg { width:100%; height:auto; display:block; filter: drop-shadow(0 2px 1px rgba(0,0,0,.25)); pointer-events:none; }
.cr-crown .it.out { animation: cr-out .25s ease-in forwards; }
@keyframes cr-in { from { transform: translate(-50%,-50%) var(--rot) scale(1.7); opacity:0; } to { transform: translate(-50%,-50%) var(--rot); opacity:1; } }
@keyframes cr-out { to { transform: translate(-50%,-50%) var(--rot) scale(.2); opacity:0; } }
.cr-crown.done { animation: cr-glow 1s ease-in-out infinite; }
.cr-crown.back { position:absolute; z-index:1; pointer-events:none; filter: brightness(.82); }
.cr-crown.front { clip-path: inset(0 0 52% 0); }
.cr-crown.done .it { pointer-events:none; }
@keyframes cr-glow { 50% { filter: drop-shadow(0 0 12px #e6cc8a); } }
.cr-lui { position:absolute; left:50%; bottom:0; height:76%; aspect-ratio:120/210; transform:translateX(-50%); opacity:0; transition: opacity .6s; z-index:2; }
.cr-lui svg { width:100%; height:100%; display:block; }
.cr-top.final .cr-lui { opacity:1; }
.cr-dottore { position:absolute; left:50%; top:0; transform:translateX(-50%) scale(.3); opacity:0; z-index:4; white-space:nowrap;
  font-family:var(--font-title); font-weight:700; font-size:2.6rem; color:var(--red); -webkit-text-stroke:3px #fff; paint-order:stroke fill;
  text-shadow: 0 4px 0 rgba(94,20,34,.3); transition: transform .6s cubic-bezier(.2,1.8,.4,1), opacity .3s; }
.cr-dottore.on { transform:translateX(-50%) scale(1); opacity:1; }
.cr-box { width:100%; max-width:420px; border-radius:22px; padding:10px 8px 8px;
  background: repeating-linear-gradient(45deg, #c9945a 0 8px, #b98450 8px 16px); box-shadow: inset 0 0 0 4px #9a6a3a, 0 4px 0 #7a5030, var(--shadow-sm); }
.cr-grid { display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; }
.cr-pick { border:0; padding:5px 2px 3px; border-radius:12px; background:rgba(255,248,236,.94); cursor:grab; touch-action:none; box-shadow: 0 2px 0 rgba(0,0,0,.15);
  display:flex; flex-direction:column; align-items:center; gap:1px; font-family:var(--font-title); font-weight:600; font-size:.66rem; color:var(--ink); line-height:1.1; }
.cr-pick .ic { height:40px; width:100%; display:grid; place-items:center; pointer-events:none; }
.cr-pick .ic svg { max-height:40px; max-width:52px; width:auto; height:100%; display:block; }
.cr-pick:active { transform: scale(.95); }
.cr-actions { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-top:8px; }
.cr-count { font-family:var(--font-title); font-weight:700; font-size:.85rem; color:#fff; text-shadow:0 1px 0 rgba(0,0,0,.3); padding-left:6px; }
.cr-ready:disabled { opacity:.5; }
.cr-ghost { position:absolute; z-index:20; width:64px; pointer-events:none; transform:translate(-50%,-50%) scale(1.15); filter: drop-shadow(0 6px 6px rgba(0,0,0,.3)); }
.cr-ghost svg { width:100%; height:auto; display:block; }
`;

export default class Corona extends Level {
  build() {
    const cfg = this.ctx.content.corona || {};
    this.cfg = cfg;
    this.need = cfg.need ?? 10;   // decorazioni minime prima di "È pronta!"
    this.busy = true;
    this.placed = [];
    this.auto = 0;
    const names = cfg.items || {};

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="cr-wrap">
      <div class="cr-say"></div>
      <div class="cr-top">
        <div class="cr-lui">${luiSVG({ mood: "smile" })}</div>
        <div class="cr-crown">${this.ringSVG()}</div>
        <div class="cr-dottore">${esc(cfg.win || "Dottore!")}</div>
      </div>
      <div class="cr-box">
        <div class="cr-grid">${KINDS.map((k) => `<button class="cr-pick" data-k="${k}"><span class="ic">${itemSVG(k)}</span>${esc(names[k] || k)}</button>`).join("")}</div>
        <div class="cr-actions"><span class="cr-count"></span><button class="btn gold small cr-ready" disabled>${esc(cfg.readyButton || "È pronta! 🎓")}</button></div>
      </div>
    </div>`);
    this.stage.appendChild(wrap);
    this.sayBox = wrap.querySelector(".cr-say");
    this.top = wrap.querySelector(".cr-top");
    this.crown = wrap.querySelector(".cr-crown");
    this.dottore = wrap.querySelector(".cr-dottore");
    this.countEl = wrap.querySelector(".cr-count");
    this.readyBtn = wrap.querySelector(".cr-ready");
    wrap.querySelectorAll(".cr-pick").forEach((b) => this.bindPick(b, b.dataset.k));
    this.listen(this.readyBtn, "click", () => { if (!this.busy && this.placed.length >= this.need) this.finish(); });
    // tocca una decorazione sulla corona per toglierla
    this.listen(this.crown, "click", (e) => {
      const it = e.target.closest(".it");
      if (!it || this.busy) return;
      this.placed = this.placed.filter((p) => p !== it);
      it.classList.add("out");
      this.ctx.sfx.tap();
      this.timeout(() => it.remove(), 260);
      this.updateCount();
    });
    this.updateCount();
  }

  start() { this.busy = false; this.say(this.cfg.start); }

  say(t, giada = true) { this.sayBox.innerHTML = t ? `<span>${giada ? "<b>Giada:</b> " : ""}${esc(t)}</span>` : ""; }

  ringSVG() {
    return `<svg class="ring" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="52" r="36" fill="none" stroke="#8a5a36" stroke-width="5"/>
      <circle cx="50" cy="52" r="36" fill="none" stroke="#a8794d" stroke-width="2" stroke-dasharray="4 5"/>
      <path d="M40 88 C30 98 24 96 22 92 C26 90 32 88 40 86 Z M60 88 C70 98 76 96 78 92 C74 90 68 88 60 86 Z" fill="#9e2a3a"/>
      <circle cx="50" cy="88" r="5" fill="#7d1f2e"/>
    </svg>`;
  }

  updateCount() {
    const n = this.placed.length;
    this.countEl.textContent = (this.cfg.countLabel || "Decorazioni: {n}").replace("{n}", n);
    this.readyBtn.disabled = n < this.need;
    this.hud(n < this.need ? `🌿 ${n}/${this.need}` : "🎓 ✔");
  }

  bindPick(b, kind) {
    let st = null, ghost = null;
    b.addEventListener("pointerdown", (e) => {
      if (this.busy) return;
      e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch {}
      st = { x: e.clientX, y: e.clientY };
    });
    b.addEventListener("pointermove", (e) => {
      if (!st) return;
      if (!ghost && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 8) {
        ghost = el(`<div class="cr-ghost">${itemSVG(kind)}</div>`);
        this.stage.appendChild(ghost);
      }
      if (ghost) {
        const s = this.stage.getBoundingClientRect();
        ghost.style.left = `${e.clientX - s.left}px`; ghost.style.top = `${e.clientY - s.top}px`;
      }
    });
    const end = (e) => {
      if (!st) return;
      const drag = !!ghost;
      st = null; ghost?.remove(); ghost = null;
      if (e.type === "pointercancel") return;
      if (!drag) return this.place(kind, null);
      // dove è stata lasciata: angolo e distanza dal centro dell'anello
      const r = this.crown.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
      const dist = Math.hypot(x - 50, y - 52);
      if (dist < 14 || dist > 62) return;
      this.place(kind, { deg: (Math.atan2(x - 50, -(y - 52)) * 180) / Math.PI, r: Math.max(29, Math.min(43, dist)) });
    };
    b.addEventListener("pointerup", end);
    b.addEventListener("pointercancel", end);
  }

  /** mette una decorazione sull'anello; senza posizione va nel prossimo posto (dai lati verso la fronte) */
  place(kind, at) {
    if (this.busy) return;
    if (this.placed.length >= MAX_ITEMS) { this.say(this.cfg.full || "È già bellissima così!"); return; }
    if (!at) {
      const k = this.auto++, side = k % 2 ? 1 : -1, step = Math.floor(k / 2) % 9, lap = Math.floor(k / 18);
      at = { deg: side * (150 - step * 17 - lap * 8), r: lap % 2 ? 41 : 33 };
    }
    // il nastro in basso resta libero
    let deg = at.deg;
    if (Math.abs(deg) > 162) deg = Math.sign(deg || 1) * 162;
    const a = (deg * Math.PI) / 180, x = 50 + Math.sin(a) * at.r, y = 52 - Math.cos(a) * at.r;
    const tilt = deg + (deg < 0 ? 90 : -90) + (Math.random() * 14 - 7);
    const rot = `rotate(${tilt.toFixed(1)}deg)`, it = ITEMS[kind];
    const node = el(`<div class="it" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${it.w}%;z-index:${it.z};transform:translate(-50%,-50%) ${rot};--rot:${rot}">${itemSVG(kind)}</div>`);
    this.crown.appendChild(node);
    this.placed.push(node);
    this.ctx.sfx.pop();
    this.updateCount();
    const lines = this.cfg.lines?.[kind];
    if (lines && Math.random() < 0.45) this.say(pick(lines));
    if (this.placed.length === this.need) this.say(this.cfg.enough || "Ci siamo quasi… quando ti piace, premi «È pronta!»");
  }

  finish() {
    this.busy = true;
    this.readyBtn.disabled = true;
    this.crown.classList.add("done");
    this.ctx.sfx.chime();
    this.say(this.cfg.winLine);
    // la corona vola sulla testa di lui
    this.timeout(() => {
      this.top.classList.add("final");
      this.crown.classList.remove("done");
      const top = this.top.getBoundingClientRect(), c = this.crown.getBoundingClientRect();
      const luiH = top.height * 0.76;                         // altezza del disegno di lui
      const y = top.bottom - luiH + luiH * (23 / 210);        // sulla fronte, sopra gli occhiali (y≈23 su 210)
      const sx = (luiH * (74 / 210)) / (c.width * 0.72);       // l'anello largo quanto la testa
      const dy = y - (c.top + c.height * 0.52);
      // mentre scende fa mezzo giro su se stessa (il nastro passa in alto) e si inclina all'indietro in 3D:
      // il nastro finisce dietro la testa e le punte delle foglie si incontrano sulla fronte, senza mai vederla di taglio
      const tf = `translateY(${dy.toFixed(1)}px) perspective(900px) rotateX(58deg) rotateZ(180deg) scale(${sx.toFixed(3)})`;
      this.crown.style.transformOrigin = "50% 52%";
      this.crown.style.transition = "transform 1.25s cubic-bezier(.45,0,.25,1)";
      this.crown.style.transform = tf;
      // arrivata: la metà dietro passa dietro la testa (una copia sotto il disegno di lui),
      // quella vera resta davanti e mostra solo la metà sulla fronte
      // (solo a volo finito, quando la transizione termina davvero: mai a metà strada)
      let landed = false;
      const land = () => {
        if (landed || !this.crown.isConnected) return;
        landed = true;
        const back = this.crown.cloneNode(true);
        back.classList.add("back");
        back.style.transition = "none";
        this.crown.before(back);
        this.crown.classList.add("front");
      };
      this.listen(this.crown, "transitionend", (e) => { if (e.target === this.crown && e.propertyName === "transform") land(); });
      this.timeout(land, 3000); // riserva, se l'evento non arriva
    }, 900);
    this.timeout(() => { this.dottore.classList.add("on"); this.ctx.sfx.good(); }, 2350);
    // poi la foto della laurea (la schermata finale comune a tutti i livelli)
    this.timeout(() => this.onWin(), 4000);
  }
}
