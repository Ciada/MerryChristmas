// Livello 10 — Strada per il Nivolet. Guida in pseudo-3D stile "retro racing" su una strada alpina a tornanti.
// Si sterza con i pulsanti, toccando i lati dello schermo, con le frecce o (opzionale) inclinando il telefono.
// Fuori strada -> si riparte dall'ultima curva. Marmotte da non investire, cartelli dei chilometri.
// All'arrivo l'auto si ferma, la musica si calma e compare la foto del panorama con una dissolvenza lenta.
import { Level } from "./base.js";
import { el, esc, pick, photoEl } from "../js/ui.js";
import { tr } from "../js/i18n.js";

const SEG = 200, ROAD_W = 2000, CAM_H = 1000, DRAW = 140, RUMBLE = 3;
const CAM_DEPTH = 1 / Math.tan((100 / 2) * Math.PI / 180);
const PLAYER_Z = CAM_H * CAM_DEPTH;
const HP_SPEED = 6800 * 0.42; // nei tornanti si va piano
const MAX_SPEED = 6800, ACCEL = MAX_SPEED / 3.5, OFF_LIMIT = MAX_SPEED / 3, CENTRIFUGAL = 0.17; // nei tornanti: 0.17 × curva 9 × velocità 0.42 ≈ 0.64 < 1, si tiene sempre
const COLORS = {
  // strada di montagna grigia, bordi chiari, prati d'alta quota
  light: { road: "#8d8882", grass: "#7ba654", rumble: "#dcd7ce", lane: "#ece7dd" },
  dark: { road: "#87827c", grass: "#729d4d", rumble: "#b3aea5", lane: null },
};

const CSS = `
.nv-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px; }
.nv-say { min-height:2.4em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.nv-say span { background:#fff; border-radius:16px; padding:5px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; animation: nv-pop .3s cubic-bezier(.2,1.6,.4,1); }
@keyframes nv-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.nv-view { position:relative; flex:1; min-height:0; width:100%; max-width:440px; border-radius:20px; overflow:hidden; box-shadow:var(--shadow); touch-action:none; }
.nv-view canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
.nv-fade { position:absolute; inset:0; background:#000; opacity:0; pointer-events:none; transition: opacity .35s; }
.nv-fade.on { opacity:1; }
.nv-pad { width:100%; max-width:440px; display:grid; grid-template-columns:1fr auto 1fr; gap:10px; align-items:center; }
.nv-pad button.dir { height:64px; border:0; border-radius:20px; background:#fff; color:var(--red); font-size:2rem; font-weight:700; cursor:pointer;
  box-shadow:0 5px 0 #e6cc8a, var(--shadow-sm); touch-action:none; }
.nv-pad button.dir.on { transform: translateY(4px); box-shadow:0 1px 0 #e6cc8a, var(--shadow-sm); background:#fff6d6; }
.nv-pad .tilt { border:0; border-radius:14px; background:#fff; padding:8px 10px; font-family:var(--font-title); font-weight:700; font-size:.72rem;
  color:var(--ink-soft); box-shadow:var(--shadow-sm); cursor:pointer; }
.nv-pad .tilt.on { background:#4f7d63; color:#fff; }
.nv-end { position:absolute; inset:0; z-index:40; background:#000; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; padding:20px;
  opacity:0; transition: opacity 3.2s ease; }
.nv-end.on { opacity:1; }
.nv-end .photo { width:min(78%, 360px); max-height:64%; aspect-ratio:3/4; border-radius:16px; overflow:hidden; box-shadow:0 20px 50px rgba(0,0,0,.6); }
.nv-end .photo img { width:100%; height:100%; object-fit:cover; display:block; }
.nv-end h2 { margin:0; color:#fff; font-family:var(--font-title); font-size:1.5rem; text-align:center; opacity:0; transition: opacity 1.5s ease 2.5s; }
.nv-end p { margin:0; color:rgba(255,255,255,.85); font-size:1.05rem; text-align:center; opacity:0; transition: opacity 1.5s ease 3.4s; }
.nv-end.on h2, .nv-end.on p { opacity:1; }
.nv-end .btn { opacity:0; transition: opacity 1s ease 4.5s; }
.nv-end.on .btn { opacity:1; }
`;

