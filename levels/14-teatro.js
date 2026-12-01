// Livello 14 — A teatro. Platea buia, sipario, noi due seduti vicini (visti da dietro).
// Giada si addormenta e la testa cerca un appoggio che si sposta piano: lui trascina per muovere la spalla
// sotto la sua testa (il puntino dorato indica dove vuole appoggiarsi). Se resta senza appoggio troppo a lungo,
// la testa cade: Giada si sveglia di colpo ("Non stavo dormendo!") e poi si riaddormenta.
// Lo spettacolo va avanti solo mentre la testa è appoggiata (~16 s): senza appoggio si ferma, la testa ciondola,
// e se cade Giada si sveglia e si perde un pezzo di spettacolo. Poi si chiude il sipario.
import { Level } from "./base.js";
import { el, esc, pick, rand } from "../js/ui.js";
import { PAL } from "../js/characters.js";

const TOL = 0.15;          // quanto può essere lontana la spalla dal punto giusto
const FALL_AFTER = 1.4;    // secondi senza appoggio prima che la testa cada
const lerp = (a, b, k) => a + (b - a) * k;
const shoulderX = (s) => lerp(-40, 22, s); // spostamento di lui (px nel disegno) per s in 0..1

const SVG = `<svg class="tt-svg" viewBox="0 0 360 520" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="tt-spot" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
    <linearGradient id="tt-vel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5e1422"/><stop offset=".5" stop-color="#9e2a3a"/><stop offset="1" stop-color="#5e1422"/></linearGradient>
  </defs>
  <rect width="360" height="520" fill="#24101a"/>
  <!-- palco -->
  <rect x="18" y="26" width="324" height="170" fill="#1b1230"/>
  <path d="M120 26 L60 196 L300 196 L240 26 Z" fill="url(#tt-spot)"/>
  <rect x="18" y="186" width="324" height="16" fill="#8a5a36"/>
  <g class="tt-actors">
    <g transform="translate(140 186)"><ellipse cx="0" cy="-58" rx="11" ry="12" fill="#0d0814"/><path d="M-14 0 L-12 -44 Q0 -50 12 -44 L14 0 Z" fill="#0d0814"/><path d="M12 -40 L28 -54" stroke="#0d0814" stroke-width="6" stroke-linecap="round"/></g>
    <g transform="translate(222 186)"><ellipse cx="0" cy="-62" rx="11" ry="12" fill="#0d0814"/><path d="M-18 0 L-12 -48 Q0 -54 12 -48 L18 0 Z" fill="#0d0814"/><path d="M-12 -44 L-28 -30" stroke="#0d0814" stroke-width="6" stroke-linecap="round"/></g>
  </g>
  <!-- sipario -->
  <g class="tt-curtain-l"><path d="M8 18 L186 18 L186 202 Q150 196 120 202 Q90 196 60 202 Q30 196 8 202 Z" fill="url(#tt-vel)"/>
    <path d="M40 22 V200 M80 22 V200 M120 22 V200 M160 22 V200" stroke="rgba(0,0,0,.25)" stroke-width="3"/></g>
  <g class="tt-curtain-r"><path d="M174 18 L352 18 L352 202 Q322 196 292 202 Q262 196 232 202 Q202 196 174 202 Z" fill="url(#tt-vel)"/>
    <path d="M200 22 V200 M240 22 V200 M280 22 V200 M320 22 V200" stroke="rgba(0,0,0,.25)" stroke-width="3"/></g>
  <path d="M8 8 H352 V36 Q330 46 300 36 Q270 46 240 36 Q210 46 180 36 Q150 46 120 36 Q90 46 60 36 Q30 46 8 36 Z" fill="#7d1f2e"/>
  <path d="M8 8 H352 V14 H8 Z" fill="#e6cc8a"/>
  <!-- platea davanti a noi -->
  <g fill="#160a10">
    <ellipse cx="30" cy="250" rx="20" ry="22"/><ellipse cx="80" cy="246" rx="19" ry="21"/><ellipse cx="132" cy="252" rx="20" ry="22"/><ellipse cx="184" cy="246" rx="18" ry="21"/>
    <ellipse cx="234" cy="252" rx="20" ry="22"/><ellipse cx="286" cy="246" rx="19" ry="21"/><ellipse cx="336" cy="250" rx="20" ry="22"/>
    <rect x="0" y="262" width="360" height="40" rx="8" fill="#3a1420"/>
  </g>
  <!-- noi due, visti da dietro -->
  <g class="tt-giada">
    <path d="M78 520 L80 432 Q82 398 130 394 Q178 398 180 432 L182 520 Z" fill="${PAL.dress}"/>
    <g fill="${PAL.dressDot}" opacity=".8"><circle cx="100" cy="440" r="2.5"/><circle cx="150" cy="430" r="2.5"/><circle cx="125" cy="470" r="2.5"/><circle cx="165" cy="465" r="2.5"/><circle cx="95" cy="480" r="2.5"/></g>
    <rect x="121" y="370" width="18" height="30" rx="6" fill="${PAL.skinShade}"/>
    <g class="tt-head">
      <ellipse cx="96" cy="342" rx="6" ry="9" fill="${PAL.skin}"/><ellipse cx="164" cy="342" rx="6" ry="9" fill="${PAL.skin}"/>
      <path d="M92 336 C88 290 112 280 130 280 C150 280 172 290 168 336 C172 380 176 420 168 446 Q130 456 92 446 C84 420 88 380 92 336 Z" fill="${PAL.giadaHair}"/>
      <path d="M130 284 C118 300 112 340 110 440 M130 284 C142 300 150 340 152 440" stroke="${PAL.giadaHairHi}" stroke-width="2.5" fill="none" opacity=".6"/>
    </g>
  </g>
  <g class="tt-lui">
    <path d="M196 520 L196 434 Q198 398 252 396 Q306 398 308 434 L308 520 Z" fill="${PAL.shirt}"/>
    <path d="M252 400 L252 520" stroke="${PAL.shirtShade}" stroke-width="2"/>
    <path d="M232 398 Q252 410 272 398" stroke="${PAL.shirtShade}" stroke-width="5" fill="none"/>
    <rect x="243" y="368" width="18" height="32" rx="6" fill="${PAL.skinShade}"/>
    <ellipse cx="220" cy="340" rx="6" ry="9" fill="${PAL.skin}"/><ellipse cx="284" cy="340" rx="6" ry="9" fill="${PAL.skin}"/>
    <path d="M214 334 L224 334 M280 334 L290 334" stroke="${PAL.glasses}" stroke-width="3" stroke-linecap="round"/>
    <path d="M218 340 C212 300 232 286 252 286 C272 286 292 300 286 340 C286 356 278 366 252 368 C226 366 218 356 218 340 Z" fill="${PAL.luiHair}"/>
    <path d="M236 290 l-4 -10 l10 6 M252 286 l2 -10 l6 9 M268 290 l8 -8 l-2 10" fill="${PAL.luiHair}" stroke="${PAL.luiHair}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse class="tt-target" cx="206" cy="398" rx="14" ry="7" fill="#e6cc8a"/>
  </g>
  <!-- schienali delle poltrone -->
  <path d="M70 470 Q70 452 90 452 L170 452 Q190 452 190 470 L190 520 L70 520 Z" fill="#7d1f2e"/>
  <path d="M190 470 Q190 452 210 452 L294 452 Q314 452 314 470 L314 520 L190 520 Z" fill="#7d1f2e"/>
  <path d="M78 462 H182 M198 462 H306" stroke="rgba(255,255,255,.15)" stroke-width="3"/>
</svg>`;

