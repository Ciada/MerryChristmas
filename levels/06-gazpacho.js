// Livello 6 — Gazpacho express. 60 secondi prima che arrivino gli ospiti:
// 1) trascina (o tocca) gli ingredienti giusti nel frullatore, evitando quelli sbagliati;
// 2) tieni premuto il frullatore per frullare;
// 3) tocca le ciotole per versare. Se il tempo finisce si riprova subito, senza penalità.
import { Level } from "./base.js";
import { el, esc, pick, shuffle } from "../js/ui.js";

const BIT_COLORS = {
  pomodori: "#e2453b", cetriolo: "#5aa457", peperone: "#3f9a4c", aglio: "#f6efe2", olio: "#e9c046",
  "pane raffermo": "#d8a865", aceto: "#8e3a5c", sale: "#ffffff",
};
const SMOOTH = [217, 71, 58]; // colore del gazpacho frullato
const BLEND_SECONDS = 2.4;

const BLENDER = `<svg viewBox="0 0 140 220" xmlns="http://www.w3.org/2000/svg" aria-label="frullatore">
  <defs><clipPath id="gz-jar"><path d="M30 30 L110 30 L99 148 L41 148 Z"/></clipPath></defs>
  <path class="handle" d="M108 48 q26 4 21 42 q-3 22 -17 24" stroke="#a9c1cf" stroke-width="7" fill="none" stroke-linecap="round"/>
  <g clip-path="url(#gz-jar)">
    <rect x="20" y="30" width="100" height="120" fill="rgba(225,242,250,.55)"/>
    <rect class="juice" x="20" y="150" width="100" height="0" fill="rgb(240,138,106)"/>
    <g class="bits"></g>
    <g class="swirl" opacity="0"><path d="M40 120 q30 -20 60 0 M38 100 q32 -18 64 0 M44 80 q26 -14 52 0" stroke="rgba(255,255,255,.45)" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  </g>
  <path d="M30 30 L110 30 L99 148 L41 148 Z" fill="none" stroke="#9fb6c4" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M38 40 L46 136" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>
  <g class="blade" transform="translate(70 140)"><path d="M-16 -2 L16 2 M-2 -9 L2 9" stroke="#7d868e" stroke-width="4" stroke-linecap="round"/><circle r="3" fill="#5d666e"/></g>
  <rect x="26" y="14" width="88" height="18" rx="7" fill="#3e434c"/><rect x="60" y="6" width="20" height="10" rx="4" fill="#3e434c"/>
  <path d="M32 148 L108 148 L118 204 Q70 214 22 204 Z" fill="#9e2a3a"/>
  <path d="M32 148 L108 148 L110 160 L30 160 Z" fill="#7d1f2e"/>
  <circle class="btn-on" cx="70" cy="184" r="10" fill="#fff"/><circle cx="70" cy="184" r="5" fill="#e6cc8a"/>
</svg>`;

const BOWL = `<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="50" cy="64" rx="34" ry="5" fill="rgba(74,52,38,.15)"/>
  <path d="M8 26 Q12 62 50 62 Q88 62 92 26 Z" fill="#fff" stroke="#e2d7c4" stroke-width="2"/>
  <path d="M14 34 Q22 56 50 56 Q78 56 86 34" fill="none" stroke="#9e2a3a" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round"/>
  <ellipse cx="50" cy="26" rx="42" ry="9" fill="#f3ece0" stroke="#e2d7c4" stroke-width="2"/>
  <ellipse class="soup" cx="50" cy="27" rx="0" ry="0" fill="rgb(217,71,58)"/>
  <g class="garnish" opacity="0"><rect x="38" y="22" width="7" height="6" rx="1" fill="#d8a865"/><rect x="52" y="24" width="6" height="5" rx="1" fill="#d8a865"/><circle cx="60" cy="27" r="2" fill="#5aa457"/></g>
</svg>`;