export default class Nivolet extends Level {
  build() {
    const cfg = this.ctx.content.nivolet || {};
    this.cfg = cfg;
    this.buildTrack();
    this.position = 0; this.playerX = 0; this.speed = 0;
    this.keys = { left: false, right: false };
    this.tiltOn = false; this.tilt = 0;
    this.state = "wait"; // wait | drive | crash | arrive
    this.skyOffset = 0;

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="nv-wrap">
      <div class="nv-say"></div>
      <div class="nv-view"><canvas></canvas><div class="nv-fade"></div></div>
      <div class="nv-pad">
        <button class="dir" data-d="left" aria-label="Sinistra">◀</button>
        <button class="tilt" aria-pressed="false">📱 ${esc(cfg.tilt || "Inclina")}</button>
        <button class="dir" data-d="right" aria-label="Destra">▶</button>
      </div>
    </div>`);
    this.stage.appendChild(wrap);
    this.sayBox = wrap.querySelector(".nv-say");
    this.view = wrap.querySelector(".nv-view");
    this.canvas = wrap.querySelector("canvas");
    this.fadeEl = wrap.querySelector(".nv-fade");

    wrap.querySelectorAll("button.dir").forEach((b) => {
      const d = b.dataset.d;
      this.listen(b, "pointerdown", (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} this.keys[d] = true; b.classList.add("on"); });
      ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => this.listen(b, ev, () => { this.keys[d] = false; b.classList.remove("on"); }));
    });
    this.listen(this.view, "pointerdown", (e) => {
      const r = this.view.getBoundingClientRect();
      this._touch = e.clientX < r.left + r.width / 2 ? "left" : "right";
      this.keys[this._touch] = true;
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => this.listen(this.view, ev, () => { if (this._touch) { this.keys[this._touch] = false; this._touch = null; } }));
    this.listen(window, "keydown", (e) => {
      if (e.key === "ArrowLeft") { this.keys.left = true; e.preventDefault(); }
      if (e.key === "ArrowRight") { this.keys.right = true; e.preventDefault(); }
    });
    this.listen(window, "keyup", (e) => {
      if (e.key === "ArrowLeft") this.keys.left = false;
      if (e.key === "ArrowRight") this.keys.right = false;
    });
    // inclinazione (facoltativa): su iPhone serve il permesso, chiesto al tocco
    const tb = wrap.querySelector(".tilt");
    if (!("DeviceOrientationEvent" in window)) tb.style.visibility = "hidden";
    this.listen(tb, "click", async () => {
      if (this.tiltOn) { this.tiltOn = false; tb.classList.remove("on"); return; }
      try {
        if (typeof DeviceOrientationEvent.requestPermission === "function") {
          if ((await DeviceOrientationEvent.requestPermission()) !== "granted") return;
        }
        this.tiltOn = true; tb.classList.add("on");
      } catch { /* niente inclinazione: pazienza */ }
    });
    this.listen(window, "deviceorientation", (e) => {
      if (!this.tiltOn || e.gamma == null) return;
      const landscape = Math.abs(window.orientation || 0) === 90;
      this.tilt = Math.max(-1, Math.min(1, (landscape ? e.beta : e.gamma) / 22));
    });

    this.fit();
    this._ro = new ResizeObserver(() => this.fit());
    this._ro.observe(this.view);
    this.loop((dt) => { this.update(dt); this.render(); });
    this.hud(`🚗 ${this.cfg.km ?? 18} km al Nivolet`);
  }

  destroy() { this._ro?.disconnect(); this.stopMusic(); super.destroy(); }
  reset() { this._ro?.disconnect(); this.stopMusic(); super.reset(); }

  start() {
    this.state = "drive";
    this.say(this.cfg.start);
    this.startMusic();
  }

  say(t) { this.sayBox.innerHTML = t ? `<span>${esc(t)}</span>` : ""; }

  fit() {
    const r = this.view.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = r.width; this.H = r.height; this.dpr = dpr;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
  }

  // ================= pista =================
  buildTrack() {
    this.segs = [];
    this.curveStarts = [0];
    const lastY = () => (this.segs.length ? this.segs[this.segs.length - 1].p2.world.y : 0);
    const add = (curve, y) => {
      const n = this.segs.length;
      this.segs.push({
        index: n, curve, sprites: [],
        p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} },
        p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} },
        color: Math.floor(n / RUMBLE) % 2 ? COLORS.dark : COLORS.light,
      });
    };
    const ease = (a, b, p) => a + (b - a) * ((-Math.cos(p * Math.PI) / 2) + 0.5);
    const road = (enter, hold, leave, curve, climb) => {
      if (curve) this.curveStarts.push(this.segs.length * SEG);
      const y0 = lastY(), y1 = y0 + climb, total = enter + hold + leave;
      let k = 0;
      for (let i = 0; i < enter; i++, k++) add(ease(0, curve, i / enter), ease(y0, y1, k / total));
      for (let i = 0; i < hold; i++, k++) add(curve, ease(y0, y1, k / total));
      for (let i = 0; i < leave; i++, k++) add(ease(curve, 0, i / leave), ease(y0, y1, k / total));
    };
    // percorso: rettilineo, poi tornanti in salita, un tratto lungo il lago, gli ultimi tornanti e il colle
    // percorso: un breve rettilineo, rampe ripide e dieci tornanti tra gli abeti, l'ultimo strappo fino alla vetta e, oltre, la discesa verso i due laghi
    road(10, 25, 10, 0, 0);
    // tornanti veri: rampa ripida e quasi dritta, poi una curva strettissima che gira su se stessa (a velocità ridotta)
    this.hairpins = [];
    const dirs = [1, -1, 1, -1, 1, -1, 1, -1, 1, -1];
    dirs.forEach((d, i) => {
      road(8, 18 + (i % 3) * 5, 8, d * 0.8, 4200);                 // rampa ripidissima
      const from = this.segs.length;
      road(3, 11, 3, -d * 9, 250);                                 // il tornante
      this.hairpins.push({ from, to: this.segs.length, dir: -d, n: i + 1 });
    });
    road(10, 30, 10, 0, 3600);              // l'ultimo strappo fino alla vetta
    const crest = this.segs.length;          // la vetta: da qui si vede giù
    road(4, 60, 10, 0, -14000);              // oltre la cresta la strada sparisce giù verso i laghi
    this.trackLen = this.segs.length * SEG;
    this.finishZ = crest * SEG - PLAYER_Z + 3 * SEG; // la macchina si ferma appena scollinato
    // segna i tratti dei tornanti (lì si rallenta) e i quelli subito prima (si frena)
    for (const h of this.hairpins) {
      for (let i = h.from; i < h.to; i++) this.segs[i].hp = true;
      for (let i = Math.max(0, h.from - 22); i < h.from; i++) this.segs[i].brake = true;
    }

    // decorazioni: abeti alti a bordo strada nella parte bassa, poi massi, erba e neve
    const kmTotal = this.cfg?.km ?? 18;
    const n = this.segs.length;
    const forestEnd = Math.floor(crest * 0.62);
    for (let i = 6; i < crest - 6; i++) {
      const h = ((i * 37) % 10) / 10;
      if (i < forestEnd) {
        // abeti su entrambi i lati, fitti e vicini alla strada
        if (i % 2 === 0) this.segs[i].sprites.push({ type: "pine", offset: -(1.3 + h * 0.9), s: 1.6 + h * 0.8 });
        if (i % 2 === 1) this.segs[i].sprites.push({ type: "pine", offset: 1.3 + h * 0.9, s: 1.6 + h * 0.8 });
        if (i % 7 === 0) this.segs[i].sprites.push({ type: "pine", offset: (i % 14 ? 1 : -1) * (2.6 + h), s: 1.3 + h * 0.6 });
      } else if (i % (2 + (i % 3)) === 0) {
        const side = i % 2 ? 1 : -1;
        const type = i < forestEnd + 40 && i % 4 === 0 ? "pine" : i % 5 === 0 ? "snow" : i % 2 ? "rock" : "tuft";
        const off = type === "snow" ? side * (4 + h * 4) : side * (1.35 + h * 1.8);
        this.segs[i].sprites.push({ type, offset: off, s: type === "pine" ? 1.2 + h * 0.6 : 0.7 + h * 0.8 });
      }
    }
    for (let km = 1; km < kmTotal; km += 2) {
      const i = Math.floor((km / kmTotal) * (this.finishZ / SEG));
      this.segs[i].sprites.push({ type: "sign", offset: -1.35, text: `${kmTotal - km} km` });
    }
    for (const h of this.hairpins) {
      const sgn = this.segs[h.from - 14];
      if (sgn) sgn.sprites.push({ type: "hpsign", offset: h.dir > 0 ? 1.4 : -1.4, dir: h.dir, n: h.n });
      for (let i = h.from - 2; i < h.to + 2; i++) if (this.segs[i]) this.segs[i].sprites.push({ type: "rail", offset: -h.dir * 1.18 });
    }
    const marmotSegs = [70, 150, 235, 330, 420, 510];
    marmotSegs.forEach((i, k) => { if (this.segs[i]) this.segs[i].sprites.push({ type: "marmot", offset: [-0.45, 0.4, 0, -0.3, 0.5, -0.5][k], hit: false }); });
    this.segs[crest - 1].sprites.push({ type: "finish", offset: 1.5 });
  }

  segAt(z) { return this.segs[Math.max(0, Math.min(this.segs.length - 1, Math.floor(z / SEG)))]; }

  // ================= logica =================
  update(dt) {
    if (!this.W) return;
    const pseg = this.segAt(this.position + PLAYER_Z);
    const sp = this.speed / MAX_SPEED;
    this.skyOffset += pseg.curve * sp * dt * (pseg.hp ? 0.2 : 0.06); // nel tornante il panorama gira di mezzo giro
    // pendenza: in salita lo sguardo va in su e le montagne "scendono" dietro la strada
    const slope = (pseg.p2.world.y - pseg.p1.world.y) / SEG;
    this.pitch = (this.pitch || 0) + (slope - (this.pitch || 0)) * Math.min(1, dt * 2.5);

    if (this.state === "drive") {
      const dx = dt * 2 * sp;
      let steer = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      if (this.tiltOn && Math.abs(this.tilt) > 0.12) steer = this.tilt;
      this.steer = steer;
      this.playerX += dx * steer;
      this.playerX -= dx * sp * pseg.curve * CENTRIFUGAL;
      const off = Math.abs(this.playerX) > 1;
      const limit = off ? OFF_LIMIT : pseg.hp ? HP_SPEED : pseg.brake ? HP_SPEED * 1.25 : MAX_SPEED;
      this.speed = this.speed < limit ? Math.min(limit, this.speed + ACCEL * dt) : Math.max(limit, this.speed - ACCEL * 2 * dt);
      this.position = Math.min(this.position + this.speed * dt, this.trackLen - PLAYER_Z - SEG);
      if (Math.abs(this.playerX) > 1.65) return this.crash();
      // marmotte
      for (const s of pseg.sprites) {
        if (s.type === "marmot" && !s.hit && Math.abs(this.playerX - s.offset) < 0.32) {
          s.hit = true; s.flee = s.offset < this.playerX ? -1 : 1;
          this.speed = MAX_SPEED * 0.15;
          this.ctx.sfx.wrong();
          this.say(pick(this.cfg.marmot || ["Attento alla marmotta!"]));
          this.shake = 0.4;
        }
      }
      const kmLeft = Math.max(0, ((this.finishZ - this.position) / this.finishZ) * (this.cfg.km ?? 18));
      const label = kmLeft < 1 ? "🏔️ quasi arrivati!" : `🚗 ${kmLeft.toFixed(0)} km al Nivolet`;
      if (label !== this._hud) { this._hud = label; this.hud(label); }
      if (this.position >= this.finishZ) this.arrive();
    } else if (this.state === "arrive") {
      // frena dolcemente e si ferma proprio sulla cresta, con la vista sui laghi
      const stopAt = this.finishZ + 4 * SEG;
      this.speed = Math.min(Math.max(0, this.speed - ACCEL * 1.2 * dt), Math.max(0, (stopAt - this.position) * 1.5));
      this.position = Math.min(this.position + this.speed * dt, stopAt);
      this.playerX *= 1 - Math.min(1, dt * 1.5);
    }
    // marmotte che scappano
    for (let n = 0; n < 30; n++) {
      const s = this.segs[(pseg.index + n) % this.segs.length];
      for (const sp2 of s.sprites) if (sp2.type === "marmot" && sp2.hit) sp2.offset += sp2.flee * dt * 1.5;
    }
    if (this.shake) this.shake = Math.max(0, this.shake - dt);
  }

  crash() {
    this.state = "crash";
    this.ctx.sfx.bump();
    this.say(pick(this.cfg.offroad || ["Fuori strada!"]));
    this.fadeEl.classList.add("on");
    this.timeout(() => {
      const back = this.curveStarts.filter((z) => z <= this.position).pop() ?? 0;
      this.position = Math.max(0, back - 10 * SEG);
      this.playerX = 0; this.speed = 0;
      this.fadeEl.classList.remove("on");
      this.state = "drive";
    }, 600);
  }

  arrive() {
    this.state = "arrive";
    this.stopMusic();
    this.hud("🏔️ Colle del Nivolet");
    // musica che si calma: tre accordi lenti
    [[392, 494, 587], [349, 440, 523], [392, 494, 659]].forEach((ch, i) => ch.forEach((f) => this.ctx.sfx.note(f, 1.6, 0.04, "sine", 0.6 + i * 1.3)));
    this.timeout(() => {
      const lv = this.ctx.level;
      const end = el(`<div class="nv-end"><div class="slot"></div><h2>${esc(this.cfg.arrive || "Colle del Nivolet")}</h2><p>${esc(this.cfg.arriveText || "")}</p>
        <button class="btn gold">${esc(this.cfg.continue || "Continua")} →</button></div>`);
      end.querySelector(".slot").replaceWith(photoEl(lv.memory?.photo, "Il panorama del Nivolet"));
      end.querySelector("button").addEventListener("click", () => { this.ctx.sfx.tap(); end.remove(); this.onWin({ ownEnding: true }); });
      this.stage.appendChild(end);
      void end.offsetWidth;
      end.classList.add("on");
    }, 2200);
  }

  // musica di guida: un giro allegro di note leggere
  startMusic() {
    const tune = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 988, 784, 659, 587];
    let i = 0;
    this._music = this.interval(() => {
      if (this.state !== "drive" && this.state !== "crash") return;
      this.ctx.sfx.note(tune[i % tune.length], 0.18, 0.035, "triangle");
      if (i % 4 === 0) this.ctx.sfx.note(tune[i % tune.length] / 2, 0.3, 0.03, "sine");
      i++;
    }, 210);
  }
  stopMusic() { if (this._music) { clearInterval(this._music); this._music = null; } }

  // ================= disegno =================
  project(p, camX, camY, camZ) {
    p.camera.x = (p.world.x || 0) - camX;
    p.camera.y = p.world.y - camY;
    p.camera.z = p.world.z - camZ;
    p.screen.scale = CAM_DEPTH / p.camera.z;
    p.screen.x = this.W / 2 + p.screen.scale * p.camera.x * this.W / 2;
    p.screen.y = this.H / 2 - p.screen.scale * p.camera.y * this.H / 2;
    p.screen.w = p.screen.scale * ROAD_W * this.W / 2;
  }

  render() {
    const { W, H, dpr } = this;
    if (!W) return;
    const cx = this.canvas.getContext("2d");
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const shakeX = this.shake ? (Math.random() - 0.5) * 8 : 0;
    cx.translate(shakeX, 0);

    // cielo e montagne
    const sky = cx.createLinearGradient(0, 0, 0, H * 0.6);
    sky.addColorStop(0, "#4f97d4"); sky.addColorStop(1, "#d6ecf6");
    cx.fillStyle = sky; cx.fillRect(-10, 0, W + 20, H);
    const py = Math.max(-0.2, Math.min(0.8, this.pitch || 0)) * H * 0.32;
    peaks(cx, W, H * 0.42 + py * 0.6, 230, this.skyOffset * 300, "#a4a7a9", true);
    peaks(cx, W, H * 0.48 + py * 0.85, 140, this.skyOffset * 600 + 200, "#8a8f86", true);
    // il versante davanti: la strada che sale a zig-zag con i tornanti più in alto
    const climbA = Math.max(0, Math.min(1, ((this.pitch || 0) - 0.1) / 0.35)) * (this.position < this.finishZ - 40 * SEG ? 1 : 0);
    if (climbA > 0.02) {
      const hz = Math.min(H * 0.6, this.horizonY ?? H * 0.5) + 6; // dove la strada incontra l'orizzonte
      switchbacks(cx, W, hz, Math.min(hz - H * 0.08, H * 0.34), this.skyOffset * 700, climbA);
    }
    peaks(cx, W, H * 0.52 + py, 60, this.skyOffset * 900 + 500, "#6f9449", false);
    // vicino alla vetta compare la conca con i due laghi, vista dall'alto oltre la cresta
    const near = (this.position - (this.finishZ - 40 * SEG)) / (40 * SEG);
    if (near > 0) this.valley(cx, Math.min(1, near));

    const base = this.segAt(this.position);
    const basePct = (this.position % SEG) / SEG;
    const pseg = this.segAt(this.position + PLAYER_Z);
    const pPct = ((this.position + PLAYER_Z) % SEG) / SEG;
    const playerY = pseg.p1.world.y + (pseg.p2.world.y - pseg.p1.world.y) * pPct;
    let maxy = H, x = 0, dx = -((base.hp ? base.curve * 2.4 : base.curve) * basePct);

    for (let n = 0; n < DRAW; n++) {
      const seg = this.segs[base.index + n];
      if (!seg) break;
      this.project(seg.p1, this.playerX * ROAD_W - x, playerY + CAM_H, this.position);
      this.project(seg.p2, this.playerX * ROAD_W - x - dx, playerY + CAM_H, this.position);
      x += dx; dx += seg.hp ? seg.curve * 2.4 : seg.curve; // il tornante si vede più stretto di come si guida
      seg.clip = maxy;
      if (seg.p1.camera.z <= CAM_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) continue;
      this.segment(cx, seg);
      maxy = seg.p2.screen.y;
    }
    this.horizonY = maxy;
    // oggetti, dal più lontano al più vicino
    for (let n = DRAW - 1; n > 0; n--) {
      const seg = this.segs[base.index + n];
      if (!seg || seg.p1.camera.z <= CAM_DEPTH) continue;
      for (const s of seg.sprites) {
        const sc = seg.p1.screen.scale;
        const sx = seg.p1.screen.x + sc * s.offset * ROAD_W * W / 2;
        const sy = seg.p1.screen.y;
        this.sprite(cx, s, sx, sy, sc * W / 2, seg.clip);
      }
    }
    this.car(cx);
  }

  /** La conca sotto il colle: prati, due laghi (turchese e blu) e qualche nevaio, vista dall'alto. */
  valley(cx, a) {
    const { W, H } = this, y0 = H * 0.5, y1 = H * 0.7, off = this.skyOffset * 900;
    cx.save(); cx.globalAlpha = a;
    const g = cx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, "#8fa77a"); g.addColorStop(1, "#5f8a4c");
    cx.fillStyle = g;
    cx.beginPath(); cx.moveTo(-10, y1);
    for (let x = -10; x <= W + 10; x += 20) cx.lineTo(x, y0 + Math.sin((x + off) / 70) * 6);
    cx.lineTo(W + 10, y1); cx.closePath(); cx.fill();
    const lake = (lx, ly, rx, ry, col, rot) => {
      cx.fillStyle = "#d9d2bd"; cx.beginPath(); cx.ellipse(lx, ly, rx + 6, ry + 4, rot, 0, Math.PI * 2); cx.fill();
      const lg = cx.createLinearGradient(0, ly - ry, 0, ly + ry);
      lg.addColorStop(0, "#bfe3ea"); lg.addColorStop(0.35, col); lg.addColorStop(1, col);
      cx.fillStyle = lg; cx.beginPath(); cx.ellipse(lx, ly, rx, ry, rot, 0, Math.PI * 2); cx.fill();
      cx.strokeStyle = "rgba(255,255,255,.6)"; cx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { cx.beginPath(); cx.moveTo(lx - rx * 0.4 + i * rx * 0.25, ly - ry * 0.1 + i * ry * 0.25); cx.lineTo(lx - rx * 0.2 + i * rx * 0.25, ly - ry * 0.1 + i * ry * 0.25); cx.stroke(); }
    };
    const sh = ((off % W) + W) % W * 0.08;
    lake(W * 0.27 - sh, H * 0.565, W * 0.24, H * 0.03, "#3fb3c2", -0.05);   // lago turchese
    lake(W * 0.74 - sh, H * 0.6, W * 0.27, H * 0.036, "#1f7aa3", 0.06);     // lago blu
    cx.fillStyle = "rgba(255,255,255,.85)";
    [[0.08, 0.53], [0.52, 0.545], [0.95, 0.56]].forEach(([fx, fy]) => { cx.beginPath(); cx.ellipse(W * fx - sh, H * fy, 16, 4, 0, 0, Math.PI * 2); cx.fill(); });
    cx.restore();
  }

  segment(cx, seg) {
    const { W } = this;
    const b = seg.p2.screen, c = seg.color;
    const a = { ...seg.p1.screen, y: seg.p1.screen.y + 1 }; // 1px di sovrapposizione: niente righe tra i tratti
    cx.fillStyle = c.grass; cx.fillRect(-10, b.y, W + 20, seg.p1.screen.y - b.y);
    const r1 = a.w / 9, r2 = b.w / 9;
    poly(cx, a.x - a.w - r1, a.y, a.x - a.w, a.y, b.x - b.w, b.y, b.x - b.w - r2, b.y, c.rumble);
    poly(cx, a.x + a.w + r1, a.y, a.x + a.w, a.y, b.x + b.w, b.y, b.x + b.w + r2, b.y, c.rumble);
    poly(cx, a.x - a.w, a.y, a.x + a.w, a.y, b.x + b.w, b.y, b.x - b.w, b.y, c.road);
    if (c.lane) {
      const l1 = a.w / 36, l2 = b.w / 36;
      poly(cx, a.x - l1, a.y, a.x + l1, a.y, b.x + l2, b.y, b.x - l2, b.y, c.lane);
    }
  }

  sprite(cx, s, x, y, k, clip) {
    // k = pixel per unità del mondo / ROAD_W... qui: dimensioni in "unità strada"
    cx.save();
    cx.beginPath(); cx.rect(-20, 0, this.W + 40, clip); cx.clip();
    const u = k * ROAD_W / 2000; // 1 unità ≈ 1/2000 di carreggiata
    if (s.type === "lake") {
      const w = 3000 * u * (s.s || 1), h = 420 * u;
      if (s.edge) { cx.fillStyle = "#d8d2c3"; ell(cx, x, y, w * 1.05, h * 1.4); }
      cx.fillStyle = s.col; ell(cx, x, y, w, h);
      if (s.glint) { cx.fillStyle = "rgba(255,255,255,.4)"; ell(cx, x - w * 0.25, y, w * 0.18, h * 0.12); }
    } else if (s.type === "tuft") {
      const h = 160 * u * (s.s || 1);
      cx.strokeStyle = "#4f7d3a"; cx.lineWidth = Math.max(1, 28 * u); cx.lineCap = "round";
      cx.beginPath(); cx.moveTo(x - h * 0.5, y); cx.lineTo(x - h * 0.8, y - h); cx.moveTo(x, y); cx.lineTo(x, y - h * 1.2); cx.moveTo(x + h * 0.5, y); cx.lineTo(x + h * 0.8, y - h); cx.stroke();
    } else if (s.type === "snow") {
      const w = 900 * u * (s.s || 1);
      cx.fillStyle = "rgba(255,255,255,.92)"; ell(cx, x, y - w * 0.05, w, w * 0.16);
    } else if (s.type === "pine") {
      const h = 1500 * u * (s.s || 1), w = 620 * u * (s.s || 1);
      cx.fillStyle = "#6d4a31"; cx.fillRect(x - w * 0.06, y - h * 0.18, w * 0.12, h * 0.18);
      for (let i = 0; i < 4; i++) {
        cx.fillStyle = i % 2 ? "#2f5d46" : "#3a6b50";
        tri(cx, x, y - h + i * h * 0.19, w * (0.22 + i * 0.1), h * 0.36);
      }
    } else if (s.type === "rock") {
      const r = s.s || 1;
      cx.fillStyle = "#8d9093"; ell(cx, x, y - 180 * u * r, 420 * u * r, 220 * u * r);
      cx.fillStyle = "#b4b7b9"; ell(cx, x - 100 * u * r, y - 250 * u * r, 170 * u * r, 100 * u * r);
      cx.fillStyle = "rgba(0,0,0,.12)"; ell(cx, x + 60 * u * r, y - 40 * u * r, 360 * u * r, 50 * u * r);
    } else if (s.type === "hpsign") {
      // cartello giallo "tornante" con la freccia che gira
      const w = 760 * u, py = y - 1000 * u;
      cx.fillStyle = "#5a5a5a"; cx.fillRect(x - 28 * u, py, 56 * u, 1000 * u);
      cx.fillStyle = "#f2c230"; rr(cx, x - w / 2, py - w, w, w, 60 * u);
      cx.strokeStyle = "#2b2b2b"; cx.lineWidth = Math.max(1, 50 * u); cx.strokeRect(x - w * 0.42, py - w * 0.92, w * 0.84, w * 0.84);
      if (w > 14) {
        cx.lineWidth = Math.max(1.5, 90 * u); cx.lineCap = "round";
        const d = s.dir, ax = x - d * w * 0.16, top = py - w * 0.7, bot = py - w * 0.2;
        cx.beginPath(); cx.moveTo(ax, bot); cx.lineTo(ax, top + w * 0.12);
        cx.arc(x, top + w * 0.12, w * 0.16, d > 0 ? Math.PI : 0, d > 0 ? 0 : Math.PI, d < 0); cx.lineTo(x + d * w * 0.16, top + w * 0.3); cx.stroke();
        cx.beginPath(); cx.moveTo(x + d * w * 0.16 - w * 0.09, top + w * 0.2); cx.lineTo(x + d * w * 0.16, top + w * 0.32); cx.lineTo(x + d * w * 0.16 + w * 0.09, top + w * 0.2); cx.stroke();
        cx.lineCap = "butt";
        if (w > 40) {
          cx.fillStyle = "#2b2b2b"; cx.font = `700 ${Math.round(w * 0.16)}px Jost, sans-serif`; cx.textAlign = "center";
          cx.fillText(String(s.n), x, py - w * 0.12);
        }
      }
    } else if (s.type === "rail") {
      // guardrail: paletti e lama metallica sul lato esterno del tornante
      const h = 260 * u, w = 260 * u;
      cx.fillStyle = "#6f6a64"; cx.fillRect(x - 14 * u, y - h, 28 * u, h);
      cx.fillStyle = "#c9cbce"; cx.fillRect(x - w, y - h * 0.95, w * 2, h * 0.38);
      cx.fillStyle = "rgba(0,0,0,.18)"; cx.fillRect(x - w, y - h * 0.62, w * 2, h * 0.06);
    } else if (s.type === "sign") {
      const w = 900 * u, h = 520 * u;
      cx.fillStyle = "#5a3a24"; cx.fillRect(x - 30 * u, y - 900 * u, 60 * u, 900 * u);
      cx.fillStyle = "#fff"; cx.fillRect(x - w / 2, y - 900 * u - h, w, h);
      cx.strokeStyle = "#9e2a3a"; cx.lineWidth = Math.max(1, 60 * u); cx.strokeRect(x - w / 2, y - 900 * u - h, w, h);
      if (w > 18) {
        cx.fillStyle = "#3d3733"; cx.textAlign = "center";
        cx.font = `700 ${Math.max(6, 150 * u)}px Fredoka, sans-serif`; cx.fillText(tr("Nivolet"), x, y - 900 * u - h * 0.55);
        cx.font = `700 ${Math.max(6, 190 * u)}px Fredoka, sans-serif`; cx.fillText(tr(s.text), x, y - 900 * u - h * 0.18);
      }
    } else if (s.type === "marmot") {
      const h = 340 * u, w = 260 * u;
      cx.fillStyle = "rgba(0,0,0,.18)"; ell(cx, x, y, w * 0.6, h * 0.12);
      cx.fillStyle = "#9a6337"; ell(cx, x, y - h * 0.4, w * 0.5, h * 0.45);
      cx.fillStyle = "#b98a5e"; ell(cx, x, y - h * 0.82, w * 0.36, h * 0.26);
      cx.fillStyle = "#f6e9d9"; ell(cx, x, y - h * 0.35, w * 0.28, h * 0.3);
      cx.fillStyle = "#3a2a22"; ell(cx, x - w * 0.13, y - h * 0.88, w * 0.05, w * 0.05); ell(cx, x + w * 0.13, y - h * 0.88, w * 0.05, w * 0.05);
      cx.fillStyle = "#e06a76"; ell(cx, x, y - h * 0.76, w * 0.05, w * 0.04);
      cx.fillStyle = "#9a6337"; ell(cx, x - w * 0.25, y - h * 1.04, w * 0.08, w * 0.08); ell(cx, x + w * 0.25, y - h * 1.04, w * 0.08, w * 0.08);
    } else if (s.type === "finish") {
      const w = 1400 * u, h = 700 * u;
      cx.fillStyle = "#5a3a24"; cx.fillRect(x - w / 2, y - 1100 * u, 50 * u, 1100 * u); cx.fillRect(x + w / 2 - 50 * u, y - 1100 * u, 50 * u, 1100 * u);
      cx.fillStyle = "#2f8a58"; cx.fillRect(x - w / 2, y - 1100 * u - h, w, h);
      if (w > 30) {
        cx.fillStyle = "#fff"; cx.textAlign = "center";
        cx.font = `700 ${Math.max(6, 170 * u)}px Fredoka, sans-serif`; cx.fillText(tr("COLLE DEL"), x, y - 1100 * u - h * 0.6);
        cx.font = `700 ${Math.max(6, 210 * u)}px Fredoka, sans-serif`; cx.fillText(tr("NIVOLET"), x, y - 1100 * u - h * 0.2);
      }
    }
    cx.restore();
  }

  /** la nostra 500 nera, vista da dietro */
  car(cx) {
    const { W, H } = this;
    const w = Math.min(140, W * 0.34), h = w * 0.82;
    const x = W / 2, y = H - 12;
    const bounce = this.state === "drive" && this.speed > 100 ? Math.sin(performance.now() / 60) * 1.2 : 0;
    const steer = this.state === "drive" ? (this.steer || 0) : 0;
    cx.save();
    cx.translate(x, y + bounce);
    cx.rotate(steer * 0.05);
    cx.fillStyle = "rgba(0,0,0,.32)"; ell(cx, 0, 0, w * 0.56, h * 0.08);
    // ruote
    cx.fillStyle = "#151515"; rr(cx, -w * 0.47, -h * 0.2, w * 0.17, h * 0.2, 5); rr(cx, w * 0.3, -h * 0.2, w * 0.17, h * 0.2, 5);
    // carrozzeria tondeggiante
    const body = cx.createLinearGradient(-w / 2, 0, w / 2, 0);
    body.addColorStop(0, "#0d0d10"); body.addColorStop(0.35, "#2a2a30"); body.addColorStop(0.65, "#26262b"); body.addColorStop(1, "#0b0b0d");
    cx.fillStyle = body;
    cx.beginPath();
    cx.moveTo(-w * 0.5, -h * 0.16);
    cx.bezierCurveTo(-w * 0.52, -h * 0.5, -w * 0.48, -h * 0.62, -w * 0.4, -h * 0.66);
    cx.bezierCurveTo(-w * 0.36, -h * 0.98, -w * 0.22, -h * 1.04, 0, -h * 1.04);
    cx.bezierCurveTo(w * 0.22, -h * 1.04, w * 0.36, -h * 0.98, w * 0.4, -h * 0.66);
    cx.bezierCurveTo(w * 0.48, -h * 0.62, w * 0.52, -h * 0.5, w * 0.5, -h * 0.16);
    cx.closePath(); cx.fill();
    // lunotto
    const glass = cx.createLinearGradient(0, -h * 0.96, 0, -h * 0.66);
    glass.addColorStop(0, "#5d7383"); glass.addColorStop(1, "#22303a");
    cx.fillStyle = glass;
    cx.beginPath();
    cx.moveTo(-w * 0.3, -h * 0.68);
    cx.bezierCurveTo(-w * 0.28, -h * 0.9, -w * 0.18, -h * 0.95, 0, -h * 0.95);
    cx.bezierCurveTo(w * 0.18, -h * 0.95, w * 0.28, -h * 0.9, w * 0.3, -h * 0.68);
    cx.closePath(); cx.fill();
    cx.fillStyle = "rgba(255,255,255,.22)";
    cx.beginPath(); cx.moveTo(-w * 0.2, -h * 0.7); cx.lineTo(-w * 0.08, -h * 0.92); cx.lineTo(-w * 0.02, -h * 0.92); cx.lineTo(-w * 0.14, -h * 0.7); cx.closePath(); cx.fill();
    // riflesso sul tetto
    cx.strokeStyle = "rgba(255,255,255,.28)"; cx.lineWidth = 2;
    cx.beginPath(); cx.moveTo(-w * 0.26, -h * 0.99); cx.quadraticCurveTo(0, -h * 1.03, w * 0.26, -h * 0.99); cx.stroke();
    // fanali verticali tondi, rossi col centro nero
    for (const sx of [-1, 1]) {
      cx.fillStyle = "#b3122a"; rr(cx, sx * w * 0.4 - w * 0.065, -h * 0.62, w * 0.13, h * 0.24, w * 0.06);
      cx.fillStyle = "#1a1a1d"; ell(cx, sx * w * 0.4, -h * 0.5, w * 0.03, w * 0.03);
      cx.fillStyle = "rgba(255,255,255,.35)"; rr(cx, sx * w * 0.4 - w * 0.04, -h * 0.6, w * 0.025, h * 0.08, 2);
    }
    // baffo cromato e scritta 500
    cx.fillStyle = "#c9ccd1"; rr(cx, -w * 0.16, -h * 0.6, w * 0.32, h * 0.035, 2);
    cx.fillStyle = "#d8dade"; cx.font = `600 ${Math.round(h * 0.09)}px Jost, sans-serif`; cx.textAlign = "center";
    cx.fillText("500", 0, -h * 0.47);
    // paraurti e targa
    cx.fillStyle = "#18181b"; rr(cx, -w * 0.5, -h * 0.3, w, h * 0.16, 8);
    cx.fillStyle = "#c9ccd1"; rr(cx, -w * 0.46, -h * 0.3, w * 0.92, h * 0.02, 1);
    cx.fillStyle = "#fff"; rr(cx, -w * 0.15, -h * 0.42, w * 0.3, h * 0.1, 2);
    cx.fillStyle = "#2a4a9a"; rr(cx, -w * 0.15, -h * 0.42, w * 0.035, h * 0.1, 1);
    cx.fillStyle = "#2b2b2b"; cx.font = `700 ${Math.round(h * 0.075)}px Jost, sans-serif`;
    cx.fillText("TO 2612", w * 0.015, -h * 0.345);
    cx.restore();
  }
}

function poly(cx, x1, y1, x2, y2, x3, y3, x4, y4, col) {
  cx.fillStyle = col; cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.lineTo(x3, y3); cx.lineTo(x4, y4); cx.closePath(); cx.fill();
}
function tri(cx, x, top, halfW, h) { cx.beginPath(); cx.moveTo(x, top); cx.lineTo(x + halfW, top + h); cx.lineTo(x - halfW, top + h); cx.closePath(); cx.fill(); }
function ell(cx, x, y, rx, ry) { cx.beginPath(); cx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2); cx.fill(); }
function rr(cx, x, y, w, h, r) {
  cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r);
  cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); cx.fill();
}
/** versante erboso con la strada che sale a tornanti (si vede quando si è in salita) */
function switchbacks(cx, W, base, hgt, off, a) {
  const span = W * 1.5;
  const k0 = Math.floor((off - span) / span), k1 = Math.ceil((off + W + span) / span);
  cx.save(); cx.globalAlpha = a;
  for (let k = k0; k <= k1; k++) {
    const cxm = k * span - off + span / 2, hw = span * 0.42, top = base - hgt;
    cx.fillStyle = "#7f9a63";
    cx.beginPath(); cx.moveTo(cxm - hw * 1.3, base + 4); cx.quadraticCurveTo(cxm - hw * 0.3, top - hgt * 0.1, cxm, top);
    cx.quadraticCurveTo(cxm + hw * 0.3, top - hgt * 0.1, cxm + hw * 1.3, base + 4); cx.closePath(); cx.fill();
    cx.fillStyle = "#8f8a7f";
    for (let r = 0; r < 4; r++) { const rx = cxm + ((k * 7 + r * 13) % 9 - 4) * hw * 0.12, ry = base - hgt * (0.3 + r * 0.15); ell(cx, rx, ry, 5, 3); }
    // la strada: lacci che salgono a zig-zag
    const legs = 6, pts = [];
    for (let i = 0; i <= legs; i++) {
      const t = i / legs, y = base - hgt * 0.06 - t * hgt * 0.78, w = hw * (0.75 - t * 0.55);
      pts.push([cxm + (i % 2 ? w : -w), y]);
    }
    cx.lineJoin = "round"; cx.lineCap = "round";
    cx.strokeStyle = "#f3efe6"; cx.lineWidth = 6;
    cx.beginPath(); pts.forEach(([x, y], i) => (i ? cx.lineTo(x, y) : cx.moveTo(x, y))); cx.stroke();
    cx.strokeStyle = "#8d8882"; cx.lineWidth = 3.5;
    cx.beginPath(); pts.forEach(([x, y], i) => (i ? cx.lineTo(x, y) : cx.moveTo(x, y))); cx.stroke();
  }
  cx.restore();
}

function peaks(cx, W, base, amp, off, col, snow) {
  const step = 110;
  const k0 = Math.floor((off - step) / step), k1 = Math.ceil((off + W + step) / step);
  const pts = [];
  for (let k = k0; k <= k1; k++) {
    const h = ((k * 9301 + 49297) % 233280 + 233280) % 233280 / 233280;
    pts.push([k * step - off, base - amp * (0.45 + 0.55 * h)]);
    pts.push([k * step - off + step / 2, base - amp * 0.15 * h]);
  }
  cx.beginPath(); cx.moveTo(pts[0][0], base + 400);
  for (const [x, y] of pts) cx.lineTo(x, y);
  cx.lineTo(pts[pts.length - 1][0], base + 400); cx.closePath();
  cx.fillStyle = col; cx.fill();
  if (snow) {
    cx.fillStyle = "#fff";
    for (let i = 0; i < pts.length; i += 2) {
      const [x, y] = pts[i], d = 14;
      cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + d * 1.1, y + d); cx.lineTo(x + 3, y + d * 0.7); cx.lineTo(x - 3, y + d); cx.lineTo(x - d * 1.1, y + d); cx.closePath(); cx.fill();
    }
  }
}
