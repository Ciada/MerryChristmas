// Livello 1 — Boop! Tocca il nasino 10 volte. Il naso si sposta (sempre di più).
import { Level } from "./base.js";
import { el, pick, rand } from "../js/ui.js";
import { PAL } from "../js/characters.js";

const CSS = `
.boop-wrap { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; overflow:hidden; }
.boop-face { width:min(96%, 440px); max-height:92%; touch-action:none; cursor:pointer; }
.boop-face .squash { transform-box: fill-box; transform-origin: center; transition: transform .14s cubic-bezier(.3,1.6,.5,1); }
.boop-face .squash.hit { transform: scale(1.35, .62); transition-duration: .06s; }
.boop-face .cheek { transition: opacity .5s ease; }
.boop-face.wiggle { animation: boop-wiggle .4s ease; }
@keyframes boop-wiggle { 0%,100%{transform:rotate(0)} 30%{transform:rotate(-3deg)} 70%{transform:rotate(3deg)} }
.boop-word {
  position:absolute; pointer-events:none; font-family:var(--font-title); font-weight:700;
  color:var(--red); font-size:2.4rem; -webkit-text-stroke: 2px #fff; paint-order: stroke fill;
  text-shadow: 0 3px 0 rgba(122,31,43,.25); white-space:nowrap;
  animation: boop-pop .9s cubic-bezier(.2,1.4,.4,1) forwards;
}
@keyframes boop-pop {
  0% { opacity:0; transform: translate(-50%,-50%) scale(.3) rotate(var(--r)); }
  25% { opacity:1; transform: translate(-50%,-120%) scale(1.15) rotate(var(--r)); }
  100% { opacity:0; transform: translate(-50%,-230%) scale(1) rotate(var(--r)); }
}
.boop-heart { position:absolute; pointer-events:none; font-size:1.4rem; animation: boop-heart 1.1s ease-out forwards; }
@keyframes boop-heart { from { opacity:1; transform: translate(-50%,-50%) scale(.6);} to { opacity:0; transform: translate(calc(-50% + var(--dx)), calc(-50% - 90px)) scale(1.2);} }
.boop-hint { position:absolute; left:50%; bottom:6%; transform:translateX(-50%); font-family:var(--font-title);
  color:var(--ink-soft); font-size:1rem; white-space:nowrap; }
`;

const NOSE_HOME = { x: 150, y: 222 };
const NOSE_AREA = { x0: 112, x1: 188, y0: 210, y1: 234 };