const CSS = `
.gz-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px;
  background:
    linear-gradient(rgba(255,255,255,.0) 0, rgba(255,255,255,0) 64%, transparent 64%),
    linear-gradient(90deg, rgba(79,125,99,.12) 1px, transparent 1px) 0 0 / 34px 34px,
    linear-gradient(rgba(79,125,99,.12) 1px, transparent 1px) 0 0 / 34px 34px; }
.gz-say { min-height:2.7em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.gz-say span { background:#fff; border-radius:16px; padding:6px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1.02rem; line-height:1.25; animation: gz-pop .3s cubic-bezier(.2,1.6,.4,1); }
.gz-say b { color:var(--red); }
@keyframes gz-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.gz-kitchen { position:relative; flex:1; min-height:0; width:100%; max-width:420px; display:flex; align-items:flex-end; justify-content:center; }
.gz-kitchen::after { content:""; position:absolute; left:-12px; right:-12px; bottom:0; height:22px; border-radius:6px;
  background: linear-gradient(#c79a6b, #a8794d); box-shadow: 0 -3px 0 #e0b98c inset; z-index:0; }
.gz-blender { position:relative; z-index:1; height:min(100%, 330px); aspect-ratio:140/220; margin-bottom:10px; touch-action:none; cursor:pointer;
  transform-origin:50% 100%; -webkit-user-select:none; user-select:none; }
.gz-blender > svg:first-child { width:100%; height:100%; display:block; overflow:visible; }
.gz-blender.spit { animation: shake .4s ease; }
.gz-blender.ready { animation: gz-ready 1s ease-in-out infinite; }
@keyframes gz-ready { 50% { transform: scale(1.04); } }
.gz-blender.blending { animation: gz-buzz .08s linear infinite; }
@keyframes gz-buzz { 0%{transform:translate(-1.5px,0) rotate(-.6deg)} 50%{transform:translate(1.5px,-1px) rotate(.6deg)} 100%{transform:translate(-1.5px,0)} }
.gz-blender.blending .blade { animation: gz-spin .12s linear infinite; transform-box: view-box; transform-origin: 0 0; }
@keyframes gz-spin { from { transform: translate(70px,140px) rotate(0deg); } to { transform: translate(70px,140px) rotate(360deg); } }
.gz-blender.pouring { transition: transform .35s ease; }
.gz-blender svg.gz-ring { position:absolute; z-index:2; left:50%; top:38%; width:74px; height:74px; transform:translate(-50%,-50%); pointer-events:none; display:none; }
.gz-blender svg.gz-ring.on { display:block; }
.gz-ring circle { fill:none; stroke-width:8; }
.gz-ring .bg { stroke:rgba(255,255,255,.8); }
.gz-ring .fg { stroke:#e6cc8a; stroke-linecap:round; transform:rotate(-90deg); transform-origin:50% 50%; }
.gz-hold { position:absolute; z-index:3; left:50%; bottom:2px; transform:translateX(-50%); white-space:nowrap;
  background:#e6cc8a; color:var(--red-deep); border-radius:999px; padding:4px 12px; font-family:var(--font-title); font-weight:700; font-size:.85rem;
  box-shadow:0 2px 0 #b38f4a; pointer-events:none; }
.gz-shelf { width:100%; max-width:420px; display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; }
.gz-tile { position:relative; border:0; border-radius:16px; background:#fff; padding:6px 2px 5px; cursor:grab; touch-action:none;
  box-shadow:0 4px 0 #e6cc8a, var(--shadow-sm); display:flex; flex-direction:column; align-items:center; gap:1px;
  font-family:var(--font-title); font-weight:600; font-size:.68rem; line-height:1.05; color:var(--ink); }
.gz-tile .e { font-size:1.9rem; line-height:1.15; }
.gz-tile.used { visibility:hidden; }
.gz-tile.lift { opacity:.35; }
.gz-ghost { position:absolute; z-index:20; pointer-events:none; font-size:2.6rem; transform:translate(-50%,-50%) scale(1.1);
  filter: drop-shadow(0 6px 6px rgba(0,0,0,.25)); }
.gz-fly { position:absolute; z-index:20; pointer-events:none; font-size:2.2rem; transform:translate(-50%,-50%);
  transition: left .42s cubic-bezier(.4,0,.6,1), top .42s cubic-bezier(.3,-0.6,.7,1), transform .42s ease, opacity .42s; }
.gz-bowls { width:100%; max-width:420px; display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; }
.gz-bowl { border:0; background:none; padding:0; cursor:pointer; animation: gz-pop .35s cubic-bezier(.2,1.6,.4,1) both; }
.gz-bowl svg { width:100%; height:auto; display:block; }
.gz-bowl .soup { transition: rx .5s ease, ry .5s ease; }
.gz-bowl.full .garnish { opacity:1; transition: opacity .3s .4s; }
.gz-bowl.next { animation: gz-pop .35s both, gz-ready 1s ease-in-out .4s infinite; }
.gz-over { position:absolute; inset:0; z-index:30; display:grid; place-items:center; background:rgba(94,20,34,.28); padding:16px; }
.gz-over .box { background:#fff; border-radius:24px; padding:20px; text-align:center; max-width:340px; box-shadow:var(--shadow);
  font-family:var(--font-title); font-weight:600; font-size:1.15rem; line-height:1.3; animation: gz-pop .35s cubic-bezier(.2,1.6,.4,1); }
.gz-over .box p { margin:0 0 14px; }
`;

