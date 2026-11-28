// Livello 7 — Il colpo da maestro. Biliardo visto dall'alto.
// Lui fa il coach: tocca/trascina sul tavolo per indicare la direzione (con la linea guida che mostra
// dove andrà la palla colpita), sceglie la forza con la barra e preme "Dai, Giada!": lei tira.
// Fisica semplice ma credibile (attrito, sponde, urti elastici). Servono 3 palle in buca, tiri infiniti.
import { Level } from "./base.js";
import { el, esc, pick } from "../js/ui.js";
import { giadaSVG } from "../js/characters.js";

// unità del tavolo (campo da gioco 100 × 175)
const TW = 100, TH = 175, R = 3.2, RAIL = 7;
// [x, y, raggio disegnato, raggio di cattura] — cattura generosa: il gioco deve essere facile
const POCKETS = [[0, 0, 6.4, 9.5], [TW, 0, 6.4, 9.5], [0, TH / 2, 5.8, 7.5], [TW, TH / 2, 5.8, 7.5], [0, TH, 6.4, 9.5], [TW, TH, 6.4, 9.5]];
const CUE_START = { x: 50, y: 135 };
const COLORS = ["#c9a45c", "#4f7d63", "#9e2a3a", "#2f4a3c", "#e3cba8", "#7d1f2e"];
const MAX_SPEED = 240;
// disposizioni "a partita aperta" (campo 100 × 175, bianca in basso a 50,135); lontane dalle buche ma non troppo
const OPEN_LAYOUTS = [
  [[22, 40], [72, 30], [44, 72], [80, 98], [28, 112], [64, 116]],
  [[16, 26], [56, 46], [84, 62], [24, 84], [62, 100], [38, 58]],
  [[78, 22], [30, 50], [66, 76], [18, 122], [84, 132], [48, 96]],
  [[50, 30], [20, 64], [82, 44], [36, 100], [74, 112], [58, 70]],
];

const CSS = `
.bl-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 10px; gap:8px; }
.bl-holder { flex:1; min-height:0; width:100%; display:grid; place-items:center; }
.bl-holder canvas { display:block; touch-action:none; cursor:crosshair; border-radius:18px; box-shadow: 0 6px 0 #5a3a24, var(--shadow); }
.bl-bottom { width:100%; max-width:420px; display:flex; gap:10px; align-items:flex-end; }
.bl-giada { width:62px; flex:none; aspect-ratio:120/200; }
.bl-giada svg { width:100%; height:100%; display:block; }
.bl-giada.cheer { animation: bl-cheer .5s ease-in-out 2; }
@keyframes bl-cheer { 50% { transform: translateY(-8px) rotate(-4deg); } }
.bl-ctrl { flex:1; min-width:0; display:flex; flex-direction:column; gap:7px; }
.bl-say { align-self:flex-start; background:#fff; border:3px solid var(--ink); border-radius:16px 16px 16px 4px; padding:5px 11px;
  font-family:var(--font-title); font-weight:600; font-size:.98rem; line-height:1.2; animation: bl-pop .3s cubic-bezier(.2,1.6,.4,1); }
@keyframes bl-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.bl-row { display:flex; gap:8px; align-items:center; }
.bl-power { flex:1; position:relative; height:40px; border-radius:999px; background:#fff; box-shadow: 0 3px 0 #e6cc8a, var(--shadow-sm); touch-action:none; cursor:pointer; overflow:hidden; }
.bl-power i { position:absolute; left:0; top:0; bottom:0; border-radius:999px; background:linear-gradient(90deg, #4f7d63, #d9bc76, #9e2a3a); }
.bl-power span { position:absolute; inset:0; display:grid; place-items:center; font-family:var(--font-title); font-weight:700; font-size:.85rem; color:var(--ink); text-shadow:0 1px 0 rgba(255,255,255,.8); pointer-events:none; }
.bl-shoot { flex:none; padding:.65em 1em; font-size:1rem; }
.bl-shoot:disabled { opacity:.5; }
`;

