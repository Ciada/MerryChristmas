// Livello 10 — Officina RC.
// Fase 1: monta la macchinina trascinando i pezzi al loro posto (telaio per primo, scocca per ultima;
//         toccare un pezzo lo monta da solo).
// Fase 2: guidala su una stradina che curva, con due pulsanti (sinistra/destra), fino al traguardo.
//         Sull'erba rallenta, niente "game over".
import { Level } from "./base.js";
import { el, esc, pick, shuffle } from "../js/ui.js";
import { tr } from "../js/i18n.js";

// ---------- pezzi (vista laterale, viewBox 300×170) ----------
const PARTS = {
  chassis: { bbox: [30, 88, 240, 28], svg: `
    <rect x="34" y="96" width="232" height="13" rx="5" fill="#3e434c"/>
    <rect x="34" y="96" width="232" height="4" rx="2" fill="#5d666e"/>
    <g fill="#23272e"><circle cx="70" cy="103" r="2.4"/><circle cx="120" cy="103" r="2.4"/><circle cx="180" cy="103" r="2.4"/><circle cx="235" cy="103" r="2.4"/></g>
    <rect x="258" y="92" width="12" height="20" rx="4" fill="#e6cc8a"/><rect x="30" y="92" width="10" height="20" rx="4" fill="#e6cc8a"/>` },
  wheelF: { bbox: [192, 90, 56, 56], svg: wheel(220, 118) },
  wheelR: { bbox: [57, 90, 56, 56], svg: wheel(85, 118) },
  motor: { bbox: [150, 62, 54, 36], svg: `
    <rect x="156" y="68" width="40" height="28" rx="8" fill="#b9c3cc"/>
    <rect x="156" y="68" width="40" height="9" rx="4" fill="#dfe6ec"/>
    <path d="M162 72 v20 M170 72 v20 M178 72 v20 M186 72 v20" stroke="#8d98a2" stroke-width="2"/>
    <rect x="194" y="74" width="9" height="16" rx="3" fill="#9e2a3a"/>
    <path d="M160 68 q-6 -8 -14 -4" stroke="#9e2a3a" stroke-width="2.5" fill="none"/>` },
  battery: { bbox: [74, 70, 72, 28], svg: `
    <rect x="78" y="74" width="64" height="22" rx="5" fill="#4f7d63"/>
    <rect x="78" y="74" width="64" height="7" rx="4" fill="#86a891"/>
    <text x="110" y="92" font-family="Fredoka, sans-serif" font-weight="700" font-size="12" fill="#fff" text-anchor="middle">+ 7.2V</text>` },
  body: { bbox: [40, 30, 228, 74], svg: `
    <path d="M44 98 C44 80 56 72 78 70 L106 46 C112 40 120 38 128 38 L190 38 C204 38 214 46 222 56 L240 70 C256 72 264 82 264 98 Z" fill="#9e2a3a"/>
    <path d="M114 50 C118 45 124 44 130 44 L160 44 L160 68 L96 68 Z" fill="#bfe3f5"/>
    <path d="M168 44 L188 44 C198 44 206 50 212 58 L218 68 L168 68 Z" fill="#bfe3f5"/>
    <path d="M44 98 C44 86 50 80 60 78 L250 78 C258 80 264 88 264 98 Z" fill="#7d1f2e"/>
    <circle cx="140" cy="86" r="9" fill="#fff"/><text x="140" y="90.5" font-family="Fredoka, sans-serif" font-weight="700" font-size="11" fill="#9e2a3a" text-anchor="middle">B</text>
    <path d="M232 62 L262 54 L266 60 L238 70 Z" fill="#3e434c"/>
    <rect x="252" y="84" width="10" height="6" rx="2" fill="#e6cc8a"/>
    <path d="M70 82 L120 82" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>` },
};
function wheel(cx, cy) {
  return `<g class="wh" style="transform-origin:${cx}px ${cy}px">
    <circle cx="${cx}" cy="${cy}" r="25" fill="#2b2b2b"/>
    <circle cx="${cx}" cy="${cy}" r="25" fill="none" stroke="#444" stroke-width="5" stroke-dasharray="4 5"/>
    <circle cx="${cx}" cy="${cy}" r="12" fill="#e6cc8a"/>
    <path d="M${cx - 10} ${cy} h20 M${cx} ${cy - 10} v20" stroke="#b38f4a" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="3.5" fill="#b38f4a"/></g>`;
}
// pezzi nel vassoio: [tipo, slot possibili]
const TRAY = [["chassis", ["chassis"]], ["wheel", ["wheelR", "wheelF"]], ["wheel", ["wheelF", "wheelR"]], ["motor", ["motor"]], ["battery", ["battery"]], ["body", ["body"]]];
const DRAW_ORDER = ["wheelR", "wheelF", "chassis", "battery", "motor", "body"];