export default class Gazpacho extends Level {
  build() {
    const cfg = this.ctx.content.gazpacho || {};
    this.cfg = cfg;
    this.timeLeft = cfg.time ?? 60;
    this.need = cfg.good.length;
    this.count = 0;
    this.phase = "wait"; // wait | add | blend | pour | done | over
    this.progress = 0;
    this.poured = 0;
    this.bowlsN = cfg.bowls ?? 4;
    this.juice = 0; // 0..1 quanto è pieno il frullatore

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="gz-wrap">
      <div class="gz-say"></div>
      <div class="gz-kitchen">
        <div class="gz-blender">${BLENDER}
          <svg class="gz-ring" viewBox="0 0 74 74"><circle class="bg" cx="37" cy="37" r="30"/><circle class="fg" cx="37" cy="37" r="30" stroke-dasharray="188.5" stroke-dashoffset="188.5"/></svg>
        </div>
      </div>
      <div class="gz-shelf"></div>
    </div>`);
    this.stage.appendChild(wrap);
    this.wrap = wrap;
    this.sayBox = wrap.querySelector(".gz-say");
    this.kitchen = wrap.querySelector(".gz-kitchen");
    this.blender = wrap.querySelector(".gz-blender");
    this.juiceEl = wrap.querySelector(".juice");
    this.bits = wrap.querySelector(".bits");
    this.swirl = wrap.querySelector(".swirl");
    this.ring = wrap.querySelector(".gz-ring");
    this.ringFg = wrap.querySelector(".gz-ring .fg");
    this.shelf = wrap.querySelector(".gz-shelf");

    const items = shuffle([...cfg.good.map((x) => ({ ...x, ok: true })), ...cfg.bad.map((x) => ({ ...x, ok: false }))]);
    for (const it of items) {
      const t = el(`<button class="gz-tile" aria-label="${esc(it.n)}"><span class="e">${it.e}</span>${esc(it.n)}</button>`);
      this.bindTile(t, it);
      this.shelf.appendChild(t);
    }

    // frullare: tieni premuto (anche barra spaziatrice)
    const down = (e) => { if (this.phase === "blend") { e.preventDefault?.(); this.blending = true; } };
    const up = () => { this.blending = false; };
    this.listen(this.blender, "pointerdown", down);
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => this.listen(this.blender, ev, up));
    this.listen(window, "keydown", (e) => { if (e.code === "Space") down(e); });
    this.listen(window, "keyup", (e) => { if (e.code === "Space") up(); });

    this.loop((dt) => this.tick(dt));
    this.updateHud();
  }

  start() {
    this.phase = "add";
    this.ctx.sfx.doorbell();
    this.say(this.cfg.start);
    this.interval(() => {
      if (this.phase === "done" || this.phase === "over") return;
      this.timeLeft--;
      this.updateHud();
      if (this.timeLeft <= 10 && this.timeLeft > 0) this.ctx.sfx.tap();
      if (this.timeLeft <= 0) this.timeout_();
    }, 1000);
  }

  updateHud() {
    const t = Math.max(0, this.timeLeft);
    const what = this.phase === "pour" ? `🥣 ${this.poured}/${this.bowlsN}` : this.phase === "blend" ? "🌀 frulla!" : `🍅 ${this.count}/${this.need}`;
    this.hud(`⏱ ${t}s · ${what}`);
  }

  say(text) { this.sayBox.innerHTML = text ? `<span><b>Giada:</b> ${esc(text)}</span>` : ""; }

  // ---------- ingredienti ----------
  bindTile(t, it) {
    let st = null, ghost = null;
    t.addEventListener("pointerdown", (e) => {
      if (this.phase !== "add") return;
      e.preventDefault();
      try { t.setPointerCapture(e.pointerId); } catch {}
      st = { x: e.clientX, y: e.clientY };
    });
    t.addEventListener("pointermove", (e) => {
      if (!st) return;
      if (!ghost && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 8) {
        ghost = el(`<div class="gz-ghost">${it.e}</div>`);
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
      const wasDrag = !!ghost;
      st = null;
      t.classList.remove("lift");
      if (ghost) { ghost.remove(); ghost = null; }
      if (e.type === "pointercancel") return;
      if (!wasDrag) return this.drop(t, it, true);
      const r = this.blender.getBoundingClientRect();
      const pad = 30;
      if (e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom) this.drop(t, it, false);
    };
    t.addEventListener("pointerup", end);
    t.addEventListener("pointercancel", end);
  }

  drop(t, it, fly) {
    if (this.phase !== "add" || t.classList.contains("used")) return;
    if (!it.ok) {
      this.ctx.sfx.wrong();
      this.blender.classList.remove("spit"); void this.blender.offsetWidth; this.blender.classList.add("spit");
      t.classList.remove("shake"); void t.offsetWidth; t.classList.add("shake");
      this.say(pick(this.cfg.wrong || ["No!"]).replace("{N}", it.n[0].toUpperCase() + it.n.slice(1)).replace("{n}", it.n));
      return;
    }
    t.classList.add("used");
    if (fly) this.flyToBlender(t, it.e);
    this.timeout(() => {
      this.ctx.sfx.pop();
      this.addBits(it.id || it.n);
      this.count++;
      this.juice = Math.min(0.78, (this.count / this.need) * 0.78);
      this.updateHud();
      if (this.count >= this.need) this.toBlend();
    }, fly ? 420 : 0);
  }

  flyToBlender(t, emoji) {
    const s = this.stage.getBoundingClientRect(), a = t.getBoundingClientRect(), b = this.blender.getBoundingClientRect();
    const f = el(`<div class="gz-fly">${emoji}</div>`);
    f.style.left = `${a.left + a.width / 2 - s.left}px`;
    f.style.top = `${a.top + a.height / 2 - s.top}px`;
    this.stage.appendChild(f);
    void f.offsetWidth;
    f.style.left = `${b.left + b.width / 2 - s.left}px`;
    f.style.top = `${b.top + b.height * 0.25 - s.top}px`;
    f.style.transform = "translate(-50%,-50%) scale(.5)";
    f.style.opacity = ".2";
    this.timeout(() => f.remove(), 450);
  }

  addBits(name) {
    const col = BIT_COLORS[name] || "#e2453b";
    const top = 148 - Math.min(0.78, ((this.count + 1) / this.need) * 0.78) * 118;
    let html = "";
    for (let k = 0; k < 5; k++) {
      const x = 46 + Math.random() * 48, y = top + 6 + Math.random() * (140 - top);
      html += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3 + Math.random() * 3).toFixed(1)}" fill="${col}" stroke="rgba(0,0,0,.12)"/>`;
    }
    this.bits.insertAdjacentHTML("beforeend", html);
  }

  // ---------- frullare ----------
  toBlend() {
    this.phase = "blend";
    this.say(this.cfg.blend);
    this.updateHud();
    this.shelf.style.visibility = "hidden";
    this.blender.classList.add("ready");
    this.ring.classList.add("on");
    this.kitchen.appendChild(el(`<div class="gz-hold">👆 tieni premuto</div>`));
  }

  tick(dt) {
    // livello del liquido
    const h = this.juice * 118;
    this.juiceEl.setAttribute("y", (148 - h).toFixed(1));
    this.juiceEl.setAttribute("height", (h + 2).toFixed(1));

    if (this.phase !== "blend") { this.blender.classList.remove("blending"); return; }
    if (this.blending) {
      this.blender.classList.add("blending");
      this.blender.classList.remove("ready");
      this.progress = Math.min(1, this.progress + dt / BLEND_SECONDS);
      this._whir = (this._whir || 0) - dt;
      if (this._whir <= 0) { this.ctx.sfx.whir(); this._whir = 0.14; }
    } else {
      this.blender.classList.remove("blending");
    }
    const p = this.progress;
    this.ringFg.setAttribute("stroke-dashoffset", (188.5 * (1 - p)).toFixed(1));
    this.bits.setAttribute("opacity", (1 - p).toFixed(2));
    this.swirl.setAttribute("opacity", this.blending ? "1" : "0");
    const c0 = [240, 138, 106];
    const c = c0.map((v, i) => Math.round(v + (SMOOTH[i] - v) * p));
    this.juiceEl.setAttribute("fill", `rgb(${c.join(",")})`);
    if (p >= 1) this.toPour();
  }

  // ---------- versare ----------
  toPour() {
    this.phase = "pour";
    this.blending = false;
    this.blender.classList.remove("blending", "ready");
    this.ring.classList.remove("on");
    this.kitchen.querySelector(".gz-hold")?.remove();
    this.swirl.setAttribute("opacity", "0");
    this.ctx.sfx.good();
    this.say(this.cfg.pour);
    this.updateHud();
    const bowls = el(`<div class="gz-bowls"></div>`);
    for (let k = 0; k < this.bowlsN; k++) {
      const b = el(`<button class="gz-bowl ${k === 0 ? "next" : ""}" style="animation-delay:${k * 80}ms" aria-label="Ciotola ${k + 1}">${BOWL}</button>`);
      b.addEventListener("click", () => this.pourInto(b));
      bowls.appendChild(b);
    }
    this.shelf.replaceWith(bowls);
    this.bowls = bowls;
  }

  pourInto(b) {
    if (this.phase !== "pour" || b.classList.contains("full")) return;
    b.classList.remove("next");
    b.classList.add("full");
    const s = this.kitchen.getBoundingClientRect(), r = b.getBoundingClientRect();
    const dir = r.left + r.width / 2 < s.left + s.width / 2 ? -1 : 1;
    this.blender.classList.add("pouring");
    this.blender.style.transform = `rotate(${dir * 22}deg)`;
    this.timeout(() => { this.blender.style.transform = ""; }, 420);
    this.ctx.sfx.pour();
    const soup = b.querySelector(".soup");
    soup.setAttribute("rx", "36"); soup.setAttribute("ry", "7");
    this.poured++;
    this.juice = Math.max(0.04, 0.78 * (1 - this.poured / this.bowlsN));
    this.updateHud();
    const next = [...this.bowls.children].find((x) => !x.classList.contains("full"));
    next?.classList.add("next");
    if (this.poured >= this.bowlsN) this.finish();
  }

  finish() {
    this.phase = "done";
    this.timeout(() => {
      this.ctx.sfx.doorbell();
      this.say(this.cfg.win);
      this.hud(`⏱ ${this.timeLeft}s avanzati! 🎉`);
    }, 500);
    this.timeout(() => this.onWin(), 2000);
  }

  timeout_() {
    if (this.phase === "done") return;
    this.phase = "over";
    this.blending = false;
    this.ctx.sfx.doorbell();
    const o = el(`<div class="gz-over"><div class="box"><p>${esc(this.cfg.timeout || "Tempo scaduto! Riproviamo?")}</p><button class="btn">Riprova ↺</button></div></div>`);
    o.querySelector("button").addEventListener("click", () => { this.ctx.sfx.tap(); this.reset(); });
    this.stage.appendChild(o);
  }
}