export default class Biliardo extends Level {
  build() {
    const cfg = this.ctx.content.biliardo || {};
    this.cfg = cfg;
    this.need = cfg.need ?? 3;
    this.potted = 0;
    this.power = 0.55;
    this.aim = { x: 0, y: -1 };
    this.state = "wait"; // wait | aim | strike | roll | done
    this.balls = [];
    this.cue = { x: CUE_START.x, y: CUE_START.y, vx: 0, vy: 0, cue: true, color: "#fffdf6", in: false };
    this.balls.push(this.cue);
    // partita già aperta: palle sparse sul tavolo (una disposizione a caso tra alcune, con un po' di variazione),
    // qualcuna vicino alle buche così ci sono subito tiri facili e tiri da colpo da maestro
    const layout = OPEN_LAYOUTS[Math.floor(Math.random() * OPEN_LAYOUTS.length)];
    layout.forEach(([x, y], k) => {
      let bx, by, tries = 0;
      do {
        bx = x + (Math.random() - 0.5) * 6; by = y + (Math.random() - 0.5) * 6; tries++;
      } while (tries < 20 && this.balls.some((o) => Math.hypot(o.x - bx, o.y - by) < 4 * R));
      this.balls.push({ x: bx, y: by, vx: 0, vy: 0, color: COLORS[k], in: false });
    });
    // mira iniziale: verso la palla più vicina
    const near = this.balls.filter((b) => !b.cue).sort((p, q) => Math.hypot(p.x - this.cue.x, p.y - this.cue.y) - Math.hypot(q.x - this.cue.x, q.y - this.cue.y))[0];
    this.aimAt(near.x, near.y);

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="bl-wrap">
      <div class="bl-holder"><canvas></canvas></div>
      <div class="bl-bottom">
        <div class="bl-giada">${giadaSVG({ mood: "smile" })}</div>
        <div class="bl-ctrl">
          <div class="bl-say"></div>
          <div class="bl-row">
            <div class="bl-power" role="slider" aria-label="Forza"><i></i><span>Forza</span></div>
            <button class="btn green bl-shoot">${esc(cfg.shootButton || "Dai, Giada!")}</button>
          </div>
        </div>
      </div>
    </div>`);
    this.stage.appendChild(wrap);
    this.holder = wrap.querySelector(".bl-holder");
    this.canvas = wrap.querySelector("canvas");
    this.g = wrap.querySelector(".bl-giada");
    this.sayEl = wrap.querySelector(".bl-say");
    this.powerEl = wrap.querySelector(".bl-power");
    this.shootBtn = wrap.querySelector(".bl-shoot");
    this.updatePower();
    this.say(cfg.aim || "Dove tiro?");

    this.fit();
    this._ro = new ResizeObserver(() => this.fit());
    this._ro.observe(this.holder);

    // mira: tocca o trascina sul tavolo
    let aiming = false;
    this.listen(this.canvas, "pointerdown", (e) => {
      if (this.state !== "aim") return;
      aiming = true;
      try { this.canvas.setPointerCapture(e.pointerId); } catch {}
      this.aimFromEvent(e);
    });
    this.listen(this.canvas, "pointermove", (e) => { if (aiming && this.state === "aim") this.aimFromEvent(e); });
    this.listen(this.canvas, "pointerup", () => { aiming = false; });
    this.listen(this.canvas, "pointercancel", () => { aiming = false; });
    // forza: trascina sulla barra
    let powering = false;
    const setP = (e) => {
      const r = this.powerEl.getBoundingClientRect();
      this.power = Math.max(0.12, Math.min(1, (e.clientX - r.left) / r.width));
      this.updatePower();
    };
    this.listen(this.powerEl, "pointerdown", (e) => { powering = true; try { this.powerEl.setPointerCapture(e.pointerId); } catch {} setP(e); });
    this.listen(this.powerEl, "pointermove", (e) => { if (powering) setP(e); });
    this.listen(this.powerEl, "pointerup", () => { powering = false; });
    this.listen(this.shootBtn, "click", () => this.shoot());
    this.listen(window, "keydown", (e) => {
      if (this.state !== "aim") return;
      const rot = (a) => { const c = Math.cos(a), s = Math.sin(a); this.aim = { x: this.aim.x * c - this.aim.y * s, y: this.aim.x * s + this.aim.y * c }; };
      if (e.key === "ArrowLeft") { rot(-0.03); e.preventDefault(); }
      if (e.key === "ArrowRight") { rot(0.03); e.preventDefault(); }
      if (e.key === "ArrowUp") { this.power = Math.min(1, this.power + 0.05); this.updatePower(); e.preventDefault(); }
      if (e.key === "ArrowDown") { this.power = Math.max(0.12, this.power - 0.05); this.updatePower(); e.preventDefault(); }
      if (e.code === "Space" || e.key === "Enter") { this.shoot(); e.preventDefault(); }
    });

    this.loop((dt) => { this.step(dt); this.draw(); });
    this.updateHud();
  }

  destroy() { this._ro?.disconnect(); super.destroy(); }
  reset() { this._ro?.disconnect(); super.reset(); }

  start() { this.state = "aim"; this.shootBtn.disabled = false; }

  updateHud() { this.hud(`🎱 In buca: ${this.potted}/${this.need}`); }
  updatePower() {
    this.powerEl.querySelector("i").style.width = `${Math.round(this.power * 100)}%`;
    this.powerEl.querySelector("span").textContent = `Forza ${Math.round(this.power * 100)}%`;
  }
  say(t) {
    this.sayEl.textContent = t;
    this.sayEl.style.animation = "none"; void this.sayEl.offsetWidth; this.sayEl.style.animation = "";
  }
  mood(m, cheer = false) {
    this.g.innerHTML = giadaSVG({ mood: m });
    this.g.classList.remove("cheer"); void this.g.offsetWidth;
    if (cheer) this.g.classList.add("cheer");
  }

  // ---------- dimensioni ----------
  fit() {
    const w = this.holder.clientWidth, h = this.holder.clientHeight;
    if (!w || !h) return;
    const fullW = TW + RAIL * 2, fullH = TH + RAIL * 2;
    const s = Math.min(w / fullW, h / fullH);
    this.s = s;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${Math.floor(fullW * s)}px`;
    this.canvas.style.height = `${Math.floor(fullH * s)}px`;
    this.canvas.width = Math.floor(fullW * s * dpr);
    this.canvas.height = Math.floor(fullH * s * dpr);
    this.dpr = dpr;
  }