// ---------- guida ----------
const TRACK_LEN = 3200;
const SPEED = 165;
const STEER = 190;

const CSS = `
.rc-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:10px; }
.rc-say { min-height:2.6em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.rc-say span { background:#fff; border-radius:16px; padding:6px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1.02rem; line-height:1.25; animation: rc-pop .3s cubic-bezier(.2,1.6,.4,1); }
.rc-say b { color:var(--red); }
@keyframes rc-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.rc-bench { position:relative; width:100%; max-width:420px; flex:1; min-height:0; border-radius:22px; display:grid; place-items:center;
  background: linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px) 0 0 / 22px 22px, linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px) 0 0 / 22px 22px, #2f6fa8;
  box-shadow: 0 5px 0 #1f4f7a, var(--shadow); overflow:hidden; }
.rc-bench::before { content:attr(data-label); position:absolute; left:14px; top:10px; color:rgba(255,255,255,.7);
  font-family:var(--font-title); font-weight:700; font-size:.72rem; letter-spacing:1.5px; }
.rc-bench svg.rc-car { width:96%; height:auto; max-height:100%; overflow:visible; }
.rc-slot { fill:none; stroke:rgba(255,255,255,.75); stroke-width:2; stroke-dasharray:6 5; }
.rc-slot.hint { stroke:#e6cc8a; stroke-width:3; animation: rc-blink .9s ease-in-out infinite; }
@keyframes rc-blink { 50% { opacity:.35; } }
.rc-part { opacity:0; }
.rc-part.on { opacity:1; animation: rc-snap .35s cubic-bezier(.2,1.8,.4,1); transform-box: fill-box; transform-origin: 50% 50%; }
@keyframes rc-snap { from { transform: scale(1.25); } to { transform: none; } }
.rc-car.vroom .wh { animation: rc-spin .4s linear infinite; }
@keyframes rc-spin { to { transform: rotate(360deg); } }
.rc-car.vroom { animation: rc-bounce .25s ease-in-out infinite; }
@keyframes rc-bounce { 50% { transform: translateY(-2px); } }
.rc-tray { width:100%; max-width:420px; display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; }
.rc-tile { border:0; border-radius:16px; background:#fff; padding:6px 4px 4px; cursor:grab; touch-action:none;
  box-shadow:0 4px 0 #e6cc8a, var(--shadow-sm); display:flex; flex-direction:column; align-items:center; gap:2px;
  font-family:var(--font-title); font-weight:600; font-size:.75rem; color:var(--ink); }
.rc-tile svg { width:100%; height:46px; }
.rc-tile.used { visibility:hidden; }
.rc-tile.lift { opacity:.35; }
.rc-ghost { position:absolute; z-index:20; pointer-events:none; width:110px; transform:translate(-50%,-50%) scale(1.1); filter: drop-shadow(0 6px 6px rgba(0,0,0,.3)); }
.rc-ghost svg { width:100%; height:auto; display:block; }
.rc-go { font-size:1.2rem; }
.rc-road { position:relative; flex:1; min-height:0; width:100%; max-width:420px; border-radius:20px; overflow:hidden; box-shadow: var(--shadow); touch-action:none; }
.rc-road canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
.rc-pad { width:100%; max-width:420px; display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.rc-pad button { height:66px; border:0; border-radius:20px; background:#fff; color:var(--red); font-size:2rem; font-weight:700; cursor:pointer;
  box-shadow:0 5px 0 #e6cc8a, var(--shadow-sm); touch-action:none; }
.rc-pad button.on { transform: translateY(4px); box-shadow:0 1px 0 #e6cc8a, var(--shadow-sm); background:#fff6d6; }
`;

