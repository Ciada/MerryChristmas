// Livello 16 — Le stelle di Ceresole (finale). Notte stellata sul lago, noi due sdraiati sul prato visti da dietro.
// Lui unisce le stelle trascinando il dito dall'una all'altra: prima un cuore, poi le nostre iniziali.
// La forma si vede solo per un attimo all'inizio (poi va ricordata); brilla solo la stella da cui parte ogni tratto.
// In cielo ci sono anche stelle "sbagliate": passarci sopra a metà tratto lo spezza e lo si ricomincia.
// Se ci si blocca, dopo qualche secondo la forma ricompare e la stella giusta luccica.
// Ogni tanto passa una stella cadente: toccandola si esprime un desiderio. Servono 3 desideri per il finale.
import { Level } from "./base.js";
import { el, esc, pick } from "../js/ui.js";
import { PAL } from "../js/characters.js";

// lettere in "font a tratti": ogni lettera è una lista di tratti, ogni tratto una lista di punti (0..1, y verso il basso)
const FONT = {
  A: [[[0, 1], [0.5, 0], [1, 1]], [[0.25, 0.55], [0.75, 0.55]]],
  B: [[[0, 1], [0, 0], [0.65, 0], [0.88, 0.14], [0.85, 0.36], [0.6, 0.5], [0, 0.5]], [[0.6, 0.5], [0.92, 0.66], [0.9, 0.88], [0.65, 1], [0, 1]]],
  C: [[[0.92, 0.15], [0.6, 0], [0.22, 0.06], [0, 0.42], [0.08, 0.8], [0.4, 1], [0.75, 0.98], [0.95, 0.84]]],
  D: [[[0, 0], [0, 1], [0.55, 1], [0.92, 0.7], [0.92, 0.3], [0.55, 0], [0, 0]]],
  E: [[[0.9, 0], [0, 0], [0, 1], [0.9, 1]], [[0, 0.5], [0.7, 0.5]]],
  F: [[[0.9, 0], [0, 0], [0, 1]], [[0, 0.5], [0.7, 0.5]]],
  G: [[[0.92, 0.15], [0.6, 0], [0.22, 0.06], [0, 0.42], [0.08, 0.8], [0.4, 1], [0.75, 0.98], [0.95, 0.78], [0.95, 0.55], [0.55, 0.55]]],
  H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]],
  I: [[[0.5, 0], [0.5, 1]]],
  J: [[[0.8, 0], [0.8, 0.75], [0.55, 1], [0.25, 1], [0.05, 0.8]]],
  K: [[[0, 0], [0, 1]], [[0.9, 0], [0, 0.55]], [[0.3, 0.4], [0.9, 1]]],
  L: [[[0, 0], [0, 1], [0.85, 1]]],
  M: [[[0, 1], [0, 0], [0.5, 0.55], [1, 0], [1, 1]]],
  N: [[[0, 1], [0, 0], [1, 1], [1, 0]]],
  O: [[[0.5, 0], [0.1, 0.2], [0, 0.5], [0.1, 0.8], [0.5, 1], [0.9, 0.8], [1, 0.5], [0.9, 0.2], [0.5, 0]]],
  P: [[[0, 1], [0, 0], [0.65, 0], [0.9, 0.2], [0.65, 0.45], [0, 0.45]]],
  Q: [[[0.5, 0], [0.1, 0.2], [0, 0.5], [0.1, 0.8], [0.5, 1], [0.9, 0.8], [1, 0.5], [0.9, 0.2], [0.5, 0]], [[0.6, 0.7], [1, 1]]],
  R: [[[0, 1], [0, 0], [0.65, 0], [0.9, 0.2], [0.65, 0.45], [0, 0.45]], [[0.4, 0.45], [0.9, 1]]],
  S: [[[0.9, 0.1], [0.55, 0], [0.15, 0.08], [0.1, 0.35], [0.85, 0.6], [0.9, 0.88], [0.45, 1], [0.05, 0.9]]],
  T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]],
  U: [[[0, 0], [0, 0.75], [0.3, 1], [0.7, 1], [1, 0.75], [1, 0]]],
  V: [[[0, 0], [0.5, 1], [1, 0]]],
  W: [[[0, 0], [0.25, 1], [0.5, 0.45], [0.75, 1], [1, 0]]],
  X: [[[0, 0], [1, 1]], [[1, 0], [0, 1]]],
  Y: [[[0, 0], [0.5, 0.5], [1, 0]], [[0.5, 0.5], [0.5, 1]]],
  Z: [[[0, 0], [1, 0], [0, 1], [1, 1]]],
  "+": [[[0.5, 0.2], [0.5, 0.8]], [[0.2, 0.5], [0.8, 0.5]]],
};
const HEART = [[[0.5, 0.28], [0.36, 0.07], [0.13, 0.04], [0, 0.3], [0.14, 0.62], [0.5, 1], [0.86, 0.62], [1, 0.3], [0.87, 0.04], [0.64, 0.07], [0.5, 0.28]]];

