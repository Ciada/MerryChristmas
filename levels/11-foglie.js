// Livello 11 — Le foglie più belle. Passeggiata autunnale in montagna: cadono le foglie.
// Tocca solo quelle belle (rosse, arancio, dorate, intere) ed evita quelle secche o rotte.
// Ne servono 12: ogni foglia raccolta va nel mazzo in basso, che alla fine si chiude con un nastro.
import { Level } from "./base.js";
import { el, esc, pick, rand } from "../js/ui.js";

const SHAPES = {
  maple: "M30 4 L35 17 L46 11 L43 25 L56 25 L45 35 L49 46 L35 42 L31 55 L29 55 L25 42 L11 46 L15 35 L4 25 L17 25 L14 11 L25 17 Z",
  oak: "M30 4 C38 6 36 12 42 14 C48 16 42 22 46 26 C52 30 44 34 46 38 C48 44 38 44 36 50 C34 54 31 55 30 55 C29 55 26 54 24 50 C22 44 12 44 14 38 C16 34 8 30 14 26 C18 22 12 16 18 14 C24 12 22 6 30 4 Z",
  birch: "M30 4 C46 14 49 34 30 55 C11 34 14 14 30 4 Z",
};
const VEINS = {
  maple: "M30 55 L30 12 M30 34 L44 16 M30 34 L16 16 M30 40 L48 30 M30 40 L12 30",
  oak: "M30 55 L30 10 M30 22 L40 16 M30 22 L20 16 M30 32 L42 28 M30 32 L18 28 M30 42 L38 44 M30 42 L22 44",
  birch: "M30 55 L30 10 M30 22 L40 16 M30 22 L20 16 M30 34 L42 26 M30 34 L18 26 M30 44 L38 38 M30 44 L22 38",
};
const GOOD = [["#9e2a3a", "#7d1f2e"], ["#f07a2e", "#c25516"], ["#f3b93a", "#b38f4a"], ["#e8532e", "#b33a19"]];
const DRY = [["#9b7b56", "#6d5136"], ["#8a6a4a", "#5e4630"], ["#a68b6a", "#76603f"]];

let uid = 0;
function leafSVG({ shape, fill, vein, kind }) {
  const id = `lf${++uid}`;
  let defs = "", clip = "", extra = "";
  if (kind === "broken") {
    // foglia strappata: manca un pezzo frastagliato, con due buchi
    defs = `<clipPath id="${id}"><path d="M0 0 H60 V60 H36 L40 50 L32 46 L38 38 L28 34 L34 26 L24 22 L30 12 L20 8 L22 0 Z"/></clipPath>`;
    clip = `clip-path="url(#${id})"`;
    extra = `<circle cx="40" cy="22" r="3.5" fill="rgba(60,40,30,.55)"/><circle cx="44" cy="34" r="2.6" fill="rgba(60,40,30,.55)"/>`;
  } else if (kind === "dry") {
    extra = `<circle cx="22" cy="24" r="3" fill="rgba(50,35,20,.45)"/><circle cx="38" cy="36" r="4" fill="rgba(50,35,20,.45)"/><circle cx="30" cy="16" r="2" fill="rgba(50,35,20,.45)"/>
      <path d="M18 40 L26 34 L22 30 M40 20 L34 26" stroke="rgba(40,25,15,.6)" stroke-width="1.5" fill="none"/>`;
  }
  return `<svg viewBox="0 0 60 64" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>
    <g ${clip}>
      <path d="M30 54 L30 63" stroke="${vein}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="${SHAPES[shape]}" fill="${fill}" stroke="${vein}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="${VEINS[shape]}" stroke="${vein}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/>
      ${kind === "good" ? `<path d="M22 14 Q26 10 30 9" stroke="rgba(255,255,255,.6)" stroke-width="2" fill="none" stroke-linecap="round"/>` : ""}
      ${extra}
    </g></svg>`;
}