// Ritratto ispirato all'illustrazione di riferimento: viso ovale, capelli neri spettinati con ciuffo di lato,
// sopracciglia folte, occhiali bordeaux, nasino a punta, camicia azzurra con colletto.
function faceSVG() {
  const P = PAL;
  const hair = P.luiHair, hairHi = "#3d3432";
  return `<svg class="boop-face" viewBox="0 0 300 360" xmlns="http://www.w3.org/2000/svg" aria-label="il suo faccino">
  <!-- camicia con colletto -->
  <path d="M26 360 C32 318 86 300 150 300 C214 300 268 318 274 360 Z" fill="${P.shirt}"/>
  <path d="M150 322 L150 360" stroke="${P.shirtShade}" stroke-width="3"/>
  <circle cx="157" cy="342" r="2.6" fill="${P.shirtShade}"/>
  <!-- collo -->
  <path d="M132 262 L168 262 L170 306 Q150 318 130 306 Z" fill="${P.skinShade}"/>
  <path d="M126 294 L150 322 L138 338 L112 304 Z" fill="#c4d8e4" stroke="${P.shirtShade}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M174 294 L150 322 L162 338 L188 304 Z" fill="#c4d8e4" stroke="${P.shirtShade}" stroke-width="2.5" stroke-linejoin="round"/>
  <!-- orecchie -->
  <ellipse cx="64" cy="196" rx="14" ry="22" fill="${P.skin}"/>
  <ellipse cx="236" cy="196" rx="14" ry="22" fill="${P.skin}"/>
  <path d="M60 186 q6 10 0 20 M240 186 q-6 10 0 20" stroke="${P.skinShade}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <!-- viso ovale, mento più stretto -->
  <path d="M150 64 C206 64 238 100 238 168 C238 230 214 276 150 288 C86 276 62 230 62 168 C62 100 94 64 150 64 Z" fill="${P.skin}"/>
  <!-- capelli: volume in alto con ciocche a punta, ciuffo spazzolato verso sinistra -->
  <path d="M60 174 C52 140 54 106 70 84 L68 70 L86 70 C90 58 100 50 112 45 L106 30 L126 40
           C136 34 150 32 162 34 L168 18 L180 37 C196 40 211 47 222 59 L234 58 L234 74
           C244 94 247 132 240 170 C236 150 230 138 222 128 L217 142 C210 124 198 113 184 109
           L178 126 C168 112 152 106 136 108 C120 110 106 118 96 130 L88 122 C78 136 66 152 60 174 Z" fill="${hair}"/>
  <path d="M96 80 q36 -22 82 -16 M110 96 q34 -14 72 -6 M190 66 q20 10 32 32 M80 104 q8 -12 20 -18" stroke="${hairHi}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>
  <!-- sopracciglia folte -->
  <path class="brow" d="M90 130 q20 -8 42 -3 M168 127 q22 -5 42 3" stroke="${hair}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <!-- guance -->
  <circle class="cheek" cx="94" cy="234" r="19" fill="${P.cheek}" opacity=".45"/>
  <circle class="cheek" cx="206" cy="234" r="19" fill="${P.cheek}" opacity=".45"/>
  <!-- occhi aperti -->
  <g class="eyes-open">
    <circle cx="108" cy="170" r="19" fill="#fff"/>
    <circle cx="192" cy="170" r="19" fill="#fff"/>
    <g class="pupil" data-cx="108" data-cy="170"><circle r="14" fill="#1d1918"/><circle cx="5" cy="-5" r="4.5" fill="#fff"/><circle cx="-4" cy="5" r="1.8" fill="#fff" opacity=".7"/></g>
    <g class="pupil" data-cx="192" data-cy="170"><circle r="14" fill="#1d1918"/><circle cx="5" cy="-5" r="4.5" fill="#fff"/><circle cx="-4" cy="5" r="1.8" fill="#fff" opacity=".7"/></g>
  </g>
  <!-- occhi felici ^^ -->
  <g class="eyes-happy" style="display:none" stroke="#1d1918" stroke-width="6" fill="none" stroke-linecap="round">
    <path d="M92 174 q16 -20 32 0"/><path d="M176 174 q16 -20 32 0"/>
  </g>
  <!-- occhiali blu: dritti sopra, più tondi sotto -->
  <g fill="none" stroke="${P.glasses}" stroke-width="6" stroke-linejoin="round">
    <path d="M82 140 H132 Q146 140 146 154 V170 C146 192 133 203 114 203 H100 C81 203 68 192 68 170 V154 Q68 140 82 140 Z"/>
    <path d="M168 140 H218 Q232 140 232 154 V170 C232 192 219 203 200 203 H186 C167 203 154 192 154 170 V154 Q154 140 168 140 Z"/>
    <path d="M146 162 q4 -6 8 0"/>
    <path d="M69 160 L52 156 M231 160 L248 156" stroke-linecap="round"/>
  </g>
  <path d="M76 150 q10 -6 22 -6 M162 150 q10 -6 22 -6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>
  <!-- bocca -->
  <path class="mouth-smile" d="M136 256 q14 11 28 0" stroke="${P.ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <ellipse class="mouth-o" cx="150" cy="259" rx="8" ry="10" fill="#8a3b36" stroke="${P.ink}" stroke-width="3" style="display:none"/>
  <!-- NASO (si sposta): tondo -->
  <g class="nose" transform="translate(${NOSE_HOME.x} ${NOSE_HOME.y})">
    <g class="squash">
      <circle r="34" fill="transparent"/>
      <ellipse cx="1" cy="2" rx="13" ry="11.5" fill="#e3a98a"/>
      <ellipse cx="0" cy="0" rx="12" ry="10.5" fill="${P.skinShade}"/>
      <ellipse cx="-4" cy="-3.5" rx="4.5" ry="3" fill="#fff" opacity=".55"/>
    </g>
  </g>
</svg>`;
}