export default class Officina extends Level {
  build() {
    const cfg = this.ctx.content.rc || {};
    this.cfg = cfg;
    this.placed = new Set();
    this.phase = "build";

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    this.wrap = el(`<div class="rc-wrap"><div class="rc-say"></div></div>`);
    this.stage.appendChild(this.wrap);
    this.sayBox = this.wrap.querySelector(".rc-say");
    this.buildBench();
    this.hudBuild();
  }

  start() { this.say(this.cfg.start); this.hintNext(); }

  say(t) { this.sayBox.innerHTML = t ? `<span><b>Giada:</b> ${esc(t)}</span>` : ""; }
  hudBuild() { this.hud(`🔧 Pezzi: ${this.placed.size}/6`); }

  // ================= FASE 1: officina =================
  buildBench() {
    const slots = DRAW_ORDER.map((k) => `<g class="rc-slotwrap" data-slot="${k}">${PARTS[k].svg.replace(/<text[\s\S]*?<\/text>/g, "")}</g>`).join("");
    const parts = DRAW_ORDER.map((k) => `<g class="rc-part" data-part="${k}">${PARTS[k].svg}</g>`).join("");
    this.bench = el(`<div class="rc-bench" data-label="${esc(tr("PROGETTO: MACCHININA"))}"><svg class="rc-car" viewBox="20 24 262 128" xmlns="http://www.w3.org/2000/svg">
      <g class="slots">${slots}</g>${parts}</svg></div>`);
    // le sagome tratteggiate: stesso disegno, solo contorno
    this.bench.querySelectorAll(".rc-slotwrap *").forEach((n) => {
      n.removeAttribute("fill"); n.removeAttribute("stroke"); n.removeAttribute("stroke-dasharray"); n.setAttribute("class", "rc-slot");
    });
    this.car = this.bench.querySelector(".rc-car");
    this.tray = el(`<div class="rc-tray"></div>`);
    for (const [type, slots] of shuffle(TRAY)) {
      const k = slots[0];
      const [x, y, w, h] = PARTS[k].bbox;
      const name = this.cfg.parts?.[type] || type;
      const t = el(`<button class="rc-tile" aria-label="${esc(name)}"><svg viewBox="${x} ${y} ${w} ${h}">${PARTS[k].svg}</svg>${esc(name)}</button>`);
      this.bindTile(t, type, slots);
      this.tray.appendChild(t);
    }
    this.wrap.append(this.bench, this.tray);
  }

  freeSlot(slots) { return slots.find((s) => !this.placed.has(s)); }

  allowed(type) {
    if (type === "chassis") return { ok: true };
    if (!this.placed.has("chassis")) return { ok: false, msg: this.cfg.chassisFirst };
    if (type === "body" && this.placed.size < 5) return { ok: false, msg: this.cfg.bodyLast };
    return { ok: true };
  }

  hintNext() {
    const next = !this.placed.has("chassis") ? ["chassis"] : this.placed.size < 5 ? ["wheelR", "wheelF", "motor", "battery"].filter((s) => !this.placed.has(s)) : ["body"];
    this.bench.querySelectorAll(".rc-slotwrap").forEach((g) => {
      const on = next.includes(g.dataset.slot) && !this.placed.has(g.dataset.slot);
      g.querySelectorAll(".rc-slot").forEach((n) => n.classList.toggle("hint", on));
      g.style.display = this.placed.has(g.dataset.slot) ? "none" : "";
    });
  }

