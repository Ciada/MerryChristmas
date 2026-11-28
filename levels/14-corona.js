// Livello 14 — La corona d'alloro. Il giorno della sua laurea non avevamo la corona: ora la costruisce.
// Nel cesto ci sono foglie miste: si trascinano (o si toccano) solo quelle di alloro sull'anello della corona;
// basilico, prezzemolo, menta e insalata vengono rifiutati con una battuta di Giada.
// Ogni foglia messa diventa un ciuffo folto di alloro; nel cesto ci sono anche le bacche rosse, che si possono
// aggiungere come decorazione (non contano). Con 10 foglie la corona è pronta: vola sulla sua testa, "Dottore!",
// e poi compare la foto della sua laurea.
import { Level } from "./base.js";
import { el, esc, pick, shuffle, photoEl } from "../js/ui.js";
import { luiSVG } from "../js/characters.js";

const LEAF = {
  alloro: `<path d="M20 2 C31 14 32 36 20 58 C8 36 9 14 20 2 Z" fill="#2f6b3f"/>
    <path d="M20 6 L20 56" stroke="#9cc49a" stroke-width="1.6"/>
    <path d="M20 20 L27 15 M20 30 L28 25 M20 40 L27 35 M20 20 L13 15 M20 30 L12 25 M20 40 L13 35" stroke="#5e9466" stroke-width="1" fill="none"/>
    <path d="M15 12 Q13 22 14 32" stroke="rgba(255,255,255,.45)" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  basilico: `<path d="M20 8 C38 10 38 44 20 56 C2 44 2 10 20 8 Z" fill="#5cc25a"/>
    <path d="M20 12 L20 54" stroke="#3f9a3f" stroke-width="1.6"/>
    <path d="M20 24 L31 18 M20 34 L33 30 M20 24 L9 18 M20 34 L7 30" stroke="#3f9a3f" stroke-width="1" fill="none"/>
    <path d="M10 20 Q8 32 14 44" stroke="rgba(255,255,255,.35)" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  prezzemolo: `<path d="M20 58 L20 30 M20 34 L10 22 M20 34 L30 22" stroke="#3f8a3a" stroke-width="2"/>
    <path d="M20 4 l4 5 l5 -1 l-1 6 l5 3 l-5 4 l1 6 l-6 -2 l-3 5 l-3 -5 l-6 2 l1 -6 l-5 -4 l5 -3 l-1 -6 l5 1 Z" fill="#3f9a3f"/>
    <path d="M9 12 l3 4 l4 0 l-1 4 l3 3 l-4 2 l0 4 l-4 -2 l-3 3 l-1 -4 l-4 -1 l2 -4 l-2 -3 l4 -1 Z" fill="#46a646" transform="translate(-3 8)"/>
    <path d="M31 12 l3 4 l4 0 l-1 4 l3 3 l-4 2 l0 4 l-4 -2 l-3 3 l-1 -4 l-4 -1 l2 -4 l-2 -3 l4 -1 Z" fill="#46a646" transform="translate(-6 8)"/>`,
  menta: `<path d="M20 6 L24 9 L27 8 L29 12 L32 13 L32 18 L35 21 L33 25 L35 30 L32 34 L32 39 L28 42 L26 47 L22 49 L20 54 L18 49 L14 47 L12 42 L8 39 L8 34 L5 30 L7 25 L5 21 L8 18 L8 13 L11 12 L13 8 L16 9 Z" fill="#8fd48a"/>
    <path d="M20 10 L20 52 M20 22 L29 17 M20 30 L31 26 M20 38 L29 35 M20 22 L11 17 M20 30 L9 26 M20 38 L11 35" stroke="#5aa857" stroke-width="1.3" fill="none"/>`,
  insalata: `<path d="M20 58 C10 54 2 46 3 34 C2 28 6 24 5 18 C6 10 12 8 14 4 C18 6 22 2 26 4 C28 8 34 10 35 18 C34 24 38 28 37 34 C38 46 30 54 20 58 Z" fill="#c4e48a"/>
    <path d="M20 56 L20 12 M20 24 L30 16 M20 34 L33 28 M20 24 L10 16 M20 34 L7 28" stroke="#e8f5c8" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
};
LEAF.bacche = `<path d="M20 10 L14 30 M20 10 L26 30 M20 10 L20 38" stroke="#5a3a24" stroke-width="1.4" fill="none"/>
    <path d="M20 10 C14 4 8 8 10 12 C14 12 17 11 20 10 Z M20 10 C26 4 32 8 30 12 C26 12 23 11 20 10 Z" fill="#2f6b3f"/>
    <g fill="#b3122a"><circle cx="13" cy="34" r="6.5"/><circle cx="27" cy="34" r="6.5"/><circle cx="20" cy="44" r="7"/></g>
    <g fill="#fff" opacity=".75"><circle cx="11" cy="32" r="1.8"/><circle cx="25" cy="32" r="1.8"/><circle cx="18" cy="42" r="2"/></g>`;
/** un ciuffo folto: cinque foglie di alloro a ventaglio */
const CLUSTER = `<svg viewBox="-30 -10 100 80" xmlns="http://www.w3.org/2000/svg">
  ${[[-46, 0.7, -6], [46, 0.7, 6], [-22, 0.85, -2], [22, 0.85, 2], [0, 1, 0]].map(([r, k, dx]) =>
    `<g transform="translate(${20 + dx} 58) rotate(${r}) scale(${k}) translate(-20 -58)">${LEAF.alloro}</g>`).join("")}
</svg>`;
const BERRIES = `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><g fill="#b3122a"><circle cx="13" cy="16" r="7"/><circle cx="27" cy="16" r="7"/><circle cx="20" cy="27" r="7.5"/></g>
  <g fill="#fff" opacity=".75"><circle cx="11" cy="14" r="2"/><circle cx="25" cy="14" r="2"/><circle cx="18" cy="25" r="2.2"/></g></svg>`;
const leafSVG = (k) => `<svg viewBox="0 0 40 60" xmlns="http://www.w3.org/2000/svg">${LEAF[k]}</svg>`;

const CSS = `
.cr-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px; }
.cr-say { min-height:2.6em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.cr-say span { background:#fff; border-radius:16px; padding:5px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; animation: cr-pop .3s cubic-bezier(.2,1.6,.4,1); }
.cr-say b { color:var(--red); }
@keyframes cr-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.cr-top { position:relative; flex:1; min-height:0; width:100%; max-width:420px; display:grid; place-items:center; }
.cr-crown { position:relative; height:min(100%, 290px); aspect-ratio:1; transition: transform 1.1s cubic-bezier(.4,-0.3,.4,1.3), opacity .4s; z-index:3; }
.cr-crown svg.ring { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
.cr-crown .slot { position:absolute; width:27%; aspect-ratio:100/80; margin-left:-13.5%; margin-top:-10.8%; transform-origin:50% 50%; }
.cr-crown .berry { position:absolute; width:10%; aspect-ratio:1; margin-left:-5.5%; margin-top:-5.5%; z-index:2; transform:scale(0); transition: transform .35s cubic-bezier(.2,1.8,.4,1); }
.cr-crown .berry.on { transform:scale(1); }
.cr-crown .berry svg { width:100%; height:100%; display:block; filter: drop-shadow(0 1px 1px rgba(0,0,0,.3)); }
.cr-end { position:absolute; inset:0; z-index:40; background:rgba(40,8,16,.92); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; padding:20px;
  opacity:0; transition: opacity 1s; }
.cr-end.on { opacity:1; }
.cr-end .photo { width:min(76%, 340px); max-height:62%; aspect-ratio:3/4; border-radius:16px; overflow:hidden; box-shadow:0 0 0 6px #fff, 0 20px 50px rgba(0,0,0,.6); }
.cr-end .photo img { width:100%; height:100%; object-fit:cover; display:block; }
.cr-end h2 { margin:6px 0 0; color:#fff; font-family:var(--font-title); font-size:1.6rem; text-align:center; }
.cr-end p { margin:0; color:rgba(255,255,255,.88); font-size:1.05rem; text-align:center; }
.cr-crown .slot svg { width:100%; height:100%; display:block; filter: drop-shadow(0 2px 1px rgba(0,0,0,.25)); }
.cr-crown .slot.empty svg { opacity:.1; filter:none; }
.cr-crown .slot.next svg { opacity:.45; animation: cr-blink 1s ease-in-out infinite; }
@keyframes cr-blink { 50% { opacity:.15; } }
.cr-crown .slot.on { animation: cr-in .4s cubic-bezier(.2,1.8,.4,1); }
@keyframes cr-in { from { transform: var(--rot) scale(1.6); } to { transform: var(--rot); } }
.cr-crown.done { animation: cr-glow 1s ease-in-out infinite; }
@keyframes cr-glow { 50% { filter: drop-shadow(0 0 12px #e6cc8a); } }
.cr-lui { position:absolute; left:50%; bottom:0; height:76%; aspect-ratio:120/210; transform:translateX(-50%); opacity:0; transition: opacity .6s; z-index:2; }
.cr-lui svg { width:100%; height:100%; display:block; }
.cr-top.final .cr-lui { opacity:1; }
.cr-dottore { position:absolute; left:50%; top:0; transform:translateX(-50%) scale(.3); opacity:0; z-index:4; white-space:nowrap;
  font-family:var(--font-title); font-weight:700; font-size:2.6rem; color:var(--red); -webkit-text-stroke:3px #fff; paint-order:stroke fill;
  text-shadow: 0 4px 0 rgba(94,20,34,.3); transition: transform .6s cubic-bezier(.2,1.8,.4,1), opacity .3s; }
.cr-dottore.on { transform:translateX(-50%) scale(1); opacity:1; }
.cr-basket { width:100%; max-width:420px; border-radius:22px; padding:10px 8px;
  background: repeating-linear-gradient(45deg, #c9945a 0 8px, #b98450 8px 16px); box-shadow: inset 0 0 0 4px #9a6a3a, 0 4px 0 #7a5030, var(--shadow-sm); }
.cr-grid { display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; }
.cr-leaf { border:0; padding:4px 2px; border-radius:12px; background:rgba(255,248,236,.92); cursor:grab; touch-action:none; box-shadow: 0 2px 0 rgba(0,0,0,.15); }
.cr-leaf svg { width:100%; height:48px; display:block; pointer-events:none; }
.cr-leaf.used { visibility:hidden; }
.cr-leaf.lift { opacity:.35; }
.cr-ghost { position:absolute; z-index:20; width:54px; pointer-events:none; transform:translate(-50%,-50%) rotate(-10deg) scale(1.2); filter: drop-shadow(0 6px 6px rgba(0,0,0,.3)); }
.cr-ghost svg { width:100%; height:auto; display:block; }
.cr-fly { position:absolute; z-index:20; width:44px; pointer-events:none; transform:translate(-50%,-50%);
  transition: left .45s cubic-bezier(.4,0,.6,1), top .45s cubic-bezier(.3,-0.5,.7,1), transform .45s; }
.cr-fly svg { width:100%; height:auto; display:block; }
`;

export default class Corona extends Level {
  build() {
    const cfg = this.ctx.content.corona || {};
    this.cfg = cfg;
    this.need = cfg.need ?? 10;
    this.count = 0;
    this.busy = true;

    // nel cesto: tutto l'alloro necessario, 4 rametti di bacche rosse e qualche intruso (18 in tutto, 6×3)
    const others = ["basilico", "prezzemolo", "menta", "insalata"];
    this.berriesLeft = 4;
    const leaves = [...Array(this.need).fill("alloro"), ...Array(this.berriesLeft).fill("bacche"),
      ...Array(Math.max(0, 18 - this.need - this.berriesLeft)).fill(0).map((_, i) => others[i % others.length])];

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="cr-wrap">
      <div class="cr-say"></div>
      <div class="cr-top">
        <div class="cr-lui">${luiSVG({ mood: "smile" })}</div>
        <div class="cr-crown">${this.ringSVG()}</div>
        <div class="cr-dottore">${esc(cfg.win || "Dottore!")}</div>
      </div>
      <div class="cr-basket"><div class="cr-grid"></div></div>
    </div>`);
    this.stage.appendChild(wrap);
    this.sayBox = wrap.querySelector(".cr-say");
    this.top = wrap.querySelector(".cr-top");
    this.crown = wrap.querySelector(".cr-crown");
    this.lui = wrap.querySelector(".cr-lui");
    this.dottore = wrap.querySelector(".cr-dottore");
    this.grid = wrap.querySelector(".cr-grid");

    // ciuffi lungo tutto l'anello (il nastro resta in basso): ogni foglia messa ne fa spuntare due,
    // uno più dentro e uno più fuori, così alla fine la corona è fitta fitta
    const N = this.need * 2, clusters = [];
    for (let j = 0; j < N; j++) {
      const deg = -158 + (j * 316) / (N - 1);
      const a = (deg * Math.PI) / 180, r = j % 2 ? 40 : 32;
      const x = 50 + Math.sin(a) * r, y = 52 - Math.cos(a) * r;
      const tilt = deg + (deg < 0 ? 82 : -82) + (j % 2 ? 10 : -10);
      const rot = `rotate(${tilt.toFixed(1)}deg)`;
      const c = el(`<div class="slot empty" style="left:${x}%;top:${y}%;transform:${rot};--rot:${rot}">${CLUSTER}</div>`);
      this.crown.appendChild(c);
      clusters.push(c);
    }
    // ordine di riempimento: dai lati verso la fronte, alternando sinistra e destra
    const order = [];
    for (let k = 0; k < N / 2; k += 2) order.push([k, k + 1], [N - 1 - k, N - 2 - k]);
    this.slots = order.slice(0, this.need).map((pair) => pair.map((j) => clusters[j]).filter(Boolean));
    this.markNext();
    // posti per le bacche, sopra i ciuffi: ogni rametto ne mette due, simmetriche
    this.berrySpots = [[-125, 125], [-70, 70], [-28, 28], [-160, 160]].map((pair) => pair.map((deg) => {
      const a = (deg * Math.PI) / 180, x = 50 + Math.sin(a) * 36, y = 52 - Math.cos(a) * 36;
      const b = el(`<div class="berry" style="left:${x}%;top:${y}%">${BERRIES}</div>`);
      this.crown.appendChild(b);
      return b;
    }));

    for (const k of shuffle(leaves)) {
      const b = el(`<button class="cr-leaf" aria-label="foglia">${leafSVG(k)}</button>`);
      this.bindLeaf(b, k);
      this.grid.appendChild(b);
    }
    this.hud(`🌿 Alloro: 0/${this.need}`);
  }

  start() { this.busy = false; this.say(this.cfg.start); }

  say(t, giada = true) { this.sayBox.innerHTML = t ? `<span>${giada ? "<b>Giada:</b> " : ""}${esc(t)}</span>` : ""; }

  ringSVG() {
    return `<svg class="ring" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="52" r="36" fill="none" stroke="#8a5a36" stroke-width="5"/>
      <circle cx="50" cy="52" r="36" fill="none" stroke="#a8794d" stroke-width="2" stroke-dasharray="4 5"/>
      <path d="M40 88 C30 98 24 96 22 92 C26 90 32 88 40 86 Z M60 88 C70 98 76 96 78 92 C74 90 68 88 60 86 Z" fill="#9e2a3a"/>
      <circle cx="50" cy="88" r="5" fill="#7d1f2e"/>
    </svg>`;
  }

  markNext() { this.slots.forEach((pair, i) => pair.forEach((s) => s.classList.toggle("next", i === this.count))); }

  bindLeaf(b, kind) {
    let st = null, ghost = null;
    b.addEventListener("pointerdown", (e) => {
      if (this.busy) return;
      e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch {}
      st = { x: e.clientX, y: e.clientY };
    });
    b.addEventListener("pointermove", (e) => {
      if (!st) return;
      if (!ghost && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 8) {
        ghost = el(`<div class="cr-ghost">${leafSVG(kind)}</div>`);
        this.stage.appendChild(ghost);
        b.classList.add("lift");
      }
      if (ghost) {
        const s = this.stage.getBoundingClientRect();
        ghost.style.left = `${e.clientX - s.left}px`; ghost.style.top = `${e.clientY - s.top}px`;
      }
    });
    const end = (e) => {
      if (!st) return;
      const drag = !!ghost;
      st = null; b.classList.remove("lift"); ghost?.remove(); ghost = null;
      if (e.type === "pointercancel") return;
      if (!drag) return this.choose(b, kind, true);
      const r = this.crown.getBoundingClientRect();
      if (e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20) this.choose(b, kind, false);
    };
    b.addEventListener("pointerup", end);
    b.addEventListener("pointercancel", end);
  }

  choose(b, kind, fly) {
    if (this.busy || b.classList.contains("used")) return;
    if (kind === "bacche") {
      b.classList.add("used");
      const pair = this.berrySpots.find((p) => !p[0].classList.contains("on"));
      pair?.forEach((x) => x.classList.add("on"));
      this.ctx.sfx.pop();
      this.say(pick(this.cfg.berries || ["Le bacche rosse! Che eleganza."]));
      return;
    }
    if (kind !== "alloro") {
      this.ctx.sfx.wrong();
      b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
      this.say(this.cfg.wrong?.[kind] || "Quella non è alloro!");
      return;
    }
    b.classList.add("used");
    const pair = this.slots[this.count], slot = pair[0];
    this.count++;
    this.markNext();
    const place = () => {
      pair.forEach((c) => { c.classList.remove("empty", "next"); c.classList.add("on"); });
      this.ctx.sfx.pop();
      this.hud(`🌿 Alloro: ${this.count}/${this.need}`);
      if (this.count >= this.need) this.finish();
      else if (Math.random() < 0.5) this.say(pick(this.cfg.good || ["Alloro!"]));
    };
    if (!fly) return place();
    const s = this.stage.getBoundingClientRect(), a = b.getBoundingClientRect(), t = slot.getBoundingClientRect();
    const f = el(`<div class="cr-fly">${leafSVG("alloro")}</div>`);
    f.style.left = `${a.left + a.width / 2 - s.left}px`; f.style.top = `${a.top + a.height / 2 - s.top}px`;
    this.stage.appendChild(f);
    void f.offsetWidth;
    f.style.left = `${t.left + t.width / 2 - s.left}px`; f.style.top = `${t.top + t.height / 2 - s.top}px`;
    f.style.transform = "translate(-50%,-50%) scale(.6)";
    this.timeout(() => { f.remove(); place(); }, 450);
  }

  finish() {
    this.busy = true;
    this.crown.classList.add("done");
    this.ctx.sfx.chime();
    this.say(this.cfg.winLine);
    // la corona vola sulla testa di lui
    this.timeout(() => {
      this.top.classList.add("final");
      this.crown.classList.remove("done");
      const top = this.top.getBoundingClientRect(), c = this.crown.getBoundingClientRect();
      const luiH = top.height * 0.76;                         // altezza del disegno di lui
      const y = top.bottom - luiH + luiH * (24 / 210);        // sopra la fronte (y≈24 su 210)
      const sx = (luiH * (74 / 210)) / (c.width * 0.72);       // l'anello largo quanto la testa
      const dy = y - (c.top + c.height * 0.52);
      this.crown.style.transform = `translateY(${dy.toFixed(1)}px) scale(${sx.toFixed(3)}, ${(sx * 0.55).toFixed(3)})`;
    }, 900);
    this.timeout(() => { this.dottore.classList.add("on"); this.ctx.sfx.good(); }, 2100);
    // poi la sua foto della laurea
    this.timeout(() => {
      const lv = this.ctx.level;
      const end = el(`<div class="cr-end"><div class="slot"></div><h2>${esc(this.cfg.endTitle || "Dottore! 🎓")}</h2><p>${esc(this.cfg.endText || "")}</p>
        <button class="btn gold">${esc(this.cfg.continue || "Continua")} →</button></div>`);
      end.querySelector(".slot").replaceWith(photoEl(lv.memory?.photo, "La laurea"));
      end.querySelector("button").addEventListener("click", () => { this.ctx.sfx.tap(); end.remove(); this.onWin({ ownEnding: true }); });
      this.stage.appendChild(end);
      void end.offsetWidth;
      end.classList.add("on");
      this.ctx.sfx.win();
    }, 3600);
  }
}