const CSS = `
.tt-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px; }
.tt-say { min-height:2.4em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.tt-say span { background:#fff; border-radius:16px; padding:5px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; animation: tt-pop .3s cubic-bezier(.2,1.6,.4,1); }
.tt-say b { color:var(--red); }
@keyframes tt-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.tt-scene { position:relative; flex:1; min-height:0; width:100%; max-width:440px; border-radius:20px; overflow:hidden; box-shadow:var(--shadow); touch-action:none; cursor:ew-resize; background:#24101a; }
.tt-svg { position:absolute; inset:0; width:100%; height:100%; display:block; }
.tt-actors { animation: tt-act 3s ease-in-out infinite; transform-box: view-box; }
@keyframes tt-act { 50% { transform: translateX(10px); } }
.tt-curtain-l, .tt-curtain-r { transition: transform 1.6s cubic-bezier(.5,0,.3,1); transform-box: view-box; }
.tt-curtain-l { transform: translateX(-150px); } .tt-curtain-r { transform: translateX(150px); }
.tt-scene.closed .tt-curtain-l, .tt-scene.closed .tt-curtain-r { transform: none; }
.tt-target { opacity:.0; transition: opacity .3s; filter: blur(3px); }
.tt-scene.sleeping .tt-target { opacity:.75; animation: tt-glow 1.2s ease-in-out infinite; }
@keyframes tt-glow { 50% { opacity:.35; } }
.tt-zz { position:absolute; z-index:3; pointer-events:none; font-family:var(--font-title); font-weight:700; color:#bfd2ff; font-size:1.3rem;
  animation: tt-zz 2s ease-out forwards; }
@keyframes tt-zz { from { opacity:0; transform: translate(0,0) scale(.6); } 20% { opacity:1; } to { opacity:0; transform: translate(26px,-60px) scale(1.3); } }
.tt-heart { position:absolute; z-index:3; pointer-events:none; font-size:1.1rem; animation: tt-zz 1.6s ease-out forwards; }
.tt-bubble { position:absolute; z-index:4; transform:translate(-50%,-100%); white-space:nowrap; pointer-events:none;
  background:#fff; border:3px solid var(--ink); border-radius:16px; padding:5px 12px; font-family:var(--font-title); font-weight:700; font-size:1.05rem; color:var(--red);
  animation: tt-bub .3s cubic-bezier(.2,1.6,.4,1); }
@keyframes tt-bub { from { transform:translate(-50%,-100%) scale(.4); opacity:0 } to { transform:translate(-50%,-100%); opacity:1 } }
.tt-bar { width:100%; max-width:440px; display:flex; align-items:center; gap:10px; font-family:var(--font-title); font-weight:700; font-size:.9rem; color:var(--ink); }
.tt-bar .track { flex:1; height:16px; border-radius:999px; background:#fff; box-shadow: inset 0 2px 3px rgba(0,0,0,.12), var(--shadow-sm); overflow:hidden; }
.tt-bar .track i { display:block; height:100%; width:0; border-radius:999px; background: linear-gradient(90deg, #d9bc76, #9e2a3a); transition: width .2s linear; }
.tt-bar .state { min-width:4.6em; text-align:right; }
/* appoggiata: luce calda su di noi, barra che avanza */
.tt-warm { position:absolute; inset:0; pointer-events:none; opacity:0; transition: opacity .5s;
  background: radial-gradient(ellipse 60% 40% at 50% 78%, rgba(255,214,150,.38), rgba(255,214,150,0) 70%); }
.tt-scene.rest .tt-warm { opacity:1; }
/* scivola: la scena si fa fredda, bordo rosso che pulsa, barra ferma */
.tt-cold { position:absolute; inset:0; pointer-events:none; opacity:0; transition: opacity .25s; border-radius:20px;
  box-shadow: inset 0 0 0 4px rgba(220,70,80,.9), inset 0 0 40px rgba(220,70,80,.45); }
.tt-scene.slip .tt-cold { opacity:1; animation: tt-alarm .5s ease-in-out infinite; }
@keyframes tt-alarm { 50% { opacity:.35; } }
.tt-bar.paused .track i { filter: grayscale(1) brightness(1.15); }
.tt-bar.paused .state { color:#c0303f; animation: tt-alarm .5s ease-in-out infinite; }
.tt-bar.lost .track { animation: tt-shake .4s; }
@keyframes tt-shake { 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
.tt-lost { position:absolute; z-index:4; right:14px; bottom:14px; pointer-events:none; font-family:var(--font-title); font-weight:700; color:#ffb3b8; font-size:1.05rem;
  animation: tt-zz 1.6s ease-out forwards; }
`;