  bindTile(t, type, slots) {
    let st = null, ghost = null;
    t.addEventListener("pointerdown", (e) => {
      if (this.phase !== "build") return;
      e.preventDefault();
      try { t.setPointerCapture(e.pointerId); } catch {}
      st = { x: e.clientX, y: e.clientY };
    });
    t.addEventListener("pointermove", (e) => {
      if (!st) return;
      if (!ghost && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 8) {
        ghost = el(`<div class="rc-ghost">${t.querySelector("svg").outerHTML}</div>`);
        this.stage.appendChild(ghost);
        t.classList.add("lift");
      }
      if (ghost) {
        const s = this.stage.getBoundingClientRect();
        ghost.style.left = `${e.clientX - s.left}px`;
        ghost.style.top = `${e.clientY - s.top}px`;
      }
    });
    const end = (e) => {
      if (!st) return;
      const drag = !!ghost;
      st = null;
      t.classList.remove("lift");
      ghost?.remove(); ghost = null;
      if (e.type === "pointercancel") return;
      if (!drag) return this.place(t, type, slots);
      // lasciato sopra il banco: va nel posto libero più vicino del suo tipo
      const b = this.bench.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return;
      const free = slots.filter((s) => !this.placed.has(s));
      const near = free.map((s) => ({ s, d: this.slotDist(s, e.clientX, e.clientY) })).sort((a, b2) => a.d - b2.d)[0];
      if (near) this.place(t, type, [near.s]);
    };
    t.addEventListener("pointerup", end);
    t.addEventListener("pointercancel", end);
  }

