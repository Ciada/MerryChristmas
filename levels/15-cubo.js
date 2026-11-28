// Livello 15 — Il cubo magico. Giada ha appena risolto il cubo di Rubik; lui lo prende e ci fa delle composizioni
// (righe, scacchiera, pois). Il cubo è simulato davvero (54 adesivi, mosse R L U D F B e inverse) e si usa
// toccandolo: trascinando fuori dal cubo (o sul suo bordo) lo si ruota per guardarlo da ogni lato; facendo
// scorrere il dito su un adesivo si gira lo strato in quella direzione. Sul cubo una freccia dorata e gli
// adesivi che brillano indicano la prossima mossa della "ricetta"; una mossa sbagliata si annulla da sola.
// Dopo ogni composizione Giada lo rimette a posto. 3 composizioni per vincere.
import { Level } from "./base.js";
import { el, esc } from "../js/ui.js";
import { giadaSVG } from "../js/characters.js";

// i colori del cubo di Giada: le facce opposte sono della stessa famiglia, così quelle vicine contrastano
const COLORS = {
  U: "#d6247a", // fucsia
  D: "#f5b8cc", // rosa pastello
  F: "#1f5e3f", // verde scuro
  B: "#3fbfae", // verde acqua
  R: "#2347a8", // blu
  L: "#a9d4f0", // azzurro pastello
};
const FACES = { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0] };
const AXIS = { R: 0, L: 0, U: 1, D: 1, F: 2, B: 2 };

// ---------- simulazione ----------
function solved() {
  const st = [];
  for (const [f, n] of Object.entries(FACES)) {
    const ax = n.findIndex((v) => v !== 0);
    const others = [0, 1, 2].filter((i) => i !== ax);
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) {
      const p = [0, 0, 0]; p[ax] = n[ax]; p[others[0]] = a; p[others[1]] = b;
      st.push({ p, n: n.slice(), c: f });
    }
  }
  return st;
}
// rotazione di 90° attorno a un asse; sign = +1 antiorario visto dal lato positivo dell'asse
function rot(v, ax, sign) {
  const [x, y, z] = v;
  if (ax === 0) return sign > 0 ? [x, -z, y] : [x, z, -y];
  if (ax === 1) return sign > 0 ? [z, y, -x] : [-z, y, x];
  return sign > 0 ? [-y, x, z] : [y, -x, z];
}
/** mossa: "R", "R'", "R2" */
function apply(st, mv) {
  const f = mv[0], mod = mv.slice(1);
  const n = FACES[f], ax = AXIS[f], layer = n[ax];
  const turns = mod === "2" ? 2 : 1;
  // orario visto dalla faccia = rotazione negativa attorno alla sua normale
  const sign = (mod === "'" ? 1 : -1) * layer;
  for (let t = 0; t < turns; t++) for (const s of st) if (s.p[ax] === layer) { s.p = rot(s.p, ax, sign); s.n = rot(s.n, ax, sign); }
}
const key = (st) => st.map((s) => `${s.p}|${s.n}|${s.c}`).sort().join(";");
const parse = (str) => str.trim().split(/\s+/);
const inverse = (mv) => (mv.endsWith("2") ? mv : mv.endsWith("'") ? mv[0] : mv + "'");

// ---------- disegno 3D (proiezione ortogonale, vista che si può ruotare) ----------
const VIEW0 = { yaw: -Math.PI / 4, pitch: 0.55 };
const NORMALS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const FACE_OF = (ax, layer) => ["LR", "DU", "BF"][ax][layer > 0 ? 1 : 0];
/** rotazione (regola della mano destra) di un angolo qualsiasi attorno a un asse */
function rotA(v, ax, ang) {
  const c = Math.cos(ang), s = Math.sin(ang), [x, y, z] = v;
  if (ax === 0) return [x, y * c - z * s, y * s + z * c];
  if (ax === 1) return [x * c + z * s, y, -x * s + z * c];
  return [x * c - y * s, x * s + y * c, z];
}
/** mondo → schermo: [x, y verso il basso, profondità verso chi guarda] */
function toView([x, y, z], v) {
  const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch), sp = Math.sin(v.pitch);
  const X = x * cy + z * sy, Z1 = -x * sy + z * cy;
  return [X, -(y * cp - Z1 * sp), y * sp + Z1 * cp];
}
/** asse, strato e verso di rotazione di una mossa ("R", "R'"; "R2" = due volte "R") */
function moveInfo(mv) {
  const f = mv[0], n = FACES[f], ax = AXIS[f], layer = n[ax];
  return { ax, layer, sign: (mv.endsWith("'") ? 1 : -1) * layer, turns: mv.endsWith("2") ? 2 : 1 };
}
const pts = (a) => a.map((q) => `${q[0].toFixed(3)},${q[1].toFixed(3)}`).join(" ");