export default class Boop extends Level {
  build() {
    const cfg = this.ctx.content.boop || {};
    this.target = cfg.target || 10;
    this.words = cfg.reactions?.length ? cfg.reactions : ["boop!"];
    this.count = 0;
    this.misses = 0;
    this.nose = { ...NOSE_HOME };
    this.goal = { ...NOSE_HOME };
    this.t = 0;

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    this.wrap = el(`<div class="boop-wrap">${faceSVG()}<div class="boop-hint">tocca il nasino 👆</div></div>`);
    this.stage.appendChild(this.wrap);
    this.svg = this.wrap.querySelector("svg");
    this.noseG = this.svg.querySelector(".nose");
    this.squash = this.svg.querySelector(".squash");
    this.pupils = [...this.svg.querySelectorAll(".pupil")];
    this.cheeks = [...this.svg.querySelectorAll(".cheek")];
    this.hint = this.wrap.querySelector(".boop-hint");
    this.updateHud();

    this.listen(this.svg, "pointerdown", (e) => this.onTap(e));
    this.listen(window, "keydown", (e) => {
      if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); this.boop(); }
    });

    // movimento continuo: il naso va verso il suo obiettivo e "balla" un po'
    this.loop((dt) => {
      this.t += dt;
      const lively = this.count / this.target; // 0 → 1
      const amp = 2 + lively * 12;
      const k = 1 - Math.pow(0.001, dt);       // smorzamento indipendente dal framerate
      this.nose.x += (this.goal.x - this.nose.x) * k * 0.9;
      this.nose.y += (this.goal.y - this.nose.y) * k * 0.9;
      const x = this.nose.x + Math.sin(this.t * (2 + lively * 2.5)) * amp;
      const y = this.nose.y + Math.cos(this.t * (1.6 + lively * 2)) * amp * 0.5;
      this.cur = { x, y };
      this.noseG.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      // gli occhi guardano il naso
      for (const p of this.pupils) {
        const cx = +p.dataset.cx, cy = +p.dataset.cy;
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1;
        p.setAttribute("transform", `translate(${(cx + (dx / d) * 4).toFixed(1)} ${(cy + (dy / d) * 4).toFixed(1)})`);
      }
    });
  }

  toSvg(e) {
    const pt = this.svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(this.svg.getScreenCTM().inverse());
  }

  onTap(e) {
    if (this.won || this.count >= this.target) return;
    const p = this.toSvg(e);
    const c = this.cur || this.nose;
    if (Math.hypot(p.x - c.x, p.y - c.y) <= 36) {
      this.boop();
    } else {
      this.misses++;
      this.svg.classList.remove("wiggle"); void this.svg.getBoundingClientRect(); this.svg.classList.add("wiggle");
      if (this.misses % 3 === 0) this.hint.textContent = "il nasino è in mezzo! 👃";
    }
  }

  boop() {
    if (this.won || this.count >= this.target) return;
    this.count++;
    this.ctx.sfx.boop();
    if (navigator.vibrate) try { navigator.vibrate(15); } catch {}
    this.hint.textContent = "";

    // naso schiacciato
    this.squash.classList.add("hit");
    this.timeout(() => this.squash.classList.remove("hit"), 110);
    // occhi felici + bocca a "o"
    this.face(true);
    this.timeout(() => this.face(false), 380);
    // guance rosse
    this.cheeks.forEach((c) => c.setAttribute("opacity", "1"));
    this.timeout(() => this.cheeks.forEach((c) => c.setAttribute("opacity", ".45")), 500);

    this.popWord();
    this.updateHud();

    if (this.count >= this.target) {
      this.face(true);
      this.cheeks.forEach((c) => c.setAttribute("opacity", "1"));
      for (let i = 0; i < 8; i++) this.timeout(() => this.heart(), i * 90);
      this.timeout(() => this.onWin(), 700);
      return;
    }
    // nuova posizione del naso: più si va avanti, più si allontana
    const lively = this.count / this.target;
    const rx = (NOSE_AREA.x1 - NOSE_AREA.x0) / 2, ry = (NOSE_AREA.y1 - NOSE_AREA.y0) / 2;
    const cx = (NOSE_AREA.x0 + NOSE_AREA.x1) / 2, cy = (NOSE_AREA.y0 + NOSE_AREA.y1) / 2;
    const a = rand(0, Math.PI * 2);
    const r = 0.35 + lively * 0.65;
    this.goal = { x: cx + Math.cos(a) * rx * r, y: cy + Math.sin(a) * ry * r };
  }

  face(happy) {
    this.svg.querySelector(".eyes-open").style.display = happy ? "none" : "";
    this.svg.querySelector(".eyes-happy").style.display = happy ? "" : "none";
    this.svg.querySelector(".mouth-smile").style.display = happy ? "none" : "";
    this.svg.querySelector(".mouth-o").style.display = happy ? "" : "none";
  }

  screenPos() {
    const c = this.cur || this.nose;
    const pt = this.svg.createSVGPoint(); pt.x = c.x; pt.y = c.y;
    const s = pt.matrixTransform(this.svg.getScreenCTM());
    const r = this.stage.getBoundingClientRect();
    return { x: s.x - r.left, y: s.y - r.top };
  }

  popWord() {
    const { x, y } = this.screenPos();
    const big = this.count === this.target;
    const w = el(`<div class="boop-word" style="left:${x}px;top:${y}px;--r:${rand(-14, 14).toFixed(0)}deg">${big ? "BOOOOP! ❤" : pick(this.words)}</div>`);
    if (big) w.style.fontSize = "3rem";
    this.stage.appendChild(w);
    this.timeout(() => w.remove(), 950);
  }

  heart() {
    const { x, y } = this.screenPos();
    const h = el(`<div class="boop-heart" style="left:${x + rand(-30, 30)}px;top:${y}px;--dx:${rand(-60, 60).toFixed(0)}px">${pick(["❤️", "💕", "💗"])}</div>`);
    this.stage.appendChild(h);
    this.timeout(() => h.remove(), 1150);
  }

  updateHud() { this.hud(`👃 Boop: ${this.count}/${this.target}`); }
}