  slotDist(slot, x, y) {
    const r = this.bench.querySelector(`[data-slot="${slot}"]`).getBoundingClientRect();
    if (!r.width) return Infinity;
    return Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y);
  }

  place(t, type, slots) {
    if (this.phase !== "build" || t.classList.contains("used")) return;
    const a = this.allowed(type);
    if (!a.ok) {
      this.ctx.sfx.wrong();
      t.classList.remove("shake"); void t.offsetWidth; t.classList.add("shake");
      this.say(a.msg);
      return;
    }
    const slot = this.freeSlot(slots);
    if (!slot) return;
    t.classList.add("used");
    this.placed.add(slot);
    this.car.querySelector(`[data-part="${slot}"]`).classList.add("on");
    this.ctx.sfx.pop();
    this.say(pick(this.cfg.good || ["Clic!"]));
    this.hudBuild();
    this.hintNext();
    if (this.placed.size === 6) this.built();
  }

  built() {
    this.phase = "built";
    this.ctx.sfx.good();
    this.car.classList.add("vroom");
    this.say(this.cfg.done);
    this.hud("🔧 Pronta!");
    const go = el(`<button class="btn green rc-go">${esc(this.cfg.driveButton || "Guida! 🏁")}</button>`);
    go.addEventListener("click", () => { this.ctx.sfx.tap(); this.toDrive(); });
    this.tray.replaceWith(go);
    this.goBtn = go;
  }

  // ================= FASE 2: guida =================
  toDrive() {
    this.phase = "drive";
    this.bench.remove();
    this.goBtn.remove();
    this.say(this.cfg.drive);
    const road = el(`<div class="rc-road"><canvas></canvas></div>`);
    const pad = el(`<div class="rc-pad"><button data-d="-1" aria-label="Sinistra">◀</button><button data-d="1" aria-label="Destra">▶</button></div>`);
    this.wrap.append(road, pad);
    this.road = road;
    this.canvas = road.querySelector("canvas");
    this.steer = 0;
    this.keys = { "-1": false, "1": false };
    this.car = null;
    this.y = 0; // distanza percorsa
    this.x = 0; // scostamento dal centro (px)
    this.off = 0;
    this.finished = false;

    const set = (d, on, btn) => { this.keys[d] = on; btn?.classList.toggle("on", on); };
    pad.querySelectorAll("button").forEach((b) => {
      const d = b.dataset.d;
      this.listen(b, "pointerdown", (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} set(d, true, b); });
      ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => this.listen(b, ev, () => set(d, false, b)));
    });
    // tocco sulle metà della strada
    this.listen(road, "pointerdown", (e) => {
      const r = road.getBoundingClientRect();
      this._touch = e.clientX < r.left + r.width / 2 ? "-1" : "1";
      this.keys[this._touch] = true;
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => this.listen(road, ev, () => { if (this._touch) { this.keys[this._touch] = false; this._touch = null; } }));
    this.listen(window, "keydown", (e) => {
      if (e.key === "ArrowLeft") { this.keys["-1"] = true; e.preventDefault(); }
      if (e.key === "ArrowRight") { this.keys["1"] = true; e.preventDefault(); }
    });
    this.listen(window, "keyup", (e) => {
      if (e.key === "ArrowLeft") this.keys["-1"] = false;
      if (e.key === "ArrowRight") this.keys["1"] = false;
    });

    this.fitRoad();
    this._ro = new ResizeObserver(() => this.fitRoad());
    this._ro.observe(road);
    this.loop((dt) => { this.drive(dt); this.drawRoad(); });
  }

  destroy() { this._ro?.disconnect(); super.destroy(); }
  reset() { this._ro?.disconnect(); super.reset(); }

  fitRoad() {
    const r = this.road.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = r.width; this.H = r.height; this.dpr = dpr;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    this.roadW = Math.min(170, r.width * 0.5);
  }

  /** centro della strada (scostamento dal centro dello schermo) alla distanza d */
  center(d) {
    const A = (this.W || 360) * 0.2;
    const ramp = Math.min(1, d / 400); // all'inizio dritta
    return ramp * (A * Math.sin(d / 260) + A * 0.35 * Math.sin(d / 110 + 1.3));
  }

  drive(dt) {
    if (!this.W || this.finished) return;
    const dir = (this.keys["1"] ? 1 : 0) - (this.keys["-1"] ? 1 : 0);
    this.steer += (dir - this.steer) * Math.min(1, dt * 10);
    const c = this.center(this.y);
    const offroad = Math.abs(this.x - c) > this.roadW / 2 - 10;
    const speed = SPEED * (offroad ? 0.45 : 1);
    this.y += speed * dt;
    this.x += this.steer * STEER * dt;
    this.x = Math.max(-this.W / 2 + 14, Math.min(this.W / 2 - 14, this.x));
    if (offroad && !this.wasOff) {
      this.ctx.sfx.bump();
      this.say(pick(this.cfg.offroad || ["Erba!"]));
    }
    if (!offroad && this.wasOff) this.say(this.cfg.drive);
    this.wasOff = offroad;
    const pct = Math.min(100, Math.round((this.y / TRACK_LEN) * 100));
    if (pct !== this._pct) { this._pct = pct; this.hud(`🏁 ${pct}%`); }
    if (this.y >= TRACK_LEN) this.finish();
  }

  finish() {
    this.finished = true;
    this.ctx.sfx.good();
    this.say(this.cfg.win);
    this.hud("🏁 Traguardo!");
    this.timeout(() => this.onWin(), 1500);
  }

  drawRoad() {
    const cx = this.canvas.getContext("2d");
    const { W, H, dpr } = this;
    if (!W) return;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const carY = H * 0.78;
    // erba a strisce
    for (let sy = 0; sy < H; sy += 6) {
      const d = this.y + (carY - sy);
      cx.fillStyle = Math.floor(d / 40) % 2 ? "#6cc06a" : "#62b660";
      cx.fillRect(0, sy, W, 6);
    }
    // strada
    const rw = this.roadW;
    for (let sy = 0; sy < H; sy += 3) {
      const d = this.y + (carY - sy);
      const c = W / 2 + this.center(d);
      cx.fillStyle = "#6f6a66";
      cx.fillRect(c - rw / 2, sy, rw, 3.5);
      // cordoli
      cx.fillStyle = Math.floor(d / 18) % 2 ? "#9e2a3a" : "#fff";
      cx.fillRect(c - rw / 2 - 7, sy, 7, 3.5);
      cx.fillRect(c + rw / 2, sy, 7, 3.5);
      // linea centrale
      if (Math.floor(d / 26) % 2) { cx.fillStyle = "#fff6d6"; cx.fillRect(c - 2, sy, 4, 3.5); }
      // partenza e traguardo a scacchi
      for (const line of [0, TRACK_LEN]) {
        if (d > line - 8 && d < line + 8) {
          const sq = 10, row = Math.floor((d - line + 8) / 8);
          for (let x = c - rw / 2, k = 0; x < c + rw / 2; x += sq, k++) {
            cx.fillStyle = (k + row) % 2 ? "#222" : "#fff";
            cx.fillRect(x, sy, Math.min(sq, c + rw / 2 - x), 3.5);
          }
        }
      }
    }
    // alberi e fiori ai lati
    const step = 70;
    const first = Math.floor((this.y - H) / step), last = Math.floor((this.y + H) / step);
    for (let k = first; k <= last; k++) {
      const d = k * step;
      const sy = carY - (d - this.y);
      if (sy < -40 || sy > H + 40) continue;
      const c = W / 2 + this.center(d);
      const side = k % 2 ? 1 : -1;
      const h = ((k * 9301 + 49297) % 233280) / 233280;
      const x = c + side * (rw / 2 + 26 + h * 50);
      if (x < -20 || x > W + 20) continue;
      if (k % 3 === 0) {
        cx.fillStyle = "rgba(0,0,0,.15)"; circle(cx, x + 4, sy + 5, 15);
        cx.fillStyle = "#2f8a58"; circle(cx, x, sy, 15);
        cx.fillStyle = "#3aa36d"; circle(cx, x - 4, sy - 4, 8);
      } else {
        const col = ["#9e2a3a", "#e6cc8a", "#fff"][k % 3];
        cx.fillStyle = col;
        for (let f = 0; f < 4; f++) circle(cx, x + (f % 2) * 8 - 4, sy + Math.floor(f / 2) * 8 - 4, 3);
      }
    }
    // macchinina (vista dall'alto)
    const x = W / 2 + this.x;
    cx.save();
    cx.translate(x, carY);
    cx.rotate(this.steer * 0.32);
    cx.fillStyle = "rgba(0,0,0,.25)"; rrect(cx, -12, -18, 28, 42, 8); cx.fill();
    cx.fillStyle = "#2b2b2b";
    for (const [wx, wy] of [[-15, -12], [11, -12], [-15, 9], [11, 9]]) { rrect(cx, wx, wy, 5, 11, 2); cx.fill(); }
    cx.fillStyle = "#9e2a3a"; rrect(cx, -11, -21, 22, 42, 8); cx.fill();
    cx.fillStyle = "#bfe3f5"; rrect(cx, -8, -11, 16, 9, 3); cx.fill();
    cx.fillStyle = "#7d1f2e"; rrect(cx, -8, 3, 16, 10, 3); cx.fill();
    cx.fillStyle = "#e6cc8a"; circle(cx, -6, -19, 2.2); circle(cx, 6, -19, 2.2);
    cx.fillStyle = "#3e434c"; rrect(cx, -12, 18, 24, 4, 2); cx.fill();
    cx.restore();
  }
}

function circle(cx, x, y, r) { cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill(); }
function rrect(cx, x, y, w, h, r) {
  cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r);
  cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath();
}