const place = (strokes, x, y, w, h) => strokes.map((st) => st.map(([a, b]) => [x + a * w, y + b * h]));

const NEAR = 30;        // raggio (px sullo schermo) per "toccare" una stella
const NEAR_DECOY = 15;  // raggio per inciampare in una stella sbagliata (più piccolo: deve essere giusto)
const WISHES = 3;       // stelle cadenti da prendere
const HINT_AFTER = 6000; // ms senza progressi prima dell'aiuto

const CSS = `
.st-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px; }
.st-say { min-height:2.4em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.st-say span { background:#fff; border-radius:16px; padding:5px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; animation: st-pop .3s cubic-bezier(.2,1.6,.4,1); }
.st-say b { color:var(--red); }
@keyframes st-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.st-scene { position:relative; flex:1; min-height:0; width:100%; max-width:440px; border-radius:20px; overflow:hidden; box-shadow:var(--shadow); touch-action:none; background:#0d1230; }
.st-svg { position:absolute; inset:0; width:100%; height:100%; display:block; }
.st-bg circle { animation: st-tw 3s ease-in-out infinite; }
@keyframes st-tw { 50% { opacity:.25; } }
.st-line { stroke:#fff6d6; stroke-width:2.2; stroke-linecap:round; filter: drop-shadow(0 0 4px #e6cc8a); }
.st-cons.heart.done .st-line { stroke:#ff9ac8; filter: drop-shadow(0 0 5px #ff5a9f); }
.st-cons.done .st-line { animation: st-line .8s ease-out; }
@keyframes st-line { 0% { stroke-width:5; } 100% { stroke-width:2.2; } }
.st-cons { transition: transform 1.4s cubic-bezier(.4,0,.2,1), opacity 1s; transform-box: view-box; }
.st-rubber { stroke:rgba(255,246,214,.55); stroke-width:1.6; stroke-dasharray:4 5; stroke-linecap:round; }
.st-star { fill:#fff; }
.st-star.lit { fill:#fff3b8; }
.st-halo { fill:none; stroke:#e6cc8a; stroke-width:2; opacity:0; }
.st-halo.next { opacity:1; animation: st-halo 1s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes st-halo { 0%,100% { transform: scale(.7); opacity:1; } 50% { transform: scale(1.4); opacity:.3; } }
.st-ghost { opacity:0; transition: opacity .8s ease; pointer-events:none; }
.st-ghost.show { opacity:1; }
.st-ghost polyline { fill:none; stroke:rgba(230,204,138,.75); stroke-width:2; stroke-dasharray:3 6; stroke-linecap:round; stroke-linejoin:round; }
.st-line.snap { animation: st-snap .5s ease-in forwards; }
@keyframes st-snap { to { opacity:0; stroke:#ff8a8a; } }
.st-decoy { fill:#fff; }
.st-decoy.bad { fill:#ff9a9a; animation: st-bad .6s ease-out; }
@keyframes st-bad { 50% { r: 6; } }
.st-shoot { position:absolute; z-index:5; left:0; top:0; aspect-ratio:2/1; border:0; background:none; padding:0; cursor:pointer; }
.st-shoot svg { width:100%; height:100%; overflow:visible; }
.st-burst { position:absolute; z-index:6; pointer-events:none; font-size:1.6rem; transform:translate(-50%,-50%); animation: st-burst 1s ease-out forwards; }
@keyframes st-burst { from { opacity:1; transform:translate(-50%,-50%) scale(.4); } to { opacity:0; transform:translate(-50%,-50%) scale(2.6); } }
`;

