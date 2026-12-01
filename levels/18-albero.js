// Livello 18 — L'albero insieme. Salotto la sera, un grande albero ancora spoglio, noi due ai lati.
// Si addobba a turno: lui trascina (o tocca e poi tocca l'albero) una decorazione dalla cesta e la appende
// dove vuole; subito dopo Giada ne appende una lei. Quando l'albero è pieno manca solo il puntale:
// lo mette lui in cima, si spegne la luce della stanza e si accendono le lucine.
import { Level } from "./base.js";
import { el, esc, pick } from "../js/ui.js";
import { giadaSVG, luiSVG } from "../js/characters.js";

const INK = "#6b5249";
const S = `stroke="${INK}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"`;
const NEED = 12; // decorazioni sull'albero (metà lui, metà Giada) prima del puntale

// le decorazioni (viewBox 24×30, il gancio è in alto al centro)
const ball = (c, hi = "#fff") => `<path d="M12 0 V6" stroke="#b49a7a" stroke-width="1.2"/><rect x="9" y="5" width="6" height="4" rx="1" fill="#e0bd5e" ${S}/><circle cx="12" cy="18" r="9" fill="${c}" ${S}/><path d="M7 15 Q9 11 13 11" stroke="${hi}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`;
const KINDS = {
  red: ball("#d23a3a"),
  gold: ball("#e8b84a"),
  blue: ball("#6fa8dc"),
  cane: `<path d="M12 0 V4" stroke="#b49a7a" stroke-width="1.2"/><path d="M15 28 V12 C15 6 7 6 7 11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M15 28 V12 C15 6 7 6 7 11" fill="none" stroke="#d23a3a" stroke-width="5" stroke-linecap="round" stroke-dasharray="3 3"/><path d="M15 28 V12 C15 6 7 6 7 11" fill="none" stroke="${INK}" stroke-width=".8" opacity=".4"/>`,
  bow: `<path d="M12 0 V9" stroke="#b49a7a" stroke-width="1.2"/><path d="M12 14 L3 8 L3 20 Z M12 14 L21 8 L21 20 Z" fill="#d23a3a" ${S}/><path d="M11 16 L7 28 M13 16 L17 28" stroke="#d23a3a" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="14" r="3" fill="#b02a2a" ${S}/>`,
  bell: `<path d="M12 0 V5" stroke="#b49a7a" stroke-width="1.2"/><path d="M5 24 C5 14 7 7 12 7 C17 7 19 14 19 24 Z" fill="#e8b84a" ${S}/><rect x="3" y="23" width="18" height="3" rx="1.5" fill="#d9a441" ${S}/><circle cx="12" cy="27.5" r="2.2" fill="#b07a2a" ${S}/><path d="M9 12 Q10 9 12 9" stroke="#fff" stroke-width="1.5" fill="none" opacity=".7"/>`,
};
const ORDER = Object.keys(KINDS);
const TOPPER = `<path d="M24 2 L30 17 L46 17 L33 27 L38 43 L24 33 L10 43 L15 27 L2 17 L18 17 Z" fill="#f2c94c" ${S.replace("1.4", "1.8")}/><path d="M24 10 L27 18 L24 16 Z" fill="#fff" opacity=".6"/>`;
const art = (kind) => kind === "topper"
  ? `<svg viewBox="0 0 48 46" xmlns="http://www.w3.org/2000/svg" overflow="visible">${TOPPER}</svg>`
  : `<svg viewBox="0 0 24 30" xmlns="http://www.w3.org/2000/svg" overflow="visible">${KINDS[kind]}</svg>`;