/** turn = { ax, layer, ang } durante l'animazione di uno strato; hint = { ax, layer, sign } per la freccia */
function cubeSVG(st, view = VIEW0, { turn = null, hint = null, cls = "" } = {}) {
  const cubies = new Map();
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) cubies.set(`${x},${y},${z}`, { p: [x, y, z], st: [] });
  st.forEach((s, i) => cubies.get(s.p.join(",")).st.push(i));
  const items = [];
  for (const cb of cubies.values()) {
    const moving = turn && cb.p[turn.ax] === turn.layer;
    const tf = (v) => (moving ? rotA(v, turn.ax, turn.ang) : v);
    const depth = toView(tf(cb.p), view)[2];
    let html = "";
    for (const n of NORMALS) {
      if (toView(tf(n), view)[2] <= 0.0001) continue; // faccia girata dall'altra parte
      const ax = n.findIndex((v) => v !== 0);
      const [t1, t2] = [0, 1, 2].filter((i) => i !== ax);
      const quad = (half, out) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
        const q = cb.p.slice(); q[ax] += n[ax] * out; q[t1] += a * half; q[t2] += b * half;
        return toView(tf(q), view);
      });
      html += `<polygon points="${pts(quad(0.5, 0.5))}" fill="#1e1e24"/>`;
      const si = cb.st.find((i) => st[i].n[ax] === n[ax] && st[i].n.findIndex((v) => v !== 0) === ax);
      if (si !== undefined) {
        const light = 0.8 + 0.2 * toView(tf(n), view)[2];
        const hl = hint && st[si].p[hint.ax] === hint.layer ? " hl" : "";
        html += `<polygon class="stk${hl}" data-s="${si}" points="${pts(quad(0.43, 0.505))}" fill="${COLORS[st[si].c]}" style="filter:brightness(${light.toFixed(2)})"/>`;
      }
    }
    items.push({ depth, html });
  }
  items.sort((a, b) => a.depth - b.depth);
  let arrow = "";
  if (hint) {
    // arco dorato attorno all'asse dello strato, sul lato che si vede meglio, nel verso della mossa
    const [t1, t2] = hint.ax === 0 ? [1, 2] : hint.ax === 1 ? [2, 0] : [0, 1];
    const at = (phi) => { const q = [0, 0, 0]; q[hint.ax] = hint.layer * 1.25; q[t1] = 2.15 * Math.cos(phi); q[t2] = 2.15 * Math.sin(phi); return toView(q, view); };
    let best = 0, bd = -9;
    for (let k = 0; k < 36; k++) { const d = at((k / 36) * Math.PI * 2)[2]; if (d > bd) { bd = d; best = (k / 36) * Math.PI * 2; } }
    const line = [];
    for (let k = 0; k <= 12; k++) line.push(at(best + hint.sign * (-0.6 + (k / 12) * 1.2)));
    const [a, b] = [line[11], line[12]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const head = [[b[0] + ux * 0.28, b[1] + uy * 0.28], [b[0] - uy * 0.2, b[1] + ux * 0.2], [b[0] + uy * 0.2, b[1] - ux * 0.2]];
    arrow = `<g class="rb-arrow"><polyline points="${pts(line)}" fill="none" stroke="#fff" stroke-width=".2" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="${pts(line)}" fill="none" stroke="#d9a93c" stroke-width=".11" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="${pts(head)}" fill="#d9a93c" stroke="#fff" stroke-width=".05" stroke-linejoin="round"/></g>`;
  }
  return `<svg class="${cls}" viewBox="-2.75 -2.75 5.5 5.9" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="0" cy="2.85" rx="2" ry=".28" fill="rgba(74,52,38,.18)"/>
    <g stroke="#1e1e24" stroke-width=".05" stroke-linejoin="round">${items.map((i) => i.html).join("")}</g>${arrow}</svg>`;
}

