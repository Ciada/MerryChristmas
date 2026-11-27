// Livello 12 — Tramonto in Liguria. Borgo con le case colorate sul mare, il sole che scende.
// Lui trascina il mirino per inquadrare e scatta nel momento giusto: sole dentro l'inquadratura e luce dorata.
// Servono 3 foto perfette; dopo ognuna compare una vera foto (extraPhotos del livello) in una polaroid.
import { Level } from "./base.js";
import { el, esc, pick, polaroid, rand } from "../js/ui.js";
import { giadaSVG } from "../js/characters.js";

// pose di Giada: umore del viso, inclinazione; "blink" = occhi chiusi (foto da rifare)
const POSES = [
  { mood: "smile", rot: -6 }, { mood: "happy", rot: 5 }, { mood: "laugh", rot: 0 }, { mood: "smile", rot: 8 }, { mood: "happy", rot: -3 },
];

const CYCLE = 11;                 // secondi per un tramonto completo
const GOLD = [0.45, 0.74];        // finestra della luce dorata (avanzamento del sole 0..1)
const HORIZON = 0.6;              // altezza dell'orizzonte (frazione dell'altezza)

// colori del cielo: [avanzamento, alto, basso]
const SKY = [
  [0.0, [79, 155, 224], [191, 227, 245]],
  [0.35, [110, 150, 210], [255, 220, 170]],
  [0.55, [240, 138, 75], [255, 214, 107]],
  [0.75, [176, 90, 138], [255, 154, 107]],
  [0.9, [70, 60, 110], [190, 100, 120]],
  [1.0, [33, 36, 74], [90, 70, 120]],
];
const HOUSES = ["#f3b93a", "#e8532e", "#f07db1", "#f6efe2", "#e0a24b", "#d65b5b", "#8fbf8a", "#f5d27a", "#e98a6a", "#c96a3a", "#ffd9a0", "#e6735c"];