// l'albero (viewBox della stanza 360×400): tre piani a triangolo centrati in x = 180
const CX = 180;
const TIERS = [[66, 170, 52], [118, 244, 80], [178, 318, 106]]; // [y punta, y base, mezza larghezza alla base]
const TOP = [180, 58]; // dove va il puntale
/** il punto (x, y) cade sulle fronde dell'albero (un po' dentro dal bordo) */
const onTree = (x, y) => TIERS.some(([a, b, hw]) => y >= a + 16 && y <= b - 18 && Math.abs(x - CX) <= ((y - a) / (b - a)) * hw - 8);
const tierPath = ([a, b, hw]) => `M${CX} ${a} L${CX + hw} ${b} Q${CX} ${b + 12} ${CX - hw} ${b} Z`;
// lucine: tre festoni, uno per piano
const LIGHTS = TIERS.flatMap(([a, b, hw], ti) => {
  const y0 = b - 26, n = 6 + ti * 2, out = [];
  const half = ((y0 - a) / (b - a)) * hw - 4;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = CX - half + 2 * half * t;
    out.push([x, y0 + Math.sin(t * Math.PI) * 10, i + ti, ti]);
  }
  return out;
});
const BULB = ["#f6d36b", "#e86a6a", "#7cc0e8", "#8fd08f"];

const ROOM = `<svg class="ab-bg" viewBox="0 0 360 400" xmlns="http://www.w3.org/2000/svg">
  <defs><pattern id="ab-wall" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#f4e6cf"/><path d="M12 0 V24" stroke="#ecd9bb" stroke-width="6"/></pattern></defs>
  <rect width="360" height="336" fill="url(#ab-wall)"/>
  <rect y="330" width="360" height="70" fill="#c99a6a"/><path d="M0 352 H360 M0 376 H360 M60 330 V352 M180 330 V352 M300 330 V352 M120 352 V376 M240 352 V376 M40 376 V400 M200 376 V400 M320 376 V400" stroke="#a87a4e" stroke-width="1.5"/>
  <rect y="326" width="360" height="8" fill="#e8d2b0" stroke="${INK}" stroke-width="1"/>
  <!-- finestra con la neve -->
  <rect x="276" y="44" width="70" height="92" fill="#41507a"/>
  <path d="M276 120 Q311 110 346 118 V136 H276 Z" fill="#fff"/>
  <g class="ab-snow">${Array.from({ length: 10 }, (_, i) => `<circle cx="${280 + ((i * 23) % 62)}" cy="${50 + ((i * 37) % 70)}" r="${1.2 + (i % 3) * 0.5}" fill="#fff" style="animation-delay:${(i % 5) * 0.6}s"/>`).join("")}</g>
  <rect x="272" y="40" width="78" height="100" fill="none" stroke="#fbf6ee" stroke-width="7"/><rect x="272" y="40" width="78" height="100" fill="none" stroke="${INK}" stroke-width="1.4"/>
  <path d="M311 40 V140 M272 90 H350" stroke="#fbf6ee" stroke-width="4"/>
  <!-- quadretto -->
  <rect x="22" y="58" width="50" height="40" rx="2" fill="#fbf6ee" stroke="${INK}" stroke-width="1.4"/><path d="M28 92 L40 74 L48 84 L54 78 L66 92 Z" fill="#a9c2a6"/><circle cx="58" cy="68" r="5" fill="#f2c94c"/>
  <!-- l'albero -->
  <rect x="${CX - 11}" y="318" width="22" height="22" fill="#8a5a3a" stroke="${INK}" stroke-width="1.4"/>
  <path d="M${CX - 34} 334 L${CX + 34} 334 L${CX + 28} 360 L${CX - 28} 360 Z" fill="#b02a2a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M${CX - 31} 346 H${CX + 31}" stroke="#e0bd5e" stroke-width="3"/>
  ${[...TIERS].reverse().map((t) => `<path d="${tierPath(t)}" fill="#3f6e4e" stroke="#2f5a3e" stroke-width="2" stroke-linejoin="round"/>`).join("")}
  ${TIERS.map(([a, b, hw]) => `<path d="M${CX - hw * 0.55} ${b - 6} Q${CX} ${b + 4} ${CX + hw * 0.55} ${b - 6}" stroke="#4f8a5f" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("")}