const CSS = `
.rb-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px; }
.rb-say { min-height:2.6em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.rb-say span { background:#fff; border-radius:16px; padding:5px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; animation: rb-pop .3s cubic-bezier(.2,1.6,.4,1); }
.rb-say b { color:var(--red); }
@keyframes rb-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.rb-main { position:relative; flex:1; min-height:0; width:100%; max-width:420px; display:flex; align-items:center; justify-content:center;
  touch-action:none; cursor:grab; user-select:none; -webkit-user-select:none; }
.rb-main.grabbing { cursor:grabbing; }
.rb-cube { height:min(100%, 330px); width:min(100%, 330px); }
.rb-cube .stk { cursor:pointer; }
.rb-cube .stk.hl { animation: rb-hl 1.1s ease-in-out infinite; }
@keyframes rb-hl { 50% { stroke:#fff; stroke-width:.1; } }
.rb-arrow { pointer-events:none; animation: rb-arr 1.1s ease-in-out infinite; }
@keyframes rb-arr { 50% { opacity:.55; } }
.rb-cube svg { width:100%; height:100%; display:block; overflow:visible; }
.rb-cube.party svg { animation: rb-party .6s ease-in-out 3; }
@keyframes rb-party { 50% { transform: translateY(-12px) rotate(8deg) scale(1.05); } }
.rb-target { position:absolute; right:0; top:4px; width:96px; background:#fff; border-radius:16px; padding:6px 6px 8px; text-align:center;
  box-shadow:0 3px 0 #e6cc8a, var(--shadow-sm); font-family:var(--font-title); font-weight:700; font-size:.78rem; color:var(--red-deep); }
.rb-target small { display:block; font-size:.6rem; letter-spacing:1px; text-transform:uppercase; color:var(--ink-soft); }
.rb-target svg { width:100%; height:auto; display:block; }
.rb-giada { position:absolute; left:0; bottom:0; width:64px; aspect-ratio:120/200; }
.rb-giada svg { width:100%; height:100%; display:block; }
.rb-giada.wow { animation: rb-wow .5s ease-in-out 2; }
@keyframes rb-wow { 50% { transform: translateY(-8px) rotate(-4deg); } }
.rb-recipe { width:100%; max-width:420px; display:flex; flex-wrap:wrap; justify-content:center; gap:6px; min-height:34px; }
.rb-chip { min-width:38px; padding:5px 8px; border-radius:10px; background:#fff; font-family:var(--font-title); font-weight:700; font-size:1rem; text-align:center;
  box-shadow:var(--shadow-sm); color:var(--ink); }
.rb-chip.done { background:#4f7d63; color:#fff; }
.rb-chip.now { box-shadow: 0 0 0 3px #e6cc8a, var(--shadow-sm); transform: translateY(-2px); }
.rb-help { font-size:.85rem; color:var(--ink-soft); text-align:center; min-height:1.3em; }
.rb-help b { color:var(--red); }
.rb-next { display:none; }
.rb-next.on { display:inline-block; }
`;

export default class Cubo extends Level {
  build() {
    const cfg = this.ctx.content.cubo || {};
    this.cfg = cfg;
    this.patterns = cfg.patterns || [];
    this.pi = 0;
    this.state = solved();
    this.busy = true;

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    this.view = { ...VIEW0 };
    this.anim = null;
    const wrap = el(`<div class="rb-wrap">
      <div class="rb-say"></div>
      <div class="rb-main">
        <div class="rb-cube"></div>
        <div class="rb-target"><small>Composizione</small><span class="nm"></span><div class="pv"></div></div>
        <div class="rb-giada">${giadaSVG({ mood: "happy" })}</div>
      </div>
      <div class="rb-recipe"></div>
      <div class="rb-help"></div>
      <button class="btn green rb-next">${esc(cfg.nextButton || "Un'altra →")}</button>
    </div>`);
    this.stage.appendChild(wrap);
    this.sayBox = wrap.querySelector(".rb-say");
    this.cubeEl = wrap.querySelector(".rb-cube");
    this.targetName = wrap.querySelector(".rb-target .nm");
    this.targetPv = wrap.querySelector(".rb-target .pv");
    this.giada = wrap.querySelector(".rb-giada");
    this.recipeEl = wrap.querySelector(".rb-recipe");
    this.helpEl = wrap.querySelector(".rb-help");
    this.mainEl = wrap.querySelector(".rb-main");
    this.nextBtn = wrap.querySelector(".rb-next");
    this.setupTouch();
    this.listen(this.nextBtn, "click", () => { this.ctx.sfx.tap(); this.nextPattern(); });
    this.listen(window, "keydown", (e) => {
      const f = e.key.toUpperCase();
      if ("URFDLB".includes(f) && f.length === 1) this.press(e.shiftKey ? f + "'" : f);
    });
    this.drawCube();
    this.setPattern(0);
    this.hud(`🧊 Composizioni: 0/${this.patterns.length}`);
  }