const CSS = `
.lg-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px; }
.lg-say { min-height:2.4em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.lg-say span { background:#fff; border-radius:16px; padding:5px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; animation: lg-pop .3s cubic-bezier(.2,1.6,.4,1); }
.lg-say b { color:var(--red); }
@keyframes lg-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.lg-scene { position:relative; flex:1; min-height:0; width:100%; max-width:440px; border-radius:20px; overflow:hidden; box-shadow:var(--shadow); touch-action:none; cursor:grab; }
.lg-scene canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
.lg-giada { position:absolute; left:42%; bottom:5%; height:31%; aspect-ratio:120/200; transform:translateX(-50%); pointer-events:none; }
.lg-giada .pose { width:100%; height:100%; transform-origin:50% 100%; transition: transform .35s cubic-bezier(.3,1.6,.5,1); }
.lg-giada .pose svg { width:100%; height:100%; display:block; filter: drop-shadow(0 4px 3px rgba(40,10,10,.3)); }
.lg-giada.hop .pose { animation: lg-hop .35s ease; }
@keyframes lg-hop { 50% { translate: 0 -6%; } }
.lg-frame { position:absolute; left:0; top:0; pointer-events:none; border-radius:6px; box-shadow: 0 0 0 9999px rgba(0,0,0,.18); }
.lg-frame i { position:absolute; width:22px; height:22px; border:4px solid #fff; }
.lg-frame i:nth-child(1) { left:-2px; top:-2px; border-right:0; border-bottom:0; border-radius:6px 0 0 0; }
.lg-frame i:nth-child(2) { right:-2px; top:-2px; border-left:0; border-bottom:0; border-radius:0 6px 0 0; }
.lg-frame i:nth-child(3) { left:-2px; bottom:-2px; border-right:0; border-top:0; border-radius:0 0 0 6px; }
.lg-frame i:nth-child(4) { right:-2px; bottom:-2px; border-left:0; border-top:0; border-radius:0 0 6px 0; }
.lg-frame b { position:absolute; left:50%; top:50%; width:14px; height:14px; margin:-7px 0 0 -7px; border-radius:50%; border:2px solid rgba(255,255,255,.8); }
.lg-frame.ok i { border-color:#e6cc8a; }
.lg-frame.ok { box-shadow: 0 0 0 9999px rgba(0,0,0,.1), 0 0 18px rgba(255,211,78,.9); }
.lg-flash { position:absolute; inset:0; background:#fff; opacity:0; pointer-events:none; }
.lg-flash.go { animation: lg-flash .45s ease-out; }
@keyframes lg-flash { 0% { opacity:.95; } 100% { opacity:0; } }
.lg-bottom { width:100%; max-width:440px; display:flex; align-items:center; gap:12px; }
.lg-shots { display:flex; gap:6px; }
.lg-shots span { width:30px; height:36px; border-radius:4px; background:#fff; box-shadow:var(--shadow-sm); display:grid; place-items:center; font-size:.9rem; opacity:.45; }
.lg-shots span.on { opacity:1; background:#fff6d6; }
.lg-zoom { display:flex; gap:6px; }
.lg-zoom button { width:44px; height:44px; border:0; border-radius:50%; background:#fff; color:var(--red); font-size:1.5rem; font-weight:700; line-height:1; cursor:pointer; box-shadow:0 3px 0 #e6cc8a, var(--shadow-sm); }
.lg-zoom button:active { transform: translateY(2px); }
.lg-light { flex:1; min-width:0; font-family:var(--font-title); font-weight:700; font-size:.92rem; color:var(--ink); text-align:center; }
.lg-light.gold { color:#b38f4a; }
.lg-shoot { width:76px; height:76px; border-radius:50%; border:6px solid #fff; background:var(--red); color:#fff; font-size:1.9rem; cursor:pointer;
  box-shadow: 0 0 0 3px var(--red), 0 5px 0 3px var(--red-deep), var(--shadow); flex:none; }
.lg-shoot:active { transform: translateY(3px); }
.lg-pol { position:absolute; inset:0; z-index:30; display:grid; place-items:center; padding:20px; background:rgba(70,14,26,.45); }
.lg-pol .box { width:min(100%, 300px); text-align:center; animation: lg-card .6s cubic-bezier(.2,1.3,.4,1) both; }
.lg-pol .box .polaroid { transform: rotate(-3deg); }
.lg-pol h3 { margin:0 0 10px; color:#fff; font-family:var(--font-title); font-size:1.4rem; text-shadow:0 2px 0 rgba(0,0,0,.2); }
@keyframes lg-card { from { opacity:0; transform: translateY(40px) rotate(6deg) scale(.8); } to { opacity:1; transform:none; } }
.lg-final { display:flex; justify-content:center; margin-bottom:10px; }
.lg-final .polaroid { width:100px; padding:5px 5px 8px; margin:0 -8px; }
.lg-final .polaroid .caption { display:none; }
.lg-final .polaroid:nth-child(1) { transform: rotate(-8deg); } .lg-final .polaroid:nth-child(2) { transform: translateY(-10px) rotate(2deg); z-index:1; } .lg-final .polaroid:nth-child(3) { transform: rotate(9deg); }
`;