const SCENE = `<svg class="fg-bg" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="fgsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0f0"/><stop offset=".55" stop-color="#ffe2b8"/><stop offset="1" stop-color="#ffd09a"/></linearGradient></defs>
  <rect width="400" height="600" fill="url(#fgsky)"/>
  <circle cx="320" cy="110" r="30" fill="#fff3c4" opacity=".9"/>
  <path d="M0 330 L70 230 L120 290 L190 190 L260 280 L320 220 L400 300 L400 600 L0 600 Z" fill="#b9a8c9"/>
  <path d="M175 210 L190 190 L206 212 L196 208 L190 216 L183 207 Z M308 236 L320 220 L333 238 L322 234 Z" fill="#fff"/>
  <path d="M0 400 C80 360 160 380 240 370 C320 360 360 350 400 360 L400 600 L0 600 Z" fill="#d9a05b"/>
  <g fill="#e07a2e"><path d="M40 400 l18 -60 l18 60 Z"/><path d="M90 392 l14 -48 l14 48 Z"/><path d="M300 380 l18 -62 l18 62 Z"/><path d="M350 386 l14 -50 l14 50 Z"/></g>
  <g fill="#f3b93a"><path d="M66 404 l12 -42 l12 42 Z"/><path d="M330 392 l12 -44 l12 44 Z"/><path d="M250 384 l12 -40 l12 40 Z"/></g>
  <path d="M0 470 C100 440 200 460 280 452 C340 446 380 440 400 444 L400 600 L0 600 Z" fill="#c98a4a"/>
  <g fill="#9e2a3a" opacity=".7"><ellipse cx="60" cy="520" rx="6" ry="3"/><ellipse cx="150" cy="540" rx="5" ry="3"/><ellipse cx="300" cy="510" rx="6" ry="3"/><ellipse cx="350" cy="560" rx="5" ry="3"/></g>
  <g fill="#f3b93a" opacity=".8"><ellipse cx="100" cy="500" rx="5" ry="3"/><ellipse cx="230" cy="560" rx="6" ry="3"/><ellipse cx="270" cy="530" rx="5" ry="2.5"/></g>
</svg>`;

const CSS = `
.fg-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px; }
.fg-say { min-height:2.4em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.fg-say span { background:#fff; border-radius:16px; padding:5px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; animation: fg-pop .3s cubic-bezier(.2,1.6,.4,1); }
.fg-say b { color:var(--red); }
@keyframes fg-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.fg-scene { position:relative; flex:1; min-height:0; width:100%; max-width:440px; border-radius:20px; overflow:hidden; box-shadow:var(--shadow); touch-action:none; }
.fg-bg { position:absolute; inset:0; width:100%; height:100%; }
.fg-leaf { position:absolute; left:0; top:0; width:64px; height:68px; margin:-34px 0 0 -32px; cursor:pointer; touch-action:none; will-change: transform; z-index:2; }
.fg-leaf svg { width:100%; height:100%; display:block; pointer-events:none; filter: drop-shadow(0 3px 2px rgba(80,40,10,.25)); }
.fg-leaf.gone { pointer-events:none; }
.fg-leaf.crumble svg { animation: fg-crumble .5s ease-in forwards; }
@keyframes fg-crumble { 30% { transform: scale(1.1) rotate(10deg); } 100% { transform: scale(.3) rotate(-40deg); opacity:0; filter: blur(2px); } }
.fg-spark { position:absolute; z-index:5; pointer-events:none; font-size:1.3rem; transform:translate(-50%,-50%); animation: fg-spark .7s ease-out forwards; }
@keyframes fg-spark { from { opacity:1; transform:translate(-50%,-50%) scale(.5); } to { opacity:0; transform:translate(-50%,-120%) scale(1.4); } }
.fg-bouquet { position:absolute; left:50%; bottom:6px; width:150px; height:150px; transform:translateX(-50%); z-index:3; pointer-events:none;
  transform-origin:50% 100%; transition: transform .8s cubic-bezier(.3,1.4,.5,1), bottom .8s; }
.fg-bouquet.done { transform: translateX(-50%) scale(1.7); bottom: 28%; }
.fg-bouquet .slot { position:absolute; left:50%; bottom:28px; width:46px; height:0; transform-origin:0 0; }
.fg-bouquet .slot .lf { position:absolute; left:-23px; bottom:0; width:46px; height:50px; transform-origin:50% 100%; animation: fg-in .4s cubic-bezier(.2,1.6,.4,1); }
.fg-bouquet .slot .lf svg { width:100%; height:100%; display:block; }
.fg-bouquet .slot .stem { position:absolute; left:-1.2px; bottom:0; width:2.4px; height:32px; background:#6d4a31; }
.fg-bouquet .stems { position:absolute; left:50%; bottom:0; width:30px; height:30px; transform:translateX(-50%); opacity:0; transition: opacity .3s; }
.fg-bouquet.has .stems { opacity:1; }
@keyframes fg-in { from { transform: scale(.3); } to { transform: none; } }
.fg-bouquet .ribbon { position:absolute; left:50%; bottom:12px; transform:translateX(-50%); width:44px; height:36px; opacity:.35; transition: opacity .4s; }
.fg-bouquet.done .ribbon { opacity:1; }
.fg-fly { position:absolute; z-index:6; width:52px; height:56px; margin:-28px 0 0 -26px; pointer-events:none;
  transition: left .5s cubic-bezier(.4,0,.6,1), top .5s cubic-bezier(.3,-0.4,.7,1), transform .5s; }
.fg-fly svg { width:100%; height:100%; display:block; }
`;