  start() {
    this.say(this.cfg.solved, true);
    this.timeout(() => { this.say(this.cfg.take); this.busy = false; this.updateRecipe(); }, 1800);
  }

  // ---------- tocco: ruota il cubo o gira uno strato ----------
  setupTouch() {
    const m = this.mainEl;
    this.listen(m, "pointerdown", (e) => {
      if (e.target.closest(".rb-target, .rb-giada")) return;
      const stk = e.target.closest("[data-s]");
      this.drag = { x: e.clientX, y: e.clientY, s: stk ? +stk.dataset.s : null, yaw: this.view.yaw, pitch: this.view.pitch, done: false };
      try { m.setPointerCapture(e.pointerId); } catch {}
      m.classList.add("grabbing");
    });
    this.listen(m, "pointermove", (e) => {
      const d = this.drag; if (!d || d.done) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (d.s === null) {
        // fuori dal cubo: lo si fa girare per guardarlo da ogni lato
        this.view.yaw = d.yaw + dx * 0.011;
        this.view.pitch = Math.max(-1.35, Math.min(1.35, d.pitch + dy * 0.011));
        this.drawCube();
        return;
      }
      if (Math.hypot(dx, dy) < 14) return;
      d.done = true;
      const mv = this.swipeMove(d.s, dx, dy);
      if (mv) this.press(mv);
    });
    const up = () => { this.drag = null; m.classList.remove("grabbing"); };
    this.listen(m, "pointerup", up);
    this.listen(m, "pointercancel", up);
  }

  /** dallo scorrimento del dito su un adesivo: quale strato gira e in che verso (null = strato centrale) */
  swipeMove(si, dx, dy) {
    const s = this.state[si], nAx = s.n.findIndex((v) => v !== 0);
    const surf = s.p.map((v, i) => v + s.n[i] * 0.5);
    const len = Math.hypot(dx, dy);
    let best = null;
    for (const ax of [0, 1, 2]) {
      if (ax === nAx) continue;
      for (const sign of [1, -1]) {
        const a = toView(surf, this.view), b = toView(rotA(surf, ax, sign * 0.2), this.view);
        const vx = b[0] - a[0], vy = b[1] - a[1], vl = Math.hypot(vx, vy) || 1;
        const score = (vx * dx + vy * dy) / (vl * len);
        if (!best || score > best.score) best = { score, ax, sign };
      }
    }
    const layer = s.p[best.ax];
    if (!layer) return null;
    return FACE_OF(best.ax, layer) + (best.sign * layer === 1 ? "'" : "");
  }

  /** anima la rotazione di uno strato e poi aggiorna lo stato */
  animateMove(mv, then) {
    const { ax, layer, sign, turns } = moveInfo(mv);
    const total = (Math.PI / 2) * turns * sign, dur = 190 * turns, t0 = performance.now();
    this.ctx.sfx.whir?.();
    const step = (now) => {
      if (!this.stage.isConnected) return;
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      if (k < 1) {
        this.cubeEl.innerHTML = cubeSVG(this.state, this.view, { turn: { ax, layer, ang: total * e } });
        requestAnimationFrame(step);
      } else {
        apply(this.state, mv);
        this.anim = null;
        then?.();
        this.drawCube();
      }
    };
    this.anim = requestAnimationFrame(step);
  }