</svg>`;
// le lucine stanno in uno strato sopra il "buio" della stanza, così brillano davvero
const LIGHTS_SVG = `<svg class="ab-lights" viewBox="0 0 360 400" xmlns="http://www.w3.org/2000/svg">
  ${TIERS.map((_, ti) => { const pts = LIGHTS.filter((l) => l[3] === ti); return pts.length ? `<polyline points="${pts.map(([x, y]) => `${x.toFixed(1)},${(y - 3).toFixed(1)}`).join(" ")}" fill="none" stroke="#2f4a3c" stroke-width="1"/>` : ""; }).join("")}
  ${LIGHTS.map(([x, y, k]) => `<circle class="ab-bulb" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${BULB[k % 4]}" style="animation-delay:${(k % 4) * 0.3}s"/>`).join("")}
</svg>`;

const CSS = `
.ab-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px; }
.ab-say { min-height:2.4em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.ab-say span { background:#fff; border-radius:16px; padding:5px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; animation: ab-pop .3s cubic-bezier(.2,1.6,.4,1); }
@keyframes ab-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.ab-stage { flex:1; min-height:0; width:100%; display:flex; align-items:center; justify-content:center; }
.ab-room { position:relative; width:300px; height:333px; border-radius:20px; overflow:hidden; box-shadow:var(--shadow); background:#f4e6cf; touch-action:none; }
.ab-bg { position:absolute; inset:0; width:100%; height:100%; display:block; }
.ab-snow circle { animation: ab-fall 3.2s linear infinite; }
@keyframes ab-fall { from { transform: translateY(-10px); opacity:0 } 20% { opacity:1 } to { transform: translateY(26px); opacity:0 } }
.ab-lights { position:absolute; inset:0; width:100%; height:100%; z-index:5; pointer-events:none; opacity:0; transition: opacity .3s; }
.ab-room.lit .ab-lights { opacity:1; }
.ab-room.lit .ab-bulb { animation: ab-tw 1.2s ease-in-out infinite; filter: drop-shadow(0 0 3px #fff3b8); }
@keyframes ab-tw { 50% { opacity:.35; } }
.ab-night { position:absolute; inset:0; background:#141a3a; opacity:0; pointer-events:none; transition: opacity 1.4s ease; z-index:4; mix-blend-mode:multiply; }
.ab-room.lit .ab-night { opacity:.55; }
.ab-orn { position:absolute; width:7.6%; height:9.5%; transform:translate(-50%, -12%); pointer-events:none; z-index:2; }
.ab-orn svg { width:100%; height:100%; display:block; overflow:visible; }
.ab-orn.in svg { animation: ab-in .5s cubic-bezier(.2,1.6,.4,1); transform-origin: 50% 0; }
@keyframes ab-in { from { transform: scale(.2) rotate(-20deg); } to { transform:none; } }
.ab-orn.sway svg { animation: ab-sway 2.4s ease-in-out infinite; transform-origin: 50% 0; }
@keyframes ab-sway { 50% { transform: rotate(6deg); } }
.ab-top { position:absolute; width:15%; height:12.5%; transform:translate(-50%, -50%); z-index:5; pointer-events:none; }
.ab-top svg { width:100%; height:100%; display:block; overflow:visible; filter: drop-shadow(0 0 8px rgba(255,230,140,.9)); animation: ab-in .7s cubic-bezier(.2,1.6,.4,1); }
.ab-topslot { position:absolute; left:50%; top:14.5%; width:15%; height:12.5%; transform:translate(-50%, -50%); border:2px dashed rgba(242,201,76,.0); border-radius:50%; z-index:3; pointer-events:none; transition: border-color .3s; }
.ab-room.need-top .ab-topslot { border-color: rgba(242,201,76,.9); animation: ab-pulse 1.2s ease-in-out infinite; }
@keyframes ab-pulse { 50% { transform:translate(-50%, -50%) scale(1.15); } }
.ab-room.aim { box-shadow: var(--shadow), inset 0 0 0 3px rgba(158,42,58,.35); }
.ab-giada, .ab-lui { position:absolute; bottom:2%; width:21%; pointer-events:none; z-index:3; }
.ab-giada { left:0; } .ab-lui { right:0; }
.ab-giada svg, .ab-lui svg { width:100%; height:auto; display:block; }
.ab-tray { display:flex; flex-wrap:wrap; justify-content:center; gap:6px; width:100%; max-width:440px; min-height:64px;
  background:#fff8ee; border-radius:18px; padding:8px; box-shadow:var(--shadow-sm); }
.ab-item { -webkit-user-select:none; user-select:none; -webkit-user-drag:none; -webkit-touch-callout:none; width:48px; height:58px; border-radius:14px; border:2px solid rgba(158,42,58,.15); background:#fff; padding:6px 8px; touch-action:none; cursor:grab; display:flex; align-items:center; justify-content:center; }
.ab-item.topper { width:72px; padding:6px; border-color: var(--gold); animation: ab-hop 1.4s ease-in-out infinite; }
@keyframes ab-hop { 50% { transform: translateY(-4px); } }
.ab-item svg { max-width:100%; max-height:100%; overflow:visible; pointer-events:none; }
.ab-item.sel { border-color: var(--red); box-shadow: 0 0 0 3px rgba(158,42,58,.15); }
.ab-item.lifted { opacity:.3; }
.ab-ghost { position:fixed; z-index:50; width:44px; height:54px; pointer-events:none; transform:translate(-50%,-20%) scale(1.1); filter: drop-shadow(0 6px 8px rgba(0,0,0,.25)); }
.ab-ghost.topper { width:64px; height:60px; transform:translate(-50%,-50%) scale(1.1); }
.ab-ghost svg { width:100%; height:100%; overflow:visible; }
`;

export default class Albero extends Level {
  build() {
    this._ro?.disconnect();
    this._ghostCleanup?.();
    this._dragStops = [];
    const cfg = this.ctx.content.albero || {};
    this.cfg = cfg;
    this.orns = [];          // [{x, y, who}]
    this.sel = null;
    this.busy = false;       // tocca a Giada
    this.phase = "deco";     // deco → top → done

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="ab-wrap"><div class="ab-say"></div>
      <div class="ab-stage"><div class="ab-room">${ROOM}<div class="ab-topslot"></div><div class="ab-night"></div>${LIGHTS_SVG}
        <div class="ab-giada">${giadaSVG({ mood: "smile" })}</div><div class="ab-lui">${luiSVG({ mood: "smile" })}</div></div></div>
      <div class="ab-tray"></div></div>`);
    this.stage.appendChild(wrap);
    this.sayBox = wrap.querySelector(".ab-say");
    this.room = wrap.querySelector(".ab-room");
    this.tray = wrap.querySelector(".ab-tray");
    this.giada = wrap.querySelector(".ab-giada");
    this.lui = wrap.querySelector(".ab-lui");
    // la stanza mantiene le proporzioni 360×400 nello spazio disponibile
    const box = wrap.querySelector(".ab-stage");
    const fit = () => {
      const w = Math.min(box.clientWidth, (box.clientHeight * 360) / 400);
      if (w > 0) { this.room.style.width = `${w}px`; this.room.style.height = `${(w * 400) / 360}px`; }
    };
    if (window.ResizeObserver) { const ro = new ResizeObserver(fit); ro.observe(box); this._ro = ro; }
    this.timeout(fit, 0);

    // tocco sull'albero con una decorazione scelta: la appende lì
    this.listen(this.room, "click", (e) => {
      if (!this.sel || this.won) return;
      const p = this.toRoom(e.clientX, e.clientY);
      this.drop(this.sel, p);
    });
    this.fillTray();
    this.updateHud();
  }

  start() { this.say(this.cfg.start || "Facciamo l'albero insieme! Una decorazione tu, una io."); }

  updateHud() {
    if (this.phase !== "deco") return this.hud(`⭐ ${this.cfg.topLabel || "Il puntale!"}`);
    this.hud(`🎄 ${(this.cfg.countLabel || "Decorazioni {n}/{t}").replace("{n}", this.orns.length).replace("{t}", NEED)}`);
  }
  say(t, mood = "talk") {
    this.sayBox.innerHTML = t ? `<span>${esc(t)}</span>` : "";
    this.giada.innerHTML = giadaSVG({ mood });
  }

  fillTray() {
    this.tray.innerHTML = "";
    const kinds = this.phase === "top" ? ["topper"] : ORDER;
    for (const k of kinds) {
      const name = (this.cfg.names || {})[k] || k;
      const b = el(`<button class="ab-item ${k === "topper" ? "topper" : ""}" data-k="${k}" aria-label="${esc(name)}">${art(k)}</button>`);
      this.bindDrag(b, k);
      this.tray.appendChild(b);
    }
  }

  /** da coordinate dello schermo a coordinate della stanza (360×400) */
  toRoom(cx, cy) {
    const r = this.room.getBoundingClientRect();
    return [((cx - r.left) / r.width) * 360, ((cy - r.top) / r.height) * 400];
  }

  /** trascina (o tocca e poi tocca l'albero) una decorazione dalla cesta */
  bindDrag(b, kind) {
    let start = null, ghost = null;
    const move = (e) => {
      if (!start || e.pointerId !== start.id) return;
      if (!ghost && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) {
        ghost = el(`<div class="ab-ghost ${kind === "topper" ? "topper" : ""}">${art(kind)}</div>`);
        document.body.appendChild(ghost);
        b.classList.add("lifted");
        this.room.classList.add("aim");
        this.ctx.sfx.tap();
      }
      if (ghost) {
        e.preventDefault();
        ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`;
      }
    };
    // durante il trascinamento si ascolta tutta la finestra: il rilascio arriva sempre e niente resta appeso
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("blur", cancel);
      if (ghost) { ghost.remove(); ghost = null; }
      b.classList.remove("lifted");
      this.room.classList.remove("aim");
      start = null;
    };
    const up = (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dragged = !!ghost;
      stop();
      if (dragged) {
        const r = this.room.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) this.drop(kind, this.toRoom(e.clientX, e.clientY));
        return;
      }
      // tocco: seleziona (poi si tocca l'albero)
      this.tray.querySelectorAll(".ab-item.sel").forEach((q) => q.classList.remove("sel"));
      if (this.sel === kind) { this.sel = null; return; }
      this.sel = kind;
      b.classList.add("sel");
      this.ctx.sfx.tap();
      if (!this.orns.length) this.say(this.cfg.tapTree || "Ora tocca l'albero dove vuoi appenderla.");
    };
    const cancel = () => { if (start) stop(); };
    this.listen(b, "pointerdown", (e) => {
      if (this.won || (e.button !== undefined && e.button > 0)) return;
      e.preventDefault();
      if (start) stop();
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      window.addEventListener("pointermove", move, { passive: false });
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", cancel);
      window.addEventListener("blur", cancel);
    });
    this.listen(b, "dragstart", (e) => e.preventDefault());
    this._dragStops.push(cancel);
    this._ghostCleanup = () => { (this._dragStops || []).forEach((f) => f()); document.querySelectorAll(".ab-ghost").forEach((g) => g.remove()); };
  }

  drop(kind, [x, y]) {
    if (this.won) return;
    if (kind === "topper") {
      if (Math.hypot(x - TOP[0], y - TOP[1]) > 40) { this.ctx.sfx.wrong(); return this.say(this.cfg.topWhere || "Il puntale va in cima!"); }
      return this.finish();
    }
    if (this.phase !== "deco") return;
    if (this.busy) return this.say(pick(this.cfg.myTurn || ["Aspetta, tocca a me!"]));
    if (!onTree(x, y)) { this.ctx.sfx.wrong(); return this.say(pick(this.cfg.offTree || ["Sull'albero, non sul muro!"])); }
    if (this.orns.some((o) => Math.hypot(o.x - x, o.y - y) < 18)) { this.ctx.sfx.wrong(); return this.say(pick(this.cfg.tooClose || ["Lì c'è già qualcosa!"])); }
    this.hang(kind, x, y, "lui");
    this.sel = null;
    this.tray.querySelectorAll(".ab-item.sel").forEach((q) => q.classList.remove("sel"));
    this.ctx.sfx.good();
    this.lui.innerHTML = luiSVG({ mood: "happy" });
    this.timeout(() => { this.lui.innerHTML = luiSVG({ mood: "smile" }); }, 900);
    if (this.orns.length >= NEED) return this.askTopper();
    // tocca a Giada
    this.busy = true;
    this.say(pick(this.cfg.nice || ["Che bella lì!"]), "smile");
    this.timeout(() => this.giadaTurn(), 1100);
  }

  hang(kind, x, y, who) {
    const o = el(`<div class="ab-orn in">${art(kind)}</div>`);
    Object.assign(o.style, { left: `${(x / 360) * 100}%`, top: `${(y / 400) * 100}%` });
    this.room.insertBefore(o, this.room.querySelector(".ab-topslot"));
    this.timeout(() => { o.classList.remove("in"); o.classList.add("sway"); o.style.animationDelay = `${Math.random()}s`; }, 520);
    this.orns.push({ x, y, who });
    this.updateHud();
  }

  /** Giada appende la sua: un posto libero sull'albero, preferibilmente lontano dalle altre */
  giadaTurn() {
    if (this.won) return;
    let best = null, bd = -1;
    for (let k = 0; k < 300; k++) {
      const x = CX - 110 + Math.random() * 220, y = 80 + Math.random() * 236;
      if (!onTree(x, y)) continue;
      const d = this.orns.reduce((m, o) => Math.min(m, Math.hypot(o.x - x, o.y - y)), 1e9);
      if (d > bd) { bd = d; best = [x, y]; }
      if (bd > 40 && k > 60) break;
    }
    this.busy = false;
    if (!best || bd < 18) return this.askTopper();
    this.hang(pick(ORDER), best[0], best[1], "giada");
    this.ctx.sfx.pop();
    if (this.orns.length >= NEED) return this.askTopper();
    this.say(pick(this.cfg.giadaTurn || ["Io metto questa! Ora tu."]), "happy");
  }

  askTopper() {
    this.phase = "top";
    this.busy = false;
    this.sel = null;
    this.room.classList.add("need-top");
    this.fillTray();
    this.updateHud();
    this.ctx.sfx.chime();
    this.say(this.cfg.topper || "Manca solo il puntale… lo metti tu, in cima?", "smile");
  }

  finish() {
    this.phase = "done";
    this.room.classList.remove("need-top");
    const t = el(`<div class="ab-top">${art("topper")}</div>`);
    Object.assign(t.style, { left: `${(TOP[0] / 360) * 100}%`, top: `${(TOP[1] / 400) * 100}%` });
    this.room.appendChild(t);
    this.tray.style.visibility = "hidden";
    this.ctx.sfx.good();
    this.timeout(() => {
      this.room.classList.add("lit");
      this.ctx.sfx.chime();
      this.say(this.cfg.win || "Il nostro albero! ❤", "happy");
      this.lui.innerHTML = luiSVG({ mood: "happy" });
    }, 700);
    this.timeout(() => this.onWin(), 4200);
  }

  destroy() { this._ghostCleanup?.(); this._ro?.disconnect(); super.destroy(); }
}