export default class Teatro extends Level {
  build() {
    const cfg = this.ctx.content.teatro || {};
    this.cfg = cfg;
    this.need = cfg.need ?? 30;
    this.rested = 0;
    this.s = 0.5;          // posizione della spalla (0 = vicina a lei, 1 = lontana)
    this.n = 0.5;          // dove vuole appoggiarsi la testa
    this.nTarget = 0.5;
    this.unsup = 0;
    this.angle = 0;        // angolo della testa (gradi, + = verso di lui)
    this.state = "wait";   // wait | sleep | awake | end
    this.zzT = 0;

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="tt-wrap">
      <div class="tt-say"></div>
      <div class="tt-scene">${SVG}<div class="tt-warm"></div><div class="tt-cold"></div></div>
      <div class="tt-bar">🎭<div class="track"><i></i></div><span class="state"></span></div>
    </div>`);
    this.stage.appendChild(wrap);
    this.sayBox = wrap.querySelector(".tt-say");
    this.scene = wrap.querySelector(".tt-scene");
    this.svg = wrap.querySelector(".tt-svg");
    this.head = wrap.querySelector(".tt-head");
    this.lui = wrap.querySelector(".tt-lui");
    this.target = wrap.querySelector(".tt-target");
    this.barI = wrap.querySelector(".tt-bar i");
    this.bar = wrap.querySelector(".tt-bar");
    this.t = 0;
    this.stateEl = wrap.querySelector(".tt-bar .state");

    // trascina (in orizzontale) per spostare la spalla
    let drag = null;
    this.listen(this.scene, "pointerdown", (e) => { try { this.scene.setPointerCapture(e.pointerId); } catch {} drag = { x: e.clientX, s: this.s }; });
    this.listen(this.scene, "pointermove", (e) => {
      if (!drag) return;
      const px = this.svgScale();
      this.s = Math.max(0, Math.min(1, drag.s + (e.clientX - drag.x) / px / 62));
    });
    this.listen(this.scene, "pointerup", () => { drag = null; });
    this.listen(this.scene, "pointercancel", () => { drag = null; });
    this.keys = {};
    this.listen(window, "keydown", (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { this.keys[e.key] = true; e.preventDefault(); } });
    this.listen(window, "keyup", (e) => { this.keys[e.key] = false; });

    this.loop((dt) => this.tick(dt));
    this.render();
    this.updateBar();
  }

  start() {
    this.say(this.cfg.start);
    this.timeout(() => this.fallAsleep(), 1200);
  }

  say(t) { this.sayBox.innerHTML = t ? `<span>${esc(t)}</span>` : ""; }

  svgScale() { return this.scene.clientHeight / 520 * Math.max(1, (this.scene.clientWidth / this.scene.clientHeight) / (360 / 520)); }

  fallAsleep() {
    if (this.state === "end") return;
    this.state = "sleep";
    this.scene.classList.add("sleeping");
    this.unsup = 0;
    this.nTarget = rand(0.15, 0.85);
    this.retarget = rand(2, 3.5);
  }

  tick(dt) {
    this.t += dt;
    // tastiera
    if (this.keys.ArrowLeft) this.s = Math.max(0, this.s - dt * 0.8);
    if (this.keys.ArrowRight) this.s = Math.min(1, this.s + dt * 0.8);

    if (this.state === "sleep") {
      // il punto dove vuole appoggiarsi si sposta piano, ogni tanto con uno scatto
      this.retarget -= dt;
      if (this.retarget <= 0) {
        // di solito cambia lato: chi non muove la spalla la perde
        this.nTarget = Math.random() < 0.7 ? (this.n > 0.5 ? rand(0.06, 0.36) : rand(0.64, 0.94)) : rand(0.1, 0.9);
        this.retarget = rand(2, 3.8);
      }
      const d = this.nTarget - this.n;
      this.n += Math.sign(d) * Math.min(Math.abs(d), dt * 0.26);

      const ok = Math.abs(this.s - this.n) < TOL;
      if (ok !== this.supported) this.changed(ok);
      if (ok) {
        this.unsup = Math.max(0, this.unsup - dt * 2);
        this.rested += dt;
        this.zzT -= dt;
        if (this.zzT <= 0) { this.floater(Math.random() < 0.7 ? "z" : "❤️"); this.zzT = rand(0.7, 1.2); }
        if (this.rested >= this.need) return this.endShow();
      } else {
        this.unsup += dt;
        this.tickT = (this.tickT ?? 0) - dt;
        if (this.tickT <= 0) { this.ctx.sfx.tap(); this.tickT = Math.max(0.15, 0.45 - this.unsup * 0.2); }
        if (this.unsup >= FALL_AFTER) return this.wake();
      }
      // angolo della testa: appoggiata sulla spalla, oppure scivola nel vuoto
      const restAngle = 26 + this.s * 26;
      // senza appoggio la testa ciondola sempre di più e scivola via dalla spalla
      const k = this.unsup / FALL_AFTER;
      const want = ok ? restAngle + Math.sin(this.t * 1.6) * 1.2
        : 26 + this.n * 26 + k * 34 * (this.s > this.n ? 1 : -0.8) + Math.sin(this.t * 11) * (3 + k * 7);
      this.angle += (want - this.angle) * Math.min(1, dt * 6);
      this.supported = ok;
    } else if (this.state === "awake" || this.state === "wait" || this.state === "end") {
      this.angle += (0 - this.angle) * Math.min(1, dt * 10);
    }
    this.render();
    this.updateBar();
  }

  render() {
    this.head.setAttribute("transform", `rotate(${this.angle.toFixed(2)} 130 386)`);
    this.lui.setAttribute("transform", `translate(${shoulderX(this.s).toFixed(1)} 0)`);
    // il puntino dorato: dove vuole appoggiarsi (nel sistema di lui, quindi va compensato)
    this.target.setAttribute("cx", (206 + shoulderX(this.n) - shoulderX(this.s)).toFixed(1));
  }

  updateBar() {
    const p = Math.min(1, this.rested / this.need);
    this.barI.style.width = `${(p * 100).toFixed(1)}%`;
    const st = this.state === "sleep" ? (this.supported ? "💤 dorme" : "⚠️ in pausa") : this.state === "awake" ? "😳 sveglia" : this.state === "end" ? "👏 fine" : "";
    if (st !== this._st) { this._st = st; this.stateEl.textContent = st; }
    const pct = Math.round(p * 100);
    if (pct !== this._pct) { this._pct = pct; this.hud(`🎭 Spettacolo: ${pct}%`); }
  }

  headScreen() {
    const r = this.svg.getBoundingClientRect(), s = this.scene.getBoundingClientRect();
    const k = Math.max(r.width / 360, r.height / 520);
    const ox = (r.width - 360 * k) / 2, oy = r.height - 520 * k;
    const a = (this.angle * Math.PI) / 180;
    const hx = 130 + Math.sin(a) * 60, hy = 386 - Math.cos(a) * 60;
    return { x: r.left - s.left + ox + hx * k, y: r.top - s.top + oy + hy * k };
  }

  floater(txt) {
    const p = this.headScreen();
    const f = el(`<div class="${txt === "z" ? "tt-zz" : "tt-heart"}" style="left:${p.x}px;top:${p.y - 30}px">${txt === "z" ? "z" : txt}</div>`);
    this.scene.appendChild(f);
    this.timeout(() => f.remove(), 2000);
  }

  /** la testa trova (o perde) l'appoggio: si vede, si sente e lo dice */
  changed(ok) {
    this.scene.classList.toggle("rest", ok);
    this.scene.classList.toggle("slip", !ok);
    this.bar.classList.toggle("paused", !ok);
    if (ok) {
      this.ctx.sfx.note?.(523, 0.25, 0.05, "sine"); this.ctx.sfx.note?.(659, 0.35, 0.05, "sine", 0.12);
      this.floater("❤️");
      if (!this.saidRest && this.cfg.rest) { this.saidRest = true; this.say(this.cfg.rest); }
    } else {
      this.tickT = 0;
      if (this.cfg.slip) this.say(this.cfg.slip);
    }
  }

  wake() {
    this.state = "awake";
    this.supported = undefined;
    this.scene.classList.remove("sleeping", "rest", "slip");
    this.bar.classList.remove("paused");
    // si è persa un pezzo di spettacolo
    const lost = Math.min(this.rested, this.need * 0.15);
    if (lost > 0.3) {
      this.rested -= lost;
      this.bar.classList.remove("lost"); void this.bar.offsetWidth; this.bar.classList.add("lost");
      const m = el(`<div class="tt-lost">−${Math.round((lost / this.need) * 100)}%</div>`);
      this.scene.appendChild(m);
      this.timeout(() => m.remove(), 1600);
    }
    this.ctx.sfx.boop();
    this.angle = this.angle > 0 ? -8 : 8; // scatto!
    const p = this.headScreen();
    const b = el(`<div class="tt-bubble" style="left:${Math.min(Math.max(p.x, 90), this.scene.clientWidth - 90)}px;top:${p.y - 50}px">${esc(pick(this.cfg.wake || ["Non stavo dormendo!"]))}</div>`);
    this.scene.appendChild(b);
    this.timeout(() => b.remove(), 1800);
    this.timeout(() => this.fallAsleep(), 1600);
  }

  endShow() {
    this.state = "end";
    this.scene.classList.remove("sleeping", "rest", "slip");
    this.bar.classList.remove("paused");
    this.scene.classList.add("closed");
    this.ctx.sfx.applause?.(3);
    this.timeout(() => this.ctx.sfx.applause?.(2), 800);
    this.timeout(() => { this.say(this.cfg.end); this.ctx.sfx.good(); }, 1400);
    this.timeout(() => this.onWin(), 3000);
  }
}