  say(t, giada = false) { this.sayBox.innerHTML = t ? `<span>${giada ? "<b>Giada:</b> " : ""}${esc(t)}</span>` : ""; }
  drawCube() {
    if (this.anim) return;
    const next = !this.busy && !this.won ? this.recipe?.[this.step] : null;
    const hint = next ? moveInfo(next) : null;
    this.cubeEl.innerHTML = cubeSVG(this.state, this.view, { hint });
    // se la faccia da girare non si vede, suggerisce di ruotare il cubo
    if (hint) {
      const n = [0, 0, 0]; n[hint.ax] = hint.layer;
      const visible = toView(n, this.view)[2] > 0.15;
      const col = (this.cfg.colorNames || {})[next[0]] || "";
      this.helpEl.innerHTML = visible ? esc(this.cfg.help || "Fai scorrere il dito sul cubo seguendo la freccia")
        : esc((this.cfg.turnTo || "Ruota il cubo: tocca alla faccia {c}").replace("{c}", col));
    } else this.helpEl.textContent = "";
  }
  mood(m, wow = false) {
    this.giada.innerHTML = giadaSVG({ mood: m });
    this.giada.classList.remove("wow"); void this.giada.offsetWidth;
    if (wow) this.giada.classList.add("wow");
  }

  setPattern(i) {
    const p = this.patterns[i];
    this.recipe = [];
    // le mosse "X2" diventano due mosse "X" (si preme due volte lo stesso pulsante)
    for (const m of parse(p.moves)) { if (m.endsWith("2")) this.recipe.push(m[0], m[0]); else this.recipe.push(m); }
    this.chips = parse(p.moves);
    this.step = 0;
    const tgt = solved();
    for (const m of parse(p.moves)) apply(tgt, m);
    this.targetKey = key(tgt);
    this.targetName.textContent = p.name;
    this.targetPv.innerHTML = cubeSVG(tgt, VIEW0);
    this.updateRecipe();
  }

  /** a quale "chip" della ricetta corrisponde il passo corrente */
  chipIndex(step) {
    let k = 0;
    for (let c = 0; c < this.chips.length; c++) { const n = this.chips[c].endsWith("2") ? 2 : 1; if (step < k + n) return { c, part: step - k, n }; k += n; }
    return { c: this.chips.length, part: 0, n: 1 };
  }

  updateRecipe() {
    const at = this.chipIndex(this.step);
    this.recipeEl.innerHTML = this.chips.map((m, c) => {
      const cls = c < at.c ? "done" : c === at.c && !this.busy ? "now" : "";
      const label = c === at.c && at.n === 2 && at.part === 1 ? `${m} ½` : m;
      return `<span class="rb-chip ${cls}">${esc(label)}</span>`;
    }).join("");
    this.drawCube();
  }

  press(m) {
    if (this.busy || this.won || this.anim) return;
    const want = this.recipe[this.step];
    if (m === want) {
      this.busy = true;
      this.animateMove(m, () => {
        this.busy = false;
        this.step++;
        if (this.step >= this.recipe.length) this.patternDone();
        else this.updateRecipe();
      });
      return;
    }
    // mossa sbagliata: si vede, poi torna indietro da sola
    this.busy = true;
    this.animateMove(m, () => {
      this.ctx.sfx.wrong();
      this.say(this.cfg.wrong || "Ops!");
      this.timeout(() => this.animateMove(inverse(m), () => { this.busy = false; this.updateRecipe(); }), 350);
    });
  }

  patternDone() {
    this.busy = true;
    this.updateRecipe();
    const ok = key(this.state) === this.targetKey;
    const p = this.patterns[this.pi];
    this.ctx.sfx.good();
    this.cubeEl.classList.add("party");
    this.timeout(() => this.cubeEl.classList.remove("party"), 1900);
    this.mood("laugh", true);
    this.say(ok ? p.wow : p.wow, true);
    this.pi++;
    this.hud(`🧊 Composizioni: ${this.pi}/${this.patterns.length}`);
    if (this.pi >= this.patterns.length) {
      this.timeout(() => { this.say(this.cfg.win, true); this.mood("happy", true); }, 1600);
      this.timeout(() => this.onWin(), 3200);
      return;
    }
    this.nextBtn.classList.add("on");
  }

  nextPattern() {
    this.nextBtn.classList.remove("on");
    this.state = solved();
    this.drawCube();
    this.mood("happy");
    this.say(this.cfg.again, true);
    this.setPattern(this.pi);
    this.timeout(() => { this.busy = false; this.updateRecipe(); }, 900);
  }
}