export default class Stelle extends Level {
  build() {
    const cfg = this.ctx.content.stelle || {};
    this.cfg = cfg;
    const ini = (this.ctx.level.initials || ["B", "G"]).map((c) => String(c || "?").toUpperCase()[0]);
    const g = (c) => FONT[c] || FONT.O;
    // due costellazioni: il cuore, poi le iniziali con il "+" in mezzo (coordinate nel viewBox 360×640)
    this.cons = [
      { name: "heart", strokes: place(HEART, 95, 70, 170, 160) },
      { name: "ini", strokes: [...place(g(ini[0]), 34, 120, 100, 150), ...place(FONT["+"], 150, 160, 60, 60), ...place(g(ini[1]), 226, 120, 100, 150)] },
    ];
    this.ci = 0; this.si = 0; this.pi = 0;
    this.done = false;
    this.wishes = 0;
    this.lastProgress = performance.now();

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="st-wrap"><div class="st-say"></div><div class="st-scene">${this.sceneSVG()}</div></div>`);
    this.stage.appendChild(wrap);
    this.sayBox = wrap.querySelector(".st-say");
    this.scene = wrap.querySelector(".st-scene");
    this.svg = wrap.querySelector(".st-svg");
    this.layer = this.svg.querySelector(".st-layer");
    this.rubber = this.svg.querySelector(".st-rubber");
    this.showCons(0);

    let down = false;
    const handle = (e) => {
      if (this.done || this.busy) return;
      const p = this.toSvg(e);
      this.pointer = p;
      this.tryReach(p);
      this.updateRubber();
    };
    this.listen(this.scene, "pointerdown", (e) => { down = true; try { this.scene.setPointerCapture(e.pointerId); } catch {} handle(e); });
    this.listen(this.scene, "pointermove", (e) => { if (down) handle(e); });
    const up = () => { down = false; this.pointer = null; this.updateRubber(); };
    this.listen(this.scene, "pointerup", up);
    this.listen(this.scene, "pointercancel", up);
    this.phase = this.cfg.heartName || "Il cuore";
    this.updateHud();
    // aiuto se ci si blocca
    this.interval(() => {
      if (this.busy || this.done || performance.now() - this.lastProgress < HINT_AFTER) return;
      this.lastProgress = performance.now();
      this.hint();
    }, 1000);
  }

  start() {
    this.say(this.cfg.start);
    this.preview(() => { this.busy = false; this.lastProgress = performance.now(); });
    this.scheduleShooting(5000);
  }

  updateHud() { this.hud(`✨ ${this.phase} · ${(this.cfg.wishesLabel || "desideri {n}/{t}").replace("{n}", this.wishes).replace("{t}", WISHES)}`); }

  /** la forma della costellazione compare per un attimo, poi va ricordata */
  preview(then, ms = 2600) {
    const gh = this.current().ghost;
    this.busy = true;
    gh.classList.add("show");
    this.timeout(() => { gh.classList.remove("show"); }, ms);
    this.timeout(() => then?.(), ms + 300);
  }

  /** aiuto: la forma ricompare un attimo e la prossima stella luccica */
  hint() {
    const gh = this.current().ghost;
    gh.classList.add("show");
    this.hintOn = true;
    this.markNext();
    this.say(this.cfg.hint || "Guarda bene: la prossima è quella che luccica.");
    this.timeout(() => gh.classList.remove("show"), 1400);
  }
  say(t) { this.sayBox.innerHTML = t ? `<span>${esc(t)}</span>` : ""; }

  toSvg(e) {
    const pt = this.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(this.svg.getScreenCTM().inverse());
  }
  /** px sullo schermo per unità del viewBox */
  unit() { const m = this.svg.getScreenCTM(); return m ? m.a : 1; }

  // ---------- scena ----------
  sceneSVG() {
    let seed = 3;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    let bg = "";
    for (let i = 0; i < 140; i++) {
      bg += `<circle cx="${(r() * 360).toFixed(1)}" cy="${(r() * 330).toFixed(1)}" r="${(r() * 1.1 + 0.3).toFixed(2)}" fill="#fff" opacity="${(0.3 + r() * 0.6).toFixed(2)}" style="animation-delay:${(r() * 3).toFixed(2)}s"/>`;
    }
    return `<svg class="st-svg" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a22"/><stop offset=".6" stop-color="#1a2150"/><stop offset="1" stop-color="#3a3f78"/></linearGradient>
        <linearGradient id="st-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3266"/><stop offset="1" stop-color="#0d1230"/></linearGradient>
        <radialGradient id="st-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d6" stop-opacity=".5"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="360" height="400" fill="url(#st-sky)"/>
      <path d="M0 250 Q90 200 180 230 Q270 260 360 215 L360 250 Q270 280 180 255 Q90 225 0 270 Z" fill="rgba(200,190,255,.07)"/>
      <g class="st-bg">${bg}</g>
      <circle cx="300" cy="50" r="28" fill="url(#st-glow)"/><circle cx="300" cy="50" r="13" fill="#fbf1cf"/><circle cx="306" cy="45" r="12" fill="#0b0f2c"/>
      <path d="M0 360 L40 318 L80 345 L130 290 L175 335 L220 300 L265 340 L310 305 L360 335 L360 410 L0 410 Z" fill="#12173a"/>
      <path d="M118 302 L130 290 L143 305 L134 302 L130 308 Z M210 309 L220 300 L231 312 Z M300 312 L310 305 L320 314 Z" fill="#c9cfe8" opacity=".8"/>
      <rect y="400" width="360" height="130" fill="url(#st-lake)"/>
      <path d="M0 405 L40 438 L80 418 L130 458 L175 424 L220 452 L265 422 L310 450 L360 428 L360 405 Z" fill="#0f1433" opacity=".8"/>
      <g fill="#fbf1cf" opacity=".5"><rect x="292" y="420" width="16" height="2"/><rect x="295" y="430" width="10" height="2"/><rect x="290" y="442" width="20" height="2"/><rect x="296" y="455" width="8" height="2"/></g>
      <path d="M0 520 Q180 500 360 520 L360 640 L0 640 Z" fill="#14241e"/>
      <!-- noi due sdraiati, visti da dietro (le teste verso di noi) -->
      <g transform="translate(0 4)">
        <ellipse cx="138" cy="610" rx="46" ry="30" fill="${PAL.dress}" opacity=".85"/>
        <path d="M110 590 C104 560 120 540 142 540 C164 540 178 558 172 588 C178 610 168 632 150 636 L128 636 C112 630 104 612 110 590 Z" fill="${PAL.giadaHair}"/>
        <path d="M118 600 C112 620 100 630 92 640 M168 604 C176 620 186 630 194 640" stroke="${PAL.giadaHair}" stroke-width="10" stroke-linecap="round" fill="none"/>
        <ellipse cx="226" cy="612" rx="48" ry="30" fill="${PAL.shirt}" opacity=".9"/>
        <path d="M200 590 C196 562 210 546 228 546 C248 546 260 562 256 590 C256 604 246 612 228 612 C210 612 200 604 200 590 Z" fill="${PAL.luiHair}"/>
        <path d="M212 548 l-4 -8 l9 4 M228 545 l2 -9 l5 8 M242 549 l7 -6 l-1 9" fill="${PAL.luiHair}" stroke="${PAL.luiHair}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M256 600 C276 570 286 530 296 480" stroke="${PAL.shirt}" stroke-width="13" stroke-linecap="round" fill="none"/>
        <circle cx="297" cy="474" r="7" fill="${PAL.skin}"/>
      </g>
      <line class="st-rubber" x1="0" y1="0" x2="0" y2="0" visibility="hidden"/>
      <g class="st-layer"></g>
    </svg>`;
  }

  showCons(i) {
    const c = this.cons[i];
    const NS = "http://www.w3.org/2000/svg";
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", `st-cons ${c.name}`);
    const lines = document.createElementNS(NS, "g");
    g.appendChild(lines);
    // stelle (senza doppioni nella stessa posizione)
    const seen = new Map();
    c.stars = c.strokes.map((st) => st.map(([x, y]) => {
      const k = `${x.toFixed(1)},${y.toFixed(1)}`;
      if (!seen.has(k)) {
        const s = document.createElementNS(NS, "g");
        s.innerHTML = `<circle class="st-halo" cx="${x}" cy="${y}" r="9"/><circle class="st-star" cx="${x}" cy="${y}" r="3.4"/>`;
        g.appendChild(s);
        seen.set(k, s);
      }
      return { x, y, el: seen.get(k) };
    }));
    // la forma "fantasma" (per l'anteprima e per l'aiuto)
    const ghost = document.createElementNS(NS, "g");
    ghost.setAttribute("class", "st-ghost");
    ghost.innerHTML = c.strokes.map((st) => `<polyline points="${st.map(([x, y]) => `${x},${y}`).join(" ")}"/>`).join("");
    g.insertBefore(ghost, lines);
    // stelle sbagliate sparse in cielo, uguali a quelle vere
    this.layer.querySelector(".st-decoys")?.remove();
    const dg = document.createElementNS(NS, "g");
    dg.setAttribute("class", "st-decoys");
    const real = c.strokes.flat();
    this.decoys = [];
    let seed = 7 + i * 31;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 400 && this.decoys.length < 22; k++) {
      const x = 18 + rnd() * 324, y = 40 + rnd() * 245; // solo nel cielo, sopra le montagne
      if (real.some(([a, b]) => Math.hypot(a - x, b - y) < 24)) continue;
      if (this.decoys.some((d) => Math.hypot(d.x - x, d.y - y) < 26)) continue;
      const el2 = document.createElementNS(NS, "circle");
      el2.setAttribute("class", "st-decoy"); el2.setAttribute("cx", x); el2.setAttribute("cy", y); el2.setAttribute("r", 3.2);
      dg.appendChild(el2);
      this.decoys.push({ x, y, el: el2 });
    }
    this.layer.insertBefore(dg, this.layer.firstChild);
    c.g = g; c.lines = lines; c.ghost = ghost;
    this.layer.appendChild(g);
    this.ci = i; this.si = 0; this.pi = 0;
    this.markNext();
  }

  current() { return this.cons[this.ci]; }
  nextStar() { const c = this.current(); return c.stars[this.si]?.[this.pi]; }
  prevStar() { const c = this.current(); return this.pi > 0 ? c.stars[this.si][this.pi - 1] : null; }

  /** luccica solo la stella da cui parte un tratto (o quella giusta, se è stato chiesto aiuto) */
  markNext() {
    this.layer.querySelectorAll(".st-halo.next").forEach((h) => h.classList.remove("next"));
    const n = this.nextStar();
    if (n && (this.pi === 0 || this.hintOn)) n.el.querySelector(".st-halo").classList.add("next");
  }

  /** passando su una stella sbagliata a metà tratto, il tratto si spezza e si ricomincia */
  breakStroke(d) {
    const c = this.current(), st = c.stars[this.si];
    d.el.classList.remove("bad"); void d.el.getBBox(); d.el.classList.add("bad");
    const drawn = this.pi > 1 ? [...c.lines.querySelectorAll(".st-line:not(.snap)")].slice(-(this.pi - 1)) : [];
    drawn.forEach((l) => { l.classList.add("snap"); this.timeout(() => l.remove(), 520); });
    for (let k = 0; k < this.pi; k++) {
      // spegne le stelle del tratto, tranne quelle già usate da tratti finiti
      const s0 = st[k];
      const usedBefore = c.stars.slice(0, this.si).some((t) => t.some((q) => q.el === s0.el));
      if (!usedBefore) s0.el.querySelector(".st-star").classList.remove("lit");
    }
    this.pi = 0;
    this.ctx.sfx.wrong();
    this.say(pick(this.cfg.wrong || ["Quella non c'entra! Ricomincia il tratto."]));
    this.markNext();
    this.updateRubber();
  }

  tryReach(p) {
    // si possono raggiungere più stelle in un solo gesto, una dopo l'altra
    for (let guard = 0; guard < 4; guard++) {
      const n = this.nextStar();
      if (!n) return;
      const d = Math.hypot(p.x - n.x, p.y - n.y) * this.unit();
      if (d > NEAR) {
        // a metà tratto, passare su una stella sbagliata lo spezza
        if (this.pi > 0) {
          const bad = this.decoys.find((q) => Math.hypot(p.x - q.x, p.y - q.y) * this.unit() < NEAR_DECOY);
          if (bad) this.breakStroke(bad);
        }
        return;
      }
      this.lastProgress = performance.now();
      this.hintOn = false;
      const prev = this.prevStar();
      if (prev) this.addLine(prev, n);
      n.el.querySelector(".st-star").classList.add("lit");
      this.ctx.sfx.note(660 + (this.pi % 6) * 110, 0.25, 0.05, "sine");
      this.pi++;
      const st = this.current().stars[this.si];
      if (this.pi >= st.length) { this.si++; this.pi = 0; }
      if (this.si >= this.current().stars.length) { this.markNext(); return this.consDone(); }
      this.markNext();
    }
  }

  addLine(a, b) {
    const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
    l.setAttribute("class", "st-line");
    l.setAttribute("x1", a.x); l.setAttribute("y1", a.y); l.setAttribute("x2", b.x); l.setAttribute("y2", b.y);
    this.current().lines.appendChild(l);
  }

  updateRubber() {
    const prev = this.prevStar();
    if (!this.pointer || !prev || this.busy || this.done) { this.rubber.setAttribute("visibility", "hidden"); return; }
    this.rubber.setAttribute("visibility", "visible");
    this.rubber.setAttribute("x1", prev.x); this.rubber.setAttribute("y1", prev.y);
    this.rubber.setAttribute("x2", this.pointer.x); this.rubber.setAttribute("y2", this.pointer.y);
  }

  consDone() {
    const c = this.current();
    c.g.classList.add("done");
    this.busy = true;
    this.hintOn = false;
    this.updateRubber();
    this.ctx.sfx.chime();
    if (this.ci === 0) {
      this.say(this.cfg.heartDone);
      this.phase = this.cfg.initialsName || "Le iniziali";
      this.updateHud();
      this.timeout(() => {
        // il cuore si fa piccolo e sale in cima al cielo; poi arrivano le iniziali
        c.g.style.transform = "translate(126px, 4px) scale(.3)";
        this.say(this.cfg.initials);
      }, 1700);
      this.timeout(() => { this.showCons(1); this.preview(() => { this.busy = false; this.lastProgress = performance.now(); }); }, 2900);
    } else {
      this.done = true;
      this.layer.querySelector(".st-decoys")?.classList.add("st-ghost");
      this.say(this.cfg.initialsDone);
      this.phase = this.cfg.skyName || "Il cielo di Ceresole";
      this.updateHud();
      this.timeout(() => this.checkEnd(), 2000);
    }
  }

  /** finale: costellazioni fatte e 3 desideri espressi; se mancano desideri, le stelle cadenti passano più spesso */
  checkEnd() {
    if (!this.done || this.ended) return;
    if (this.wishes >= WISHES) {
      this.ended = true;
      this.ctx.sfx.chime();
      this.say(this.cfg.allWishes || "Tutti i desideri espressi ✨");
      this.timeout(() => this.onWin(), 1600);
      return;
    }
    const left = WISHES - this.wishes;
    this.say((this.cfg.needWishes || "Mancano {n} desideri: prendi le stelle cadenti! 🌠").replace("{n}", left));
    this.scheduleShooting(1200);
  }

  /** stelle cadenti: passano ogni tanto durante il gioco, più spesso alla fine */
  scheduleShooting(ms) {
    clearTimeout(this._shootT);
    this._shootT = this.timeout(() => {
      if (this.ended) return;
      if (this.wishes < WISHES) this.shootingStar();
      this.scheduleShooting(this.done ? 2600 + Math.random() * 1200 : 7000 + Math.random() * 5000);
    }, ms);
  }

  shootingStar() {
    if (this.scene.querySelector(".st-shoot")) return;
    const fromRight = Math.random() < 0.5;
    const b = el(`<button class="st-shoot" aria-label="Stella cadente">
      <svg viewBox="0 0 120 60"><defs><linearGradient id="st-tail" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff6d6"/></linearGradient></defs>
      <path d="M110 4 L18 48" stroke="url(#st-tail)" stroke-width="4" stroke-linecap="round"/>
      <circle cx="16" cy="49" r="6" fill="#fff"/><circle cx="16" cy="49" r="13" fill="#fff6d6" opacity=".35"/></svg></button>`);
    b.style.width = `${Math.min(130, this.scene.clientWidth * 0.34)}px`;
    if (!fromRight) b.querySelector("svg").style.transform = "scaleX(-1)";
    b.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      const s = this.scene.getBoundingClientRect(), r = b.getBoundingClientRect();
      const x = r.left + r.width * (fromRight ? 0.15 : 0.85) - s.left, y = r.top + r.height * 0.8 - s.top;
      b.remove();
      this.wishes++;
      this.updateHud();
      this.ctx.sfx.chime();
      this.say(pick(this.cfg.wish || ["Desiderio espresso ✨"]));
      const burst = el(`<div class="st-burst" style="left:${x}px;top:${y}px">✨</div>`);
      this.scene.appendChild(burst);
      this.timeout(() => burst.remove(), 1000);
      if (this.done) this.timeout(() => this.checkEnd(), 900);
    });
    this.scene.appendChild(b);
    if (!this.done && this.wishes === 0) this.say(this.cfg.shooting);
    // attraversa il cielo in diagonale, veloce: va presa al volo
    const W = this.scene.clientWidth, H = this.scene.clientHeight, w = b.offsetWidth;
    const y0 = H * (0.02 + Math.random() * 0.2), y1 = y0 + H * (0.22 + Math.random() * 0.12);
    const [x0, x1] = fromRight ? [W, -w] : [-w, W];
    const anim = b.animate([
      { transform: `translate(${x0}px, ${y0}px)`, opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, offset: 0.85 },
      { transform: `translate(${x1}px, ${y1}px)`, opacity: 0 },
    ], { duration: this.done ? 2600 : 2100, easing: "linear" });
    anim.onfinish = () => b.remove();
  }
}
