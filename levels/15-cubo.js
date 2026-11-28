// Livello 15 — Il cubo magico. Giada ha appena risolto il cubo di Rubik; lui lo prende e ci fa delle composizioni
// (righe, scacchiera, pois). Il cubo è simulato davvero (54 adesivi, mosse R L U D F B e inverse).
// Si segue la "ricetta" premendo i pulsanti delle mosse: il pulsante giusto brilla; una mossa sbagliata
// viene annullata da sola. Dopo ogni composizione Giada lo rimette a posto. 3 composizioni per vincere.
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

// ---------- disegno isometrico (facce U, F, R) ----------
const C30 = Math.cos(Math.PI / 6), S30 = 0.5;
const proj = ([x, y, z]) => [(x - z) * C30, (x + z) * S30 - y];
function cubeSVG(st, cls = "") {
  const polys = [];
  for (const s of st) {
    const ax = s.n.findIndex((v) => v !== 0);
    if (!((ax === 1 && s.n[1] > 0) || (ax === 2 && s.n[2] > 0) || (ax === 0 && s.n[0] > 0))) continue;
    const c = s.p.map((v, i) => (i === ax ? v * 1.5 : v));
    const [t1, t2] = [0, 1, 2].filter((i) => i !== ax);
    const h = 0.46;
    const corner = (a, b) => { const q = c.slice(); q[t1] += a; q[t2] += b; return proj(q); };
    const pts = [corner(-h, -h), corner(h, -h), corner(h, h), corner(-h, h)];
    const shade = ax === 1 ? 1 : ax === 2 ? 0.92 : 0.82;
    polys.push(`<polygon points="${pts.map((p) => p.map((v) => v.toFixed(3)).join(",")).join(" ")}" fill="${COLORS[s.c]}" style="filter:brightness(${shade})"/>`);
  }
  const body = [[1.5, 1.5, -1.5], [1.5, 1.5, 1.5], [-1.5, 1.5, 1.5], [-1.5, -1.5, 1.5], [1.5, -1.5, 1.5], [1.5, -1.5, -1.5]].map(proj);
  return `<svg class="${cls}" viewBox="-2.8 -3.2 5.6 6.2" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="0" cy="2.75" rx="2.1" ry=".32" fill="rgba(74,52,38,.18)"/>
    <polygon points="${body.map((p) => p.join(",")).join(" ")}" fill="#1e1e24" stroke="#1e1e24" stroke-width=".12" stroke-linejoin="round"/>
    <g stroke="#1e1e24" stroke-width=".05" stroke-linejoin="round">${polys.join("")}</g></svg>`;
}

const CSS = `
.rb-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px; }
.rb-say { min-height:2.6em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.rb-say span { background:#fff; border-radius:16px; padding:5px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; animation: rb-pop .3s cubic-bezier(.2,1.6,.4,1); }
.rb-say b { color:var(--red); }
@keyframes rb-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.rb-main { position:relative; flex:1; min-height:0; width:100%; max-width:420px; display:flex; align-items:center; justify-content:center; }
.rb-cube { height:min(100%, 250px); aspect-ratio:5.6/6.2; }
.rb-cube svg { width:100%; height:100%; display:block; overflow:visible; }
.rb-cube.twist svg { animation: rb-twist .28s ease; }
@keyframes rb-twist { 40% { transform: scale(.94) rotate(-4deg); } }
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
.rb-pad { width:100%; max-width:420px; display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; }
.rb-btn { height:48px; border:0; border-radius:14px; background:#fff; cursor:pointer; font-family:var(--font-title); font-weight:700; font-size:1.05rem; color:var(--ink);
  box-shadow:0 4px 0 var(--fc, #ccc), var(--shadow-sm); display:flex; align-items:center; justify-content:center; gap:3px; }
.rb-btn i { width:10px; height:10px; border-radius:3px; background:var(--fc); box-shadow: inset 0 0 0 1px rgba(0,0,0,.2); }
.rb-btn:active { transform: translateY(3px); box-shadow:0 1px 0 var(--fc, #ccc), var(--shadow-sm); }
.rb-btn.hint { animation: rb-hint 1s ease-in-out infinite; }
@keyframes rb-hint { 50% { box-shadow:0 4px 0 var(--fc), 0 0 0 4px #e6cc8a, 0 0 16px #e6cc8a; } }
.rb-btn:disabled { opacity:.5; animation:none; }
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
    const moves = ["U", "R", "F", "D", "L", "B"];
    const pad = [...moves.map((m) => m), ...moves.map((m) => m + "'")]
      .map((m) => `<button class="rb-btn" data-m="${m}" style="--fc:${COLORS[m[0]]}" aria-label="Mossa ${m}"><i></i>${m}</button>`).join("");
    const wrap = el(`<div class="rb-wrap">
      <div class="rb-say"></div>
      <div class="rb-main">
        <div class="rb-cube"></div>
        <div class="rb-target"><small>Composizione</small><span class="nm"></span><div class="pv"></div></div>
        <div class="rb-giada">${giadaSVG({ mood: "happy" })}</div>
      </div>
      <div class="rb-recipe"></div>
      <div class="rb-pad">${pad}</div>
      <button class="btn green rb-next">${esc(cfg.nextButton || "Un'altra →")}</button>
    </div>`);
    this.stage.appendChild(wrap);
    this.sayBox = wrap.querySelector(".rb-say");
    this.cubeEl = wrap.querySelector(".rb-cube");
    this.targetName = wrap.querySelector(".rb-target .nm");
    this.targetPv = wrap.querySelector(".rb-target .pv");
    this.giada = wrap.querySelector(".rb-giada");
    this.recipeEl = wrap.querySelector(".rb-recipe");
    this.btns = [...wrap.querySelectorAll(".rb-btn")];
    this.nextBtn = wrap.querySelector(".rb-next");
    this.btns.forEach((b) => this.listen(b, "click", () => this.press(b.dataset.m)));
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

  say(t, giada = false) { this.sayBox.innerHTML = t ? `<span>${giada ? "<b>Giada:</b> " : ""}${esc(t)}</span>` : ""; }
  drawCube() { this.cubeEl.innerHTML = cubeSVG(this.state); }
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
    this.targetPv.innerHTML = cubeSVG(tgt);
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
    const next = this.recipe[this.step];
    this.btns.forEach((b) => b.classList.toggle("hint", !this.busy && b.dataset.m === next));
  }

  press(m) {
    if (this.busy || this.won) return;
    const want = this.recipe[this.step];
    apply(this.state, m);
    this.ctx.sfx.whir?.();
    this.twist();
    if (m === want) {
      this.step++;
      this.updateRecipe();
      if (this.step >= this.recipe.length) this.patternDone();
      return;
    }
    // mossa sbagliata: si torna indietro da soli
    this.busy = true;
    this.updateRecipe();
    this.ctx.sfx.wrong();
    this.say(this.cfg.wrong || "Ops!");
    this.timeout(() => {
      apply(this.state, inverse(m));
      this.twist();
      this.busy = false;
      this.updateRecipe();
    }, 550);
  }

  twist() {
    this.drawCube();
    this.cubeEl.classList.remove("twist"); void this.cubeEl.offsetWidth; this.cubeEl.classList.add("twist");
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