export default class Liguria extends Level {
  build() {
    const cfg = this.ctx.content.liguria || {};
    this.cfg = cfg;
    this.need = cfg.need ?? 3;
    this.photos = this.ctx.level.extraPhotos || [];
    this.shots = 0;
    this.t = 0.12;            // avanzamento del tramonto (0..1), poi ricomincia
    this.running = false;
    this.frame = { cx: 0.53, cy: 0.53 };
    this.pose = POSES[0]; this.blink = false; this.poseT = 1.5;

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="lg-wrap">
      <div class="lg-say"></div>
      <div class="lg-scene"><canvas></canvas><div class="lg-giada"><div class="pose">${giadaSVG({ mood: "smile" })}</div></div><div class="lg-frame"><i></i><i></i><i></i><i></i><b></b></div><div class="lg-flash"></div></div>
      <div class="lg-bottom">
        ${this.need > 1 ? `<div class="lg-shots">${Array.from({ length: this.need }, () => `<span>📷</span>`).join("")}</div>` : ""}
        <div class="lg-zoom"><button data-z="-1" aria-label="Rimpicciolisci">−</button><button data-z="1" aria-label="Ingrandisci">+</button></div>
        <div class="lg-light"></div>
        <button class="lg-shoot" aria-label="${esc(cfg.shoot || "Scatta")}">📸</button>
      </div>
    </div>`);
    this.stage.appendChild(wrap);
    this.wrap = wrap;
    this.sayBox = wrap.querySelector(".lg-say");
    this.scene = wrap.querySelector(".lg-scene");
    this.giada = wrap.querySelector(".lg-giada");
    this.poseEl = wrap.querySelector(".lg-giada .pose");
    this.canvas = wrap.querySelector("canvas");
    this.frameEl = wrap.querySelector(".lg-frame");
    this.flash = wrap.querySelector(".lg-flash");
    this.lightEl = wrap.querySelector(".lg-light");
    this.shotEls = [...wrap.querySelectorAll(".lg-shots span")];

    // mirino: un dito lo sposta (o un tocco lo porta lì), due dita lo ingrandiscono / rimpiccioliscono
    const pts = new Map();
    let drag = null, pinch = null;
    const dist = () => { const [a2, b2] = [...pts.values()]; return Math.hypot(a2.x - b2.x, a2.y - b2.y); };
    this.listen(this.scene, "pointerdown", (e) => {
      try { this.scene.setPointerCapture(e.pointerId); } catch {}
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { pinch = { d: dist(), z: this.zoom }; drag = null; }
      else if (pts.size === 1) drag = { x: e.clientX, y: e.clientY, cx: this.frame.cx, cy: this.frame.cy, moved: false };
    });
    this.listen(this.scene, "pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) { this.setZoom(pinch.z * (dist() / Math.max(10, pinch.d))); return; }
      if (!drag) return;
      const dx = (e.clientX - drag.x) / this.W, dy = (e.clientY - drag.y) / this.H;
      if (Math.abs(dx) + Math.abs(dy) > 0.01) drag.moved = true;
      this.setFrame(drag.cx + dx, drag.cy + dy);
    });
    const up = (e) => {
      if (drag && !drag.moved && !pinch && e.type === "pointerup") {
        const r = this.scene.getBoundingClientRect();
        this.setFrame((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      }
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size === 0) drag = null;
    };
    this.listen(this.scene, "pointerup", up);
    this.listen(this.scene, "pointercancel", up);
    this.listen(this.scene, "wheel", (e) => { e.preventDefault(); this.setZoom(this.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); }, { passive: false });
    wrap.querySelectorAll(".lg-zoom button").forEach((bt) => this.listen(bt, "click", () => { this.ctx.sfx.tap(); this.setZoom(this.zoom * (bt.dataset.z > 0 ? 1.15 : 1 / 1.15)); }));
    this.listen(wrap.querySelector(".lg-shoot"), "click", () => this.shoot());
    this.listen(window, "keydown", (e) => {
      const k = { ArrowLeft: [-0.04, 0], ArrowRight: [0.04, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04] }[e.key];
      if (k) { this.setFrame(this.frame.cx + k[0], this.frame.cy + k[1]); e.preventDefault(); }
      if (e.code === "Space" || e.key === "Enter") { this.shoot(); e.preventDefault(); }
      if (e.key === "+" || e.key === "=") this.setZoom(this.zoom * 1.15);
      if (e.key === "-") this.setZoom(this.zoom / 1.15);
    });

    this.fit();
    this._ro = new ResizeObserver(() => this.fit());
    this._ro.observe(this.scene);
    this.loop((dt) => { if (this.running) { this.t += dt / CYCLE; this.posing(dt); } if (this.t > 1.08) this.t = 0.05; this.draw(); this.updateLight(); });
    this.hud(this.need > 1 ? `📸 Foto perfette: 0/${this.need}` : "📸 La foto perfetta");
  }

  destroy() { this._ro?.disconnect(); super.destroy(); }
  reset() { this._ro?.disconnect(); super.reset(); }

  start() { this.running = true; this.say(this.cfg.start); }

  say(t) { this.sayBox.innerHTML = t ? `<span><b>Giada:</b> ${esc(t)}</span>` : ""; }

  fit() {
    const r = this.scene.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = r.width; this.H = r.height; this.dpr = dpr;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    // inquadratura verticale (ritratto): ci stanno Giada e il sole
    this.fw0 = 0.56; this.fh0 = Math.min(0.46, (this.W * 0.56 * 1.3) / this.H);
    this.setZoom(this.zoom || 1);
  }

  /** grandezza del mirino (stesse proporzioni), tra metà e quasi tutta la scena */
  setZoom(z) {
    const maxZ = Math.min(0.96 / this.fw0, 0.96 / this.fh0);
    this.zoom = Math.max(0.55, Math.min(maxZ, z));
    this.fw = this.fw0 * this.zoom; this.fh = this.fh0 * this.zoom;
    this.setFrame(this.frame.cx, this.frame.cy);
  }

  setFrame(cx, cy) {
    const hw = this.fw / 2, hh = this.fh / 2;
    this.frame.cx = Math.max(hw, Math.min(1 - hw, cx));
    this.frame.cy = Math.max(hh, Math.min(1 - hh, cy));
    const f = this.frameEl.style;
    f.left = `${(this.frame.cx - hw) * this.W}px`; f.top = `${(this.frame.cy - hh) * this.H}px`;
    f.width = `${this.fw * this.W}px`; f.height = `${this.fh * this.H}px`;
  }

  sunPos() {
    // il sole scende in diagonale verso il mare, a destra del borgo
    const p = this.t;
    return { x: 0.58 + p * 0.12, y: 0.08 + p * (HORIZON + 0.06 - 0.08), r: 0.055 };
  }

  sunInFrame() {
    const s = this.sunPos();
    const hw = this.fw / 2, hh = this.fh / 2;
    return Math.abs(s.x - this.frame.cx) < hw - 0.02 && s.y > this.frame.cy - hh + 0.01 && s.y < this.frame.cy + hh;
  }

  /** Giada cambia posa ogni tanto; a volte chiude gli occhi per un attimo */
  posing(dt) {
    this.poseT -= dt;
    if (this.poseT > 0) return;
    if (!this.blink && Math.random() < 0.3) {
      this.blink = true; this.poseT = 0.6;
      this.setPose({ ...this.pose, mood: "sleep" });
      return;
    }
    this.blink = false;
    let next; do { next = pick(POSES); } while (next === this.pose && POSES.length > 1);
    this.pose = next; this.poseT = rand(1.6, 2.6);
    this.setPose(next, true);
    if (Math.random() < 0.35 && this.cfg.poses) this.say(pick(this.cfg.poses));
  }
  setPose(p, hop = false) {
    this.poseEl.innerHTML = giadaSVG({ mood: p.mood });
    this.poseEl.style.transform = `rotate(${p.rot}deg)`;
    if (hop) { this.giada.classList.remove("hop"); void this.giada.offsetWidth; this.giada.classList.add("hop"); }
  }
  giadaInFrame() {
    const g = this.giada.getBoundingClientRect(), s = this.scene.getBoundingClientRect();
    if (!g.width) return false;
    const hx = (g.left + g.width / 2 - s.left) / s.width, hy = (g.top + g.height * 0.26 - s.top) / s.height;
    const hw = this.fw / 2, hh = this.fh / 2;
    return Math.abs(hx - this.frame.cx) < hw - 0.04 && hy > this.frame.cy - hh + 0.03 && hy < this.frame.cy + hh - 0.03;
  }

  light() { return this.t < GOLD[0] ? "early" : this.t > GOLD[1] ? "late" : "gold"; }

  updateLight() {
    const l = this.light();
    const txt = l === "gold" ? "✨ luce dorata!" : l === "early" ? "☀️ troppa luce" : "🌙 poca luce";
    if (txt !== this._lt) { this._lt = txt; this.lightEl.textContent = txt; this.lightEl.classList.toggle("gold", l === "gold"); }
    this.frameEl.classList.toggle("ok", l === "gold" && this.sunInFrame() && this.giadaInFrame() && !this.blink);
  }

  shoot() {
    if (!this.running || this.won) return;
    this.ctx.sfx.shutter();
    this.flash.classList.remove("go"); void this.flash.offsetWidth; this.flash.classList.add("go");
    if (!this.giadaInFrame()) return this.say(this.cfg.noGiada || "Non mi vedi!");
    if (!this.sunInFrame()) return this.say(this.cfg.noSun || "Il sole non c'è!");
    const l = this.light();
    if (l === "early") return this.say(this.cfg.tooEarly || "Troppa luce!");
    if (l === "late") return this.say(this.cfg.tooLate || "Troppo buio!");
    if (this.blink) return this.say(this.cfg.blink || "Ho chiuso gli occhi!");
    // foto perfetta!
    this.running = false;
    const i = this.shots++;
    this.shotEls[i]?.classList.add("on");
    if (this.need > 1) this.hud(`📸 Foto perfette: ${this.shots}/${this.need}`);
    this.ctx.sfx.good();
    const ov = el(`<div class="lg-pol"><div class="box"><h3>${esc(pick(this.cfg.perfect || ["Perfetta!"]))}${this.need > 1 ? ` ${this.shots}/${this.need}` : ""}</h3><div class="slot"></div>
      <button class="btn gold">${esc(this.cfg.next || "Avanti")} →</button></div></div>`);
    ov.querySelector(".slot").replaceWith(polaroid({ photo: this.photos[i], caption: this.cfg.captions?.[i] || "" }));
    ov.querySelector("button").addEventListener("click", () => {
      this.ctx.sfx.tap();
      ov.remove();
      if (this.shots >= this.need) return this.finish();
      this.t = 0.12; // il giorno dopo, un altro tramonto
      this.blink = false; this.setPose(this.pose);
      this.running = true;
      this.say(this.cfg.start);
    });
    this.stage.appendChild(ov);
  }

  finish() {
    this.say(this.cfg.win);
    if (this.need <= 1) { this.ctx.sfx.chime(); this.timeout(() => this.onWin(), 600); return; }
    const ov = el(`<div class="lg-pol"><div class="box"><h3>${esc(this.cfg.win || "Tre foto perfette!")}</h3><div class="lg-final"></div></div></div>`);
    const fin = ov.querySelector(".lg-final");
    for (let k = 0; k < this.need; k++) fin.appendChild(polaroid({ photo: this.photos[k], caption: "" }, { small: true }));
    this.stage.appendChild(ov);
    this.ctx.sfx.chime();
    this.timeout(() => { ov.remove(); this.onWin(); }, 2200);
  }

  // ---------- disegno ----------
  draw() {
    const { W, H, dpr } = this;
    if (!W) return;
    const cx = this.canvas.getContext("2d");
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t = Math.min(1, this.t);
    const hz = H * HORIZON;
    const [top, bot] = skyAt(t);
    const g = cx.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, rgb(top)); g.addColorStop(1, rgb(bot));
    cx.fillStyle = g; cx.fillRect(0, 0, W, hz + 1);
    // stelle quando è buio
    if (t > 0.8) {
      cx.fillStyle = `rgba(255,255,255,${((t - 0.8) / 0.2) * 0.9})`;
      for (let i = 0; i < 30; i++) dot(cx, ((i * 97) % 100) / 100 * W, ((i * 53) % 100) / 100 * hz * 0.7, 1.1);
    }
    // sole
    const s = this.sunPos();
    const sx = s.x * W, sy = s.y * H, sr = s.r * W;
    const sunCol = mix([255, 240, 170], [255, 120, 60], Math.min(1, t * 1.4));
    cx.fillStyle = `rgba(${sunCol.join(",")},.25)`; dot(cx, sx, sy, sr * 2.2);
    cx.fillStyle = rgb(sunCol); dot(cx, sx, sy, sr);
    // mare
    const sea = cx.createLinearGradient(0, hz, 0, H);
    sea.addColorStop(0, rgb(mix(bot, [40, 90, 140], 0.55))); sea.addColorStop(1, rgb(mix(top, [20, 50, 90], 0.6)));
    cx.fillStyle = sea; cx.fillRect(0, hz, W, H - hz);
    // riflesso del sole
    if (sy < hz + sr) {
      for (let k = 0; k < 9; k++) {
        const yy = hz + 6 + k * 9, w = sr * (1.6 - k * 0.12) * (0.7 + 0.3 * Math.sin(performance.now() / 300 + k));
        cx.fillStyle = `rgba(${sunCol.join(",")},${0.55 - k * 0.05})`;
        cx.fillRect(sx - w / 2, yy, w, 3);
      }
    }
    // onde
    cx.strokeStyle = "rgba(255,255,255,.25)"; cx.lineWidth = 1.5;
    for (let k = 0; k < 6; k++) {
      const yy = hz + 20 + k * ((H - hz) / 6);
      cx.beginPath();
      for (let x = 0; x <= W; x += 10) cx.lineTo(x, yy + Math.sin(x / 18 + performance.now() / 600 + k) * 2);
      cx.stroke();
    }
    // promontorio e borgo a sinistra
    const night = Math.max(0, (t - 0.6) / 0.4);
    cx.fillStyle = rgb(mix([110, 140, 90], [40, 50, 50], night));
    cx.beginPath(); cx.moveTo(0, H * 0.18); cx.quadraticCurveTo(W * 0.3, H * 0.22, W * 0.48, hz - 4); cx.lineTo(W * 0.5, hz + 30); cx.lineTo(0, hz + 50); cx.closePath(); cx.fill();
    // case colorate a gradoni
    const rows = [[hz - 6, 6, 0.06], [hz - 40, 5, 0.04], [hz - 72, 4, 0.03], [hz - 102, 3, 0.02]];
    let hi = 0;
    for (const [base, n, ox] of rows) {
      for (let k = 0; k < n; k++) {
        const w = W * 0.075, h = W * (0.1 + ((hi * 7) % 5) * 0.012);
        const x = W * ox + k * w * 1.02 + (hi % 2) * 3;
        const y = base - h;
        const col = mix(hexRgb(HOUSES[hi % HOUSES.length]), [60, 50, 70], night * 0.6);
        cx.fillStyle = rgb(col); cx.fillRect(x, y, w, h);
        cx.fillStyle = rgb(mix([170, 80, 60], [70, 40, 40], night)); cx.fillRect(x - 1, y - 4, w + 2, 5);
        // finestre con persiane verdi; accese quando fa buio
        const lit = night > 0.15 && (hi * 3) % 4 !== 0;
        for (let fy = 0; fy < 2; fy++) for (let fx = 0; fx < 2; fx++) {
          const wx = x + w * (0.18 + fx * 0.42), wy = y + h * (0.2 + fy * 0.38);
          cx.fillStyle = lit ? "#ffd77a" : "#3f6e57";
          cx.fillRect(wx, wy, w * 0.22, h * 0.22);
        }
        hi++;
      }
    }
    // campanile
    const bx = W * 0.36, by = hz - 120;
    cx.fillStyle = rgb(mix([230, 200, 160], [80, 70, 80], night)); cx.fillRect(bx, by, W * 0.05, 120 - 6);
    cx.fillStyle = rgb(mix([170, 80, 60], [70, 40, 40], night)); cx.beginPath(); cx.moveTo(bx - 3, by); cx.lineTo(bx + W * 0.025, by - 22); cx.lineTo(bx + W * 0.05 + 3, by); cx.fill();
    cx.fillStyle = "#3d3733"; cx.fillRect(bx + W * 0.015, by + 12, W * 0.02, 12);
    // barchette
    for (const [bxp, byp, col] of [[0.22, 0.72, "#9e2a3a"], [0.52, 0.8, "#4f9be0"], [0.82, 0.74, "#f3b93a"]]) {
      const x = bxp * W, y = byp * H + Math.sin(performance.now() / 700 + bxp * 10) * 2;
      cx.fillStyle = col; cx.beginPath(); cx.moveTo(x - 20, y); cx.lineTo(x + 20, y); cx.lineTo(x + 14, y + 8); cx.lineTo(x - 14, y + 8); cx.closePath(); cx.fill();
      cx.fillStyle = "#fff"; cx.fillRect(x - 6, y - 7, 10, 7);
    }
    // terrazza con la balaustra in primo piano (qui sta Giada)
    const ty = H * 0.9;
    cx.fillStyle = rgb(mix([233, 214, 186], [110, 90, 100], night)); cx.fillRect(0, ty, W, H - ty);
    cx.fillStyle = rgb(mix([214, 190, 160], [90, 75, 85], night)); cx.fillRect(0, ty, W, 6);
    for (let x = 6; x < W; x += 18) { cx.fillStyle = rgb(mix([222, 200, 170], [95, 80, 90], night)); cx.fillRect(x, ty + 9, 8, H - ty - 9); }
  }
}

function skyAt(t) {
  for (let i = 0; i < SKY.length - 1; i++) {
    const [a, at, ab] = SKY[i], [b, bt, bb] = SKY[i + 1];
    if (t <= b) { const k = (t - a) / (b - a); return [mix(at, bt, k), mix(ab, bb, k)]; }
  }
  return [SKY[SKY.length - 1][1], SKY[SKY.length - 1][2]];
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, k))));
const rgb = (c) => `rgb(${c.join(",")})`;
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function dot(cx, x, y, r) { cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill(); }