  toTable(e) {
    const r = this.canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / this.s - RAIL, y: (e.clientY - r.top) / this.s - RAIL };
  }
  aimAt(x, y) {
    const dx = x - this.cue.x, dy = y - this.cue.y, d = Math.hypot(dx, dy);
    if (d > 0.5) this.aim = { x: dx / d, y: dy / d };
  }
  aimFromEvent(e) { const p = this.toTable(e); this.aimAt(p.x, p.y); }

  // ---------- tiro ----------
  shoot() {
    if (this.state !== "aim" || this.won) return;
    this.state = "strike";
    this.shootBtn.disabled = true;
    this.say(pick(this.cfg.shoot || ["Tiro!"]));
    this.mood("smile");
    this.strikeT = 0;
    this.shotPotted = 0;
    this.scratched = false;
  }

  step(dt) {
    if (this.state === "strike") {
      this.strikeT += dt;
      if (this.strikeT >= 0.55) {
        const v = MAX_SPEED * (0.15 + 0.85 * this.power);
        this.cue.vx = this.aim.x * v; this.cue.vy = this.aim.y * v;
        this.ctx.sfx.pop();
        this.state = "roll";
      }
      return;
    }
    if (this.state !== "roll") return;
    const sub = 6, h = dt / sub;
    for (let i = 0; i < sub; i++) this.physics(h);
    const moving = this.balls.some((b) => !b.in && Math.hypot(b.vx, b.vy) > 0);
    if (!moving) this.afterShot();
  }

  physics(h) {
    const live = this.balls.filter((b) => !b.in);
    for (const b of live) {
      b.x += b.vx * h; b.y += b.vy * h;
      // attrito: rallentamento proporzionale + costante
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > 0) {
        const ns = Math.max(0, sp * Math.exp(-0.9 * h) - 14 * h);
        if (ns < 1.2) { b.vx = 0; b.vy = 0; } else { b.vx *= ns / sp; b.vy *= ns / sp; }
      }
      // buche
      for (const [px, py, , cr] of POCKETS) {
        if (Math.hypot(b.x - px, b.y - py) < cr) { this.pocket(b, px, py); break; }
      }
      if (b.in) continue;
      // sponde (con rimbalzo)
      if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * 0.78; this.cushion(); }
      if (b.x > TW - R) { b.x = TW - R; b.vx = -Math.abs(b.vx) * 0.78; this.cushion(); }
      if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy) * 0.78; this.cushion(); }
      if (b.y > TH - R) { b.y = TH - R; b.vy = -Math.abs(b.vy) * 0.78; this.cushion(); }
    }
    // urti tra palle (stessa massa)
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j];
      if (a.in || b.in) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= 2 * R || d === 0) continue;
      const nx = dx / d, ny = dy / d, ov = (2 * R - d) / 2;
      a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel <= 0) continue;
      const imp = rel * 0.97;
      a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny;
      if (rel > 15) this.clack(rel);
    }
  }

  clack(rel) {
    const now = performance.now();
    if (now - (this._lastClack || 0) < 60) return;
    this._lastClack = now;
    this.ctx.sfx.tap();
  }
  cushion() {
    const now = performance.now();
    if (now - (this._lastCush || 0) < 120) return;
    this._lastCush = now;
    this.ctx.sfx.bump?.();
  }

  pocket(b, px, py) {
    b.in = true; b.vx = 0; b.vy = 0; b.px = px; b.py = py; b.fall = 0;
    if (b.cue) { this.scratched = true; this.ctx.sfx.wrong(); return; }
    this.potted++;
    this.shotPotted++;
    this.ctx.sfx.good();
    this.updateHud();
  }

  afterShot() {
    if (this.potted >= this.need) {
      this.state = "done";
      this.mood("laugh", true);
      this.say(this.cfg.win || "Tre in buca!");
      this.timeout(() => this.onWin(), 1300);
      return;
    }
    if (this.scratched) {
      // la bianca torna al suo posto (spostata se c'è già una palla)
      this.cue.in = false; this.cue.vx = 0; this.cue.vy = 0;
      this.cue.x = CUE_START.x; this.cue.y = CUE_START.y;
      while (this.balls.some((o) => o !== this.cue && !o.in && Math.hypot(o.x - this.cue.x, o.y - this.cue.y) < 2 * R + 0.5)) this.cue.x += 3;
      this.say(this.cfg.scratch || "Oops!");
      this.mood("ouch");
    } else if (this.shotPotted > 0) {
      this.say(pick(this.cfg.potted || ["Sì!"]));
      this.mood("happy", true);
    } else {
      this.say(pick(this.cfg.miss || ["Quasi!"]));
      this.mood("smile");
    }
    // mira di partenza: verso la palla più vicina
    const t = this.balls.filter((b) => !b.cue && !b.in).sort((a, b) => Math.hypot(a.x - this.cue.x, a.y - this.cue.y) - Math.hypot(b.x - this.cue.x, b.y - this.cue.y))[0];
    if (t) this.aimAt(t.x, t.y);
    this.state = "aim";
    this.shootBtn.disabled = false;
  }

  // ---------- previsione per la linea guida ----------
  predict() {
    const c = this.cue, d = this.aim;
    let best = null;
    for (const b of this.balls) {
      if (b.cue || b.in) continue;
      const fx = c.x - b.x, fy = c.y - b.y;
      const B = 2 * (fx * d.x + fy * d.y), C = fx * fx + fy * fy - 4 * R * R;
      const disc = B * B - 4 * C;
      if (disc < 0) continue;
      const t = (-B - Math.sqrt(disc)) / 2;
      if (t > 0 && (!best || t < best.t)) best = { t, b };
    }
    // distanza fino alla sponda
    const tx = d.x > 0 ? (TW - R - c.x) / d.x : d.x < 0 ? (R - c.x) / d.x : Infinity;
    const ty = d.y > 0 ? (TH - R - c.y) / d.y : d.y < 0 ? (R - c.y) / d.y : Infinity;
    const tw = Math.min(tx, ty);
    if (best && best.t < tw) {
      const gx = c.x + d.x * best.t, gy = c.y + d.y * best.t;
      const nx = best.b.x - gx, ny = best.b.y - gy, n = Math.hypot(nx, ny);
      return { end: { x: gx, y: gy }, ghost: true, target: best.b, dir: { x: nx / n, y: ny / n } };
    }
    return { end: { x: c.x + d.x * tw, y: c.y + d.y * tw }, ghost: false };
  }

  // ---------- disegno ----------
  draw() {
    const cx = this.canvas.getContext("2d");
    const s = this.s * this.dpr;
    if (!s) return;
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    cx.setTransform(s, 0, 0, s, RAIL * s, RAIL * s);

    // sponde in legno
    const W = TW + RAIL * 2, H = TH + RAIL * 2;
    const wood = cx.createLinearGradient(-RAIL, 0, TW + RAIL, 0);
    wood.addColorStop(0, "#8a5a36"); wood.addColorStop(0.5, "#a8794d"); wood.addColorStop(1, "#8a5a36");
    cx.fillStyle = wood;
    roundRect(cx, -RAIL, -RAIL, W, H, 6); cx.fill();
    // panno
    const felt = cx.createRadialGradient(TW / 2, TH / 2, 10, TW / 2, TH / 2, TH * 0.7);
    felt.addColorStop(0, "#3aa36d"); felt.addColorStop(1, "#257a4e");
    cx.fillStyle = felt;
    cx.fillRect(-1.2, -1.2, TW + 2.4, TH + 2.4);
    cx.strokeStyle = "rgba(0,0,0,.18)"; cx.lineWidth = 1.2; cx.strokeRect(-0.6, -0.6, TW + 1.2, TH + 1.2);
    // linea e punto di partenza
    cx.strokeStyle = "rgba(255,255,255,.12)"; cx.lineWidth = 0.5;
    cx.beginPath(); cx.moveTo(0, CUE_START.y); cx.lineTo(TW, CUE_START.y); cx.stroke();
    // diamanti
    cx.fillStyle = "#f6efe2";
    for (let i = 1; i < 4; i++) { dot(cx, (TW * i) / 4, -RAIL / 2, 0.8); dot(cx, (TW * i) / 4, TH + RAIL / 2, 0.8); }
    for (let i = 1; i < 8; i++) if (i !== 4) { dot(cx, -RAIL / 2, (TH * i) / 8, 0.8); dot(cx, TW + RAIL / 2, (TH * i) / 8, 0.8); }
    // buche
    for (const [px, py, pr] of POCKETS) {
      cx.fillStyle = "#1b1410"; dot(cx, px, py, pr);
      cx.strokeStyle = "#5a3a24"; cx.lineWidth = 0.8; cx.beginPath(); cx.arc(px, py, pr, 0, Math.PI * 2); cx.stroke();
    }

    // linea guida
    if (this.state === "aim" || this.state === "strike") {
      const p = this.predict(), c = this.cue;
      cx.save();
      cx.setLineDash([2, 2]); cx.lineWidth = 0.7; cx.strokeStyle = "rgba(255,255,255,.85)";
      cx.beginPath(); cx.moveTo(c.x, c.y); cx.lineTo(p.end.x, p.end.y); cx.stroke();
      if (p.ghost) {
        cx.setLineDash([]); cx.strokeStyle = "rgba(255,255,255,.75)";
        cx.beginPath(); cx.arc(p.end.x, p.end.y, R, 0, Math.PI * 2); cx.stroke();
        cx.strokeStyle = "#e6cc8a"; cx.lineWidth = 0.9; cx.setLineDash([2, 1.6]);
        const L = 14 + 26 * this.power;
        cx.beginPath(); cx.moveTo(p.target.x, p.target.y); cx.lineTo(p.target.x + p.dir.x * L, p.target.y + p.dir.y * L); cx.stroke();
      }
      cx.restore();
    }

    // palle
    for (const b of this.balls) {
      if (b.in) {
        if (b.fall == null || b.fall > 1) continue;
        b.fall += 0.06;
        const k = 1 - b.fall;
        ball(cx, b.px + (b.x - b.px) * k, b.py + (b.y - b.py) * k, R * Math.max(0.2, k), b.color, b.cue);
        continue;
      }
      ball(cx, b.x, b.y, R, b.color, b.cue);
    }

    // stecca (dietro la bianca, durante la mira e il colpo)
    if ((this.state === "aim" || this.state === "strike") && !this.cue.in) {
      const d = this.aim;
      let back = 3 + this.power * 9;
      if (this.state === "strike") {
        const t = this.strikeT;
        back = t < 0.4 ? back + (t / 0.4) * 6 : back + 6 - ((t - 0.4) / 0.15) * (back + 6);
      }
      const sx = this.cue.x - d.x * (R + back), sy = this.cue.y - d.y * (R + back);
      const ex = sx - d.x * 70, ey = sy - d.y * 70;
      cx.save();
      cx.lineCap = "round";
      cx.strokeStyle = "rgba(0,0,0,.25)"; cx.lineWidth = 2.6;
      cx.beginPath(); cx.moveTo(sx + 1, sy + 1.5); cx.lineTo(ex + 1, ey + 1.5); cx.stroke();
      const grad = cx.createLinearGradient(sx, sy, ex, ey);
      grad.addColorStop(0, "#f6efe2"); grad.addColorStop(0.03, "#f6efe2"); grad.addColorStop(0.04, "#4f7d63");
      grad.addColorStop(0.06, "#e8c99a"); grad.addColorStop(0.7, "#c79a6b"); grad.addColorStop(0.72, "#3d2a1e"); grad.addColorStop(1, "#3d2a1e");
      cx.strokeStyle = grad; cx.lineWidth = 2;
      cx.beginPath(); cx.moveTo(sx, sy); cx.lineTo(ex, ey); cx.stroke();
      cx.restore();
    }
  }
}

function dot(cx, x, y, r) { cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill(); }
function roundRect(cx, x, y, w, h, r) {
  cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r);
  cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath();
}
function ball(cx, x, y, r, color, isCue) {
  cx.fillStyle = "rgba(0,0,0,.28)"; dot(cx, x + r * 0.25, y + r * 0.35, r);
  cx.fillStyle = color; dot(cx, x, y, r);
  if (!isCue) { cx.fillStyle = "#fff"; dot(cx, x, y, r * 0.42); }
  cx.fillStyle = "rgba(255,255,255,.75)"; dot(cx, x - r * 0.35, y - r * 0.38, r * 0.25);
}