export default class Foglie extends Level {
  build() {
    const cfg = this.ctx.content.foglie || {};
    this.cfg = cfg;
    this.need = cfg.need ?? 12;
    this.count = 0;
    this.leaves = [];
    this.playing = false;
    this.spawnT = 0;
    this.goodStreak = 0;

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="fg-wrap">
      <div class="fg-say"></div>
      <div class="fg-scene">${SCENE}
        <div class="fg-bouquet">
          <svg class="stems" viewBox="0 0 30 30"><path d="M15 0 L9 30 M15 0 L13 30 M15 0 L17 30 M15 0 L21 30" stroke="#6d4a31" stroke-width="2.4" stroke-linecap="round"/></svg>
          <svg class="ribbon" viewBox="0 0 44 36"><path d="M22 18 C12 4 2 6 4 16 C6 26 16 24 22 18 Z M22 18 C32 4 42 6 40 16 C38 26 28 24 22 18 Z" fill="#9e2a3a"/>
            <path d="M20 20 L12 36 L18 33 L21 36 L23 21 Z M24 20 L32 36 L26 33 L23 36 L21 21 Z" fill="#7d1f2e"/><circle cx="22" cy="18" r="5" fill="#7d1f2e"/></svg>
        </div>
      </div>
    </div>`);
    this.stage.appendChild(wrap);
    this.sayBox = wrap.querySelector(".fg-say");
    this.scene = wrap.querySelector(".fg-scene");
    this.bouquet = wrap.querySelector(".fg-bouquet");
    this.ribbon = this.bouquet.querySelector(".ribbon");
    this.loop((dt) => this.tick(dt));
    this.updateHud();
  }

  start() { this.playing = true; this.say(this.cfg.start); }

  say(t) { this.sayBox.innerHTML = t ? `<span><b>Giada:</b> ${esc(t)}</span>` : ""; }
  updateHud() { this.hud(`🍂 Foglie belle: ${this.count}/${this.need}`); }

  spawn() {
    const W = this.scene.clientWidth;
    // dopo tante belle di fila arriva una secca, e viceversa: mix vario ma mai troppo difficile
    const good = this.goodStreak >= 3 ? false : this.goodStreak <= -2 ? true : Math.random() < 0.6;
    this.goodStreak = good ? Math.max(1, this.goodStreak + 1) : Math.min(-1, this.goodStreak - 1);
    const shape = pick(["maple", "maple", "oak", "birch"]);
    let kind = "good", c = pick(GOOD);
    if (!good) { kind = Math.random() < 0.6 ? "dry" : "broken"; c = kind === "dry" ? pick(DRY) : pick(DRY); }
    const n = el(`<div class="fg-leaf" role="button" aria-label="foglia">${leafSVG({ shape, fill: c[0], vein: c[1], kind })}</div>`);
    const leaf = {
      el: n, good, shape, color: c, kind,
      x: rand(40, W - 40), y: -40, vy: rand(62, 92), amp: rand(18, 38), freq: rand(1.2, 2.2), ph: rand(0, 6),
      rot: rand(-40, 40), vr: rand(-60, 60), t: 0, alive: true,
    };
    n.addEventListener("pointerdown", (e) => { e.preventDefault(); this.tap(leaf); });
    this.scene.appendChild(n);
    this.leaves.push(leaf);
  }

  tick(dt) {
    if (!this.scene.clientWidth) return;
    if (this.playing) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) { this.spawn(); this.spawnT = rand(0.55, 0.85); }
    }
    const H = this.scene.clientHeight;
    for (const l of this.leaves) {
      if (!l.alive) continue;
      l.t += dt;
      l.y += l.vy * dt;
      l.rot += l.vr * dt;
      const x = l.x + Math.sin(l.t * l.freq + l.ph) * l.amp;
      const tilt = Math.cos(l.t * l.freq + l.ph) * 25;
      l.cx = x; l.cy = l.y;
      l.el.style.transform = `translate(${x.toFixed(1)}px, ${l.y.toFixed(1)}px) rotate(${(l.rot + tilt).toFixed(1)}deg)`;
      if (l.y > H + 50) { l.alive = false; l.el.remove(); }
    }
    this.leaves = this.leaves.filter((l) => l.alive || l.el.isConnected);
  }

  tap(l) {
    if (!l.alive || !this.playing) return;
    l.alive = false;
    l.el.classList.add("gone");
    if (!l.good) {
      this.ctx.sfx.crunch();
      l.el.classList.add("crumble");
      this.say(pick(this.cfg.bad || ["Secca!"]));
      this.timeout(() => l.el.remove(), 520);
      return;
    }
    this.ctx.sfx.good();
    this.spark(l.cx, l.cy);
    l.el.remove();
    this.flyToBouquet(l);
    this.count++;
    this.updateHud();
    if (this.count < this.need) this.say(pick(this.cfg.good || ["Bella!"]));
    else this.finish();
  }

  spark(x, y) {
    const s = el(`<div class="fg-spark" style="left:${x}px;top:${y}px">✨</div>`);
    this.scene.appendChild(s);
    this.timeout(() => s.remove(), 720);
  }

  flyToBouquet(l) {
    const i = this.count; // posizione nel mazzo (0..need-1)
    const f = el(`<div class="fg-fly">${leafSVG({ shape: l.shape, fill: l.color[0], vein: l.color[1], kind: "good" })}</div>`);
    f.style.left = `${l.cx}px`; f.style.top = `${l.cy}px`;
    this.scene.appendChild(f);
    const b = this.bouquet.getBoundingClientRect(), s = this.scene.getBoundingClientRect();
    void f.offsetWidth;
    f.style.left = `${b.left + b.width / 2 - s.left}px`;
    f.style.top = `${b.top + b.height * 0.4 - s.top}px`;
    f.style.transform = "scale(.7)";
    this.timeout(() => {
      f.remove();
      const ang = -70 + (i * 140) / Math.max(1, this.need - 1) + (i % 2 ? 4 : -4);
      const len = i % 3 === 0 ? 1.08 : i % 3 === 1 ? 0.94 : 1;
      const slot = el(`<div class="slot" style="transform: rotate(${ang}deg) scale(${len})"><span class="stem"></span><div class="lf">${leafSVG({ shape: l.shape, fill: l.color[0], vein: l.color[1], kind: "good" })}</div></div>`);
      slot.querySelector(".lf").style.bottom = "28px";
      this.bouquet.insertBefore(slot, this.ribbon);
      this.bouquet.classList.add("has");
    }, 500);
  }

  finish() {
    this.playing = false;
    for (const l of this.leaves) if (l.alive) { l.alive = false; l.el.style.transition = "opacity .4s"; l.el.style.opacity = "0"; }
    this.timeout(() => {
      this.bouquet.classList.add("done");
      this.ctx.sfx.chime();
      this.say(this.cfg.win || "Che bel mazzo!");
      this.hud(`🍂 ${this.need}/${this.need} · che mazzo!`);
    }, 650);
    this.timeout(() => this.onWin(), 2400);
  }
}
