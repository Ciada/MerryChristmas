// Livello 16 — Arriva il Natale. In casa ci sono ancora le decorazioni d'autunno:
// lui aiuta Giada a toglierle (le tocca e finiscono nella scatola dell'autunno)
// e a mettere al loro posto quelle di Natale, trascinandole dalla cesta in basso.
// Ogni posto ha la sua decorazione: lucine alla finestra, corona sulla porta, albero nell'angolo…
// Quando è tutto addobbato fuori inizia a nevicare.
import { Level } from "./base.js";
import { el, esc, pick, shuffle } from "../js/ui.js";
import { giadaSVG } from "../js/characters.js";

const INK = "#6b5249";
const S = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;

/** punti lungo la curva di una ghirlanda (quadratica da (4,6) a (w-4,6) che scende al centro) */
const garlandPts = (w, sag, n) => Array.from({ length: n }, (_, i) => {
  const t = (i + 0.5) / n, x0 = 4, x1 = w - 4, cx = w / 2, cy = 6 + sag * 2;
  return [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * 6 + 2 * (1 - t) * t * cy + t * t * 6];
});
const leaf = (x, y, r, c) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r})" d="M0 -8 C6 -4 6 4 0 8 C-6 4 -6 -4 0 -8 Z" fill="${c}" ${S}/><path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r})" d="M0 -6 V6" stroke="${INK}" stroke-width="1" opacity=".5"/>`;
const AUT = ["#e0873a", "#c9573a", "#e8b04a", "#a8643a"];

// le decorazioni: per ogni posto quella d'autunno e quella di Natale (viewBox = proporzioni del posto)
const ITEMS = {
  window: {
    vb: [132, 38],
    autumn: () => `<path d="M4 6 Q66 38 128 6" fill="none" stroke="#8a6a4a" stroke-width="2"/>${garlandPts(132, 16, 9).map(([x, y], i) => leaf(x, y + 4, i * 40 - 60, AUT[i % 4])).join("")}`,
    xmas: () => `<path d="M4 6 Q66 38 128 6" fill="none" stroke="#3d5a45" stroke-width="2"/>${garlandPts(132, 16, 9).map(([x, y], i) => `<g class="ad-bulb" style="animation-delay:${(i % 3) * 0.4}s"><rect x="${(x - 2).toFixed(1)}" y="${(y - 1).toFixed(1)}" width="4" height="4" fill="#3d5a45"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 7).toFixed(1)}" rx="4" ry="6" fill="${["#f6d36b", "#e86a6a", "#7cc0e8", "#8fd08f"][i % 4]}" ${S}/></g>`).join("")}`,
  },
  door: {
    vb: [64, 64],
    autumn: () => `<circle cx="32" cy="32" r="21" fill="none" stroke="#a8643a" stroke-width="7"/>${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return leaf(32 + Math.cos(a) * 21, 32 + Math.sin(a) * 21, (a * 180) / Math.PI + 90, AUT[i % 4]); }).join("")}<circle cx="32" cy="12" r="3" fill="#7a4a2a" ${S}/>`,
    xmas: () => `<circle cx="32" cy="32" r="21" fill="none" stroke="#3f6e4e" stroke-width="10"/>${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return `<path transform="translate(${(32 + Math.cos(a) * 21).toFixed(1)} ${(32 + Math.sin(a) * 21).toFixed(1)}) rotate(${((a * 180) / Math.PI).toFixed(0)})" d="M-6 0 L0 -4 L6 0 L0 4 Z" fill="${i % 2 ? "#4f8a5f" : "#2f5a3e"}"/>`; }).join("")}${[[14, 22], [50, 24], [18, 46], [46, 44], [30, 11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#d23a3a" ${S}/>`).join("")}<path d="M32 52 L22 46 L22 58 Z M32 52 L42 46 L42 58 Z" fill="#d23a3a" ${S}/><circle cx="32" cy="52" r="3" fill="#b02a2a" ${S}/><path d="M30 54 L26 63 M34 54 L38 63" stroke="#d23a3a" stroke-width="3" stroke-linecap="round"/>`,
  },
  pot: {
    vb: [60, 56],
    autumn: () => `<ellipse cx="18" cy="38" rx="12" ry="14" fill="#e0873a" ${S}/><ellipse cx="42" cy="38" rx="12" ry="14" fill="#e0873a" ${S}/><ellipse cx="30" cy="38" rx="12" ry="16" fill="#eb9a48" ${S}/><path d="M30 22 C30 16 32 12 36 10" stroke="#6b7a3a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M34 16 C42 10 50 14 50 20 C44 22 38 20 34 16 Z" fill="#8a9a4a" ${S}/>`,
    xmas: () => `<path d="M18 38 L42 38 L39 55 L21 55 Z" fill="#c9a24a" ${S}/><rect x="16" y="34" width="28" height="6" rx="2" fill="#e0bd5e" ${S}/>${[0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="30" cy="10" rx="5.5" ry="11" transform="rotate(${i * 60} 30 21)" fill="#d23a3a" ${S}/>`).join("")}<circle cx="30" cy="21" r="3.5" fill="#f2c94c" ${S}/><path d="M12 34 C14 28 20 28 24 32 M48 34 C46 28 40 28 36 32" stroke="#3f6e4e" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  },
  shelf: {
    vb: [52, 56],
    autumn: () => `<path d="M6 30 L46 30 L42 54 L10 54 Z" fill="#c9a06a" ${S}/><path d="M8 38 H44 M9 46 H43 M18 30 L16 54 M26 30 V54 M34 30 L36 54" stroke="#8a6a4a" stroke-width="1.2"/>${[[16, 24], [30, 20], [40, 26]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="9" fill="#8a5a3a" ${S}/><path d="M${x - 5} ${y - 2} l5 3 l5 -3 M${x - 5} ${y + 3} l5 3 l5 -3" stroke="#5a3a24" stroke-width="1.2" fill="none"/>`).join("")}<ellipse cx="24" cy="29" rx="4" ry="5" fill="#b07a3a" ${S}/><path d="M20 26 Q24 22 28 26 Z" fill="#6b4a2a" ${S}/>`,
    xmas: () => `<path d="M12 44 L40 44 L44 54 L8 54 Z" fill="#b02a2a" ${S}/><circle cx="26" cy="26" r="20" fill="#dff1fb" opacity=".9" ${S}/><path d="M26 12 L34 30 L18 30 Z M26 20 L36 38 L16 38 Z" fill="#3f6e4e" ${S}/><rect x="24" y="38" width="4" height="5" fill="#8a5a3a"/>${[[14, 18], [36, 16], [20, 34], [38, 30], [28, 12], [12, 28]].map(([x, y]) => `<circle class="ad-flake" cx="${x}" cy="${y}" r="1.5" fill="#fff"/>`).join("")}<path d="M14 14 Q18 9 24 8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`,
  },
  floor: {
    vb: [60, 116],
    autumn: () => `<path d="M20 78 C14 90 16 108 22 114 L38 114 C44 108 46 90 40 78 Z" fill="#c98a4a" ${S}/><rect x="20" y="74" width="20" height="6" rx="2" fill="#a8643a" ${S}/>${[[30, 8, 0], [18, 18, -18], [42, 16, 18], [12, 34, -28], [48, 32, 26]].map(([x, y, r]) => `<path d="M30 76 Q${(30 + x) / 2} ${(76 + y) / 2 + 10} ${x} ${y + 10}" stroke="#8a6a4a" stroke-width="2" fill="none"/><ellipse cx="${x}" cy="${y + 6}" rx="3.5" ry="8" transform="rotate(${r} ${x} ${y + 6})" fill="#e8b04a" ${S}/>`).join("")}${leaf(22, 52, -40, "#c9573a")}${leaf(40, 46, 40, "#e0873a")}`,
    xmas: () => `<rect x="22" y="98" width="16" height="16" rx="2" fill="#b02a2a" ${S}/><rect x="27" y="90" width="6" height="9" fill="#8a5a3a" ${S}/><path d="M30 10 L46 40 L38 40 L52 66 L42 66 L58 92 L2 92 L18 66 L8 66 L22 40 L14 40 Z" fill="#3f6e4e" ${S}/><path d="M14 52 Q30 60 46 50 M10 78 Q30 88 50 76" stroke="#f2c94c" stroke-width="2" fill="none"/>${[[24, 46, "#d23a3a"], [38, 58, "#7cc0e8"], [20, 72, "#f2c94c"], [42, 82, "#d23a3a"], [30, 34, "#f2c94c"], [32, 72, "#e86a9a"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}" ${S}/>`).join("")}<path d="M30 0 L33 7 L40 7 L34 11 L36 18 L30 14 L24 18 L26 11 L20 7 L27 7 Z" fill="#f2c94c" ${S}/>`,
  },
  mat: {
    vb: [86, 26],
    autumn: () => `<rect x="2" y="2" width="82" height="22" rx="5" fill="#b8865a" ${S}/><rect x="6" y="6" width="74" height="14" rx="3" fill="none" stroke="#8a5a3a" stroke-width="1.4" stroke-dasharray="3 3"/>${leaf(26, 13, 60, "#e0873a")}${leaf(43, 13, 90, "#c9573a")}${leaf(60, 13, 120, "#e8b04a")}`,
    xmas: () => `<rect x="2" y="2" width="82" height="22" rx="5" fill="#c23a3a" ${S}/><rect x="6" y="6" width="74" height="14" rx="3" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="3 3"/>${[22, 43, 64].map((x) => `<g stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M${x} 7 V19 M${x - 5.2} 10 L${x + 5.2} 16 M${x - 5.2} 16 L${x + 5.2} 10"/></g>`).join("")}`,
  },
};
// posti nella stanza (viewBox 360×400): x, y, larghezza, altezza
const SLOTS = {
  window: [20, 50, 132, 38],
  door: [251, 128, 64, 64],
  pot: [34, 208, 60, 56],
  shelf: [110, 208, 52, 56],
  floor: [178, 220, 60, 116],
  mat: [240, 330, 86, 26],
};
const ORDER = Object.keys(SLOTS);
const art = (kind, season) => `<svg viewBox="0 0 ${ITEMS[kind].vb.join(" ")}" xmlns="http://www.w3.org/2000/svg" overflow="visible">${ITEMS[kind][season]()}</svg>`;

const ROOM = `<svg class="ad-room-bg" viewBox="0 0 360 400" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="ad-wall" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#f4e6cf"/><path d="M12 0 V24" stroke="#ecd9bb" stroke-width="6"/></pattern>
    <linearGradient id="ad-out" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c98a"/><stop offset="1" stop-color="#f3dcb0"/></linearGradient>
    <linearGradient id="ad-out-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f93b8"/><stop offset="1" stop-color="#c9d6ea"/></linearGradient>
  </defs>
  <rect width="360" height="336" fill="url(#ad-wall)"/>
  <rect y="330" width="360" height="70" fill="#c99a6a"/><path d="M0 352 H360 M0 376 H360 M60 330 V352 M180 330 V352 M300 330 V352 M120 352 V376 M240 352 V376 M40 376 V400 M200 376 V400 M320 376 V400" stroke="#a87a4e" stroke-width="1.5"/>
  <rect y="326" width="360" height="8" fill="#e8d2b0" stroke="${INK}" stroke-width="1"/>
  <!-- finestra: fuori autunno, poi neve -->
  <g class="ad-out-autumn"><rect x="30" y="66" width="112" height="120" fill="url(#ad-out)"/>
    <circle cx="116" cy="94" r="12" fill="#fff1c4"/>
    <path d="M30 160 Q86 146 142 158 V186 H30 Z" fill="#d9a05b"/>
    <g><rect x="58" y="128" width="4" height="30" fill="#7a4a2a"/><circle cx="60" cy="122" r="16" fill="#e0873a"/><circle cx="50" cy="128" r="10" fill="#c9573a"/>
    <rect x="108" y="134" width="4" height="26" fill="#7a4a2a"/><circle cx="110" cy="128" r="13" fill="#e8b04a"/></g></g>
  <g class="ad-out-winter"><rect x="30" y="66" width="112" height="120" fill="url(#ad-out-w)"/>
    <path d="M30 156 Q86 142 142 154 V186 H30 Z" fill="#fff"/>
    <g><rect x="58" y="134" width="4" height="22" fill="#7a4a2a"/><path d="M60 102 L76 140 L44 140 Z" fill="#3f6e4e"/><path d="M60 102 L68 120 L52 120 Z" fill="#fff" opacity=".85"/>
    <rect x="108" y="140" width="4" height="18" fill="#7a4a2a"/><path d="M110 114 L122 146 L98 146 Z" fill="#4f7d5f"/><path d="M110 114 L116 128 L104 128 Z" fill="#fff" opacity=".85"/></g>
    <g class="ad-snow-out">${Array.from({ length: 18 }, (_, i) => `<circle cx="${34 + ((i * 37) % 104)}" cy="${70 + ((i * 53) % 110)}" r="${1.2 + (i % 3) * 0.6}" fill="#fff" style="animation-delay:${(i % 6) * 0.5}s"/>`).join("")}</g></g>
  <rect x="26" y="62" width="120" height="128" fill="none" stroke="#fbf6ee" stroke-width="8"/><rect x="26" y="62" width="120" height="128" fill="none" stroke="${INK}" stroke-width="1.5"/>
  <path d="M86 62 V190 M26 126 H146" stroke="#fbf6ee" stroke-width="5"/>
  <rect x="20" y="190" width="132" height="8" rx="2" fill="#fbf6ee" stroke="${INK}" stroke-width="1.5"/>
  <!-- porta -->
  <rect x="236" y="110" width="94" height="220" rx="4" fill="#5f8a74" stroke="${INK}" stroke-width="1.8"/>
  <rect x="248" y="200" width="70" height="52" rx="3" fill="none" stroke="#4a7260" stroke-width="3"/><rect x="248" y="262" width="70" height="56" rx="3" fill="none" stroke="#4a7260" stroke-width="3"/>
  <circle cx="318" cy="228" r="4.5" fill="#e0bd5e" stroke="${INK}" stroke-width="1.2"/>
  <!-- mobiletto -->
  <rect x="24" y="262" width="146" height="66" rx="4" fill="#d9b58a" stroke="${INK}" stroke-width="1.8"/>
  <rect x="20" y="258" width="154" height="8" rx="3" fill="#c89c6c" stroke="${INK}" stroke-width="1.5"/>
  <path d="M97 268 V324" stroke="${INK}" stroke-width="1.2"/><circle cx="90" cy="296" r="2.5" fill="${INK}"/><circle cx="104" cy="296" r="2.5" fill="${INK}"/>
  <!-- scatola dell'autunno -->
  <g class="ad-box"><path d="M8 356 L72 356 L68 396 L12 396 Z" fill="#c9a06a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M8 356 L16 344 L64 344 L72 356" fill="#b8865a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path transform="translate(40 376) rotate(30)" d="M0 -9 C7 -4 7 4 0 9 C-7 4 -7 -4 0 -9 Z" fill="#e0873a" stroke="${INK}" stroke-width="1.2"/></g>
</svg>`;

const CSS = `
.ad-wrap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding:50px 12px 12px; gap:8px; }
.ad-say { min-height:2.4em; max-width:420px; display:flex; align-items:center; justify-content:center; text-align:center; }
.ad-say span { background:#fff; border-radius:16px; padding:5px 12px; box-shadow:0 3px 0 rgba(158,42,58,.22), var(--shadow-sm);
  font-family:var(--font-title); font-weight:600; font-size:1rem; line-height:1.25; animation: ad-pop .3s cubic-bezier(.2,1.6,.4,1); }
@keyframes ad-pop { from { transform:scale(.5); opacity:0 } to { transform:none; opacity:1 } }
.ad-stage { flex:1; min-height:0; width:100%; display:flex; align-items:center; justify-content:center; }
.ad-room { position:relative; width:300px; height:333px; border-radius:20px; overflow:hidden; box-shadow:var(--shadow); background:#f4e6cf; }
.ad-room-bg { position:absolute; inset:0; width:100%; height:100%; display:block; }
.ad-out-winter { opacity:0; transition: opacity 1.6s ease; }
.ad-room.winter .ad-out-winter { opacity:1; }
.ad-snow-out circle { animation: ad-fall 3s linear infinite; }
@keyframes ad-fall { from { transform: translateY(-14px); opacity:0 } 20% { opacity:1 } to { transform: translateY(20px); opacity:0 } }
.ad-slot { position:absolute; display:flex; align-items:center; justify-content:center; }
.ad-slot > svg { width:100%; height:100%; overflow:visible; }
.ad-slot.autumn { cursor:pointer; }
.ad-slot.autumn:hover > svg { filter: drop-shadow(0 0 4px rgba(224,135,58,.8)); }
.ad-slot.empty { border:2px dashed rgba(107,82,73,.35); border-radius:12px; }
.ad-slot.over { border-color: var(--red); background: rgba(255,255,255,.35); }
.ad-slot.go { transition: transform .7s cubic-bezier(.5,-0.3,.6,1), opacity .7s; pointer-events:none; }
.ad-slot.in > svg { animation: ad-in .5s cubic-bezier(.2,1.6,.4,1); }
@keyframes ad-in { from { transform: scale(.3); } to { transform:none; } }
.ad-slot.no > svg { animation: ad-no .4s; }
@keyframes ad-no { 25% { transform: translateX(-5px) } 75% { transform: translateX(5px) } }
.ad-bulb ellipse { animation: ad-tw 1.2s ease-in-out infinite; animation-delay: inherit; }
@keyframes ad-tw { 50% { opacity:.45; } }
.ad-giada { position:absolute; left:27%; bottom:1%; width:17%; pointer-events:none; }
.ad-giada svg { width:100%; height:auto; display:block; }
.ad-tray { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; width:100%; max-width:440px; min-height:64px;
  background:#fff8ee; border-radius:18px; padding:8px; box-shadow:var(--shadow-sm); }
.ad-item { -webkit-user-select:none; user-select:none; -webkit-user-drag:none; -webkit-touch-callout:none; width:64px; height:64px; border-radius:14px; border:2px solid rgba(158,42,58,.15); background:#fff; padding:6px; touch-action:none; cursor:grab; display:flex; align-items:center; justify-content:center; }
.ad-item svg { max-width:100%; max-height:100%; overflow:visible; }
.ad-item.sel { border-color: var(--red); box-shadow: 0 0 0 3px rgba(158,42,58,.15); }
.ad-item.lifted { opacity:.3; }
.ad-ghost { position:fixed; z-index:50; width:72px; height:72px; pointer-events:none; transform:translate(-50%,-50%) scale(1.15); filter: drop-shadow(0 6px 8px rgba(0,0,0,.25)); display:flex; align-items:center; justify-content:center; }
.ad-ghost svg { max-width:100%; max-height:100%; overflow:visible; }
`;

export default class Addobbi extends Level {
  build() {
    this._ro?.disconnect();
    this._ghostCleanup?.();
    this._dragStops = [];
    const cfg = this.ctx.content.addobbi || {};
    this.cfg = cfg;
    this.state = Object.fromEntries(ORDER.map((k) => [k, "autumn"])); // autumn → empty → xmas
    this.placed = 0;
    this.sel = null;

    this.stage.appendChild(el(`<style>${CSS}</style>`));
    const wrap = el(`<div class="ad-wrap"><div class="ad-say"></div>
      <div class="ad-stage"><div class="ad-room">${ROOM}<div class="ad-giada">${giadaSVG({ mood: "smile" })}</div></div></div>
      <div class="ad-tray"></div></div>`);
    this.stage.appendChild(wrap);
    this.sayBox = wrap.querySelector(".ad-say");
    this.room = wrap.querySelector(".ad-room");
    this.tray = wrap.querySelector(".ad-tray");
    this.giada = wrap.querySelector(".ad-giada");
    // la stanza mantiene le proporzioni 360×400 nello spazio disponibile
    const box = wrap.querySelector(".ad-stage");
    const fit = () => {
      const w = Math.min(box.clientWidth, (box.clientHeight * 360) / 400);
      if (w > 0) { this.room.style.width = `${w}px`; this.room.style.height = `${(w * 400) / 360}px`; }
    };
    if (window.ResizeObserver) { const ro = new ResizeObserver(fit); ro.observe(box); this._ro = ro; }
    this.timeout(fit, 0);

    this.slots = {};
    for (const k of ORDER) {
      const [x, y, w, h] = SLOTS[k];
      const s = el(`<div class="ad-slot autumn" data-k="${k}">${art(k, "autumn")}</div>`);
      Object.assign(s.style, { left: `${(x / 360) * 100}%`, top: `${(y / 400) * 100}%`, width: `${(w / 360) * 100}%`, height: `${(h / 400) * 100}%` });
      this.listen(s, "click", () => this.tapSlot(k));
      this.room.insertBefore(s, this.giada);
      this.slots[k] = s;
    }
    for (const k of shuffle([...ORDER])) {
      const b = el(`<button class="ad-item" data-k="${k}" aria-label="${esc((cfg.names || {})[k] || k)}">${art(k, "xmas")}</button>`);
      this.bindDrag(b, k);
      this.tray.appendChild(b);
    }
    this.updateHud();
  }

  start() { this.say(this.cfg.start || "Via l'autunno, arriva il Natale! Tocca le decorazioni d'autunno per toglierle."); }

  updateHud() { this.hud(`🎄 ${(this.cfg.countLabel || "Addobbi {n}/{t}").replace("{n}", this.placed).replace("{t}", ORDER.length)}`); }
  say(t, mood = "talk") {
    this.sayBox.innerHTML = t ? `<span>${esc(t)}</span>` : "";
    this.giada.innerHTML = giadaSVG({ mood });
  }

  /** tocco su un posto: se c'è la decorazione d'autunno va nella scatola; se è vuoto e c'è una decorazione scelta, la mette */
  tapSlot(k) {
    if (this.won) return;
    if (this.state[k] === "autumn") return this.removeAutumn(k);
    if (this.state[k] === "empty" && this.sel) this.drop(this.sel, k);
  }

  removeAutumn(k) {
    const s = this.slots[k];
    this.state[k] = "going";
    const r = this.room.getBoundingClientRect(), b = s.getBoundingClientRect();
    // vola nella scatola dell'autunno (in basso a sinistra)
    const tx = r.left + r.width * (40 / 360) - (b.left + b.width / 2), ty = r.top + r.height * (370 / 400) - (b.top + b.height / 2);
    s.classList.add("go");
    s.style.transform = `translate(${tx}px, ${ty}px) scale(.25) rotate(-20deg)`;
    s.style.opacity = "0";
    this.ctx.sfx.pop();
    this.ctx.sfx.crunch?.();
    const first = ORDER.every((q) => this.state[q] !== "empty" && this.state[q] !== "xmas");
    this.say(first ? (this.cfg.afterFirst || "Ora trascina quella di Natale al suo posto.") : pick(this.cfg.removed || ["Ciao autunno! 🍂"]));
    this.timeout(() => {
      s.classList.remove("go", "autumn");
      s.style.transform = ""; s.style.opacity = "";
      s.innerHTML = "";
      s.classList.add("empty");
      this.state[k] = "empty";
    }, 720);
  }

  /** trascina (o tocca e poi tocca il posto) una decorazione di Natale dalla cesta */
  bindDrag(b, kind) {
    let start = null, ghost = null, over = null;
    const slotAt = (x, y) => {
      let best = null, bd = 1e9;
      for (const k of ORDER) {
        const r = this.slots[k].getBoundingClientRect(), pad = 18;
        if (x < r.left - pad || x > r.right + pad || y < r.top - pad || y > r.bottom + pad) continue;
        const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
        if (d < bd) { bd = d; best = k; }
      }
      return best;
    };
    const setOver = (k) => {
      if (over === k) return;
      if (over) this.slots[over].classList.remove("over");
      over = k;
      if (k && this.state[k] === "empty") this.slots[k].classList.add("over");
    };
    // durante il trascinamento si ascolta tutta la finestra (non solo il bottone):
    // così il rilascio arriva sempre, ovunque si alzi il dito, e niente resta "appeso"
    const move = (e) => {
      if (!start || e.pointerId !== start.id) return;
      if (!ghost && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) {
        ghost = el(`<div class="ad-ghost">${art(kind, "xmas")}</div>`);
        document.body.appendChild(ghost);
        b.classList.add("lifted");
        this.ctx.sfx.tap();
      }
      if (ghost) {
        e.preventDefault();
        ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`;
        setOver(slotAt(e.clientX, e.clientY));
      }
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("blur", cancel);
      if (ghost) { ghost.remove(); ghost = null; }
      b.classList.remove("lifted");
      setOver(null);
      start = null;
    };
    const up = (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dragged = !!ghost;
      const k = dragged ? slotAt(e.clientX, e.clientY) : null;
      stop();
      if (dragged) { if (k) this.drop(kind, k); return; }
      // tocco: seleziona (poi si tocca il posto)
      this.tray.querySelectorAll(".ad-item.sel").forEach((q) => q.classList.remove("sel"));
      if (this.sel === kind) { this.sel = null; return; }
      this.sel = kind;
      b.classList.add("sel");
      this.ctx.sfx.tap();
    };
    const cancel = () => { if (start) stop(); };
    this.listen(b, "pointerdown", (e) => {
      if (this.won || (e.button !== undefined && e.button > 0)) return;
      e.preventDefault();
      if (start) stop(); // un trascinamento rimasto a metà si chiude
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      window.addEventListener("pointermove", move, { passive: false });
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", cancel);
      window.addEventListener("blur", cancel);
    });
    this.listen(b, "dragstart", (e) => e.preventDefault());
    (this._dragStops ||= []).push(cancel);
    this._ghostCleanup = () => { (this._dragStops || []).forEach((f) => f()); document.querySelectorAll(".ad-ghost").forEach((g) => g.remove()); };
  }

  drop(kind, k) {
    const s = this.slots[k];
    if (this.state[k] === "xmas" || this.state[k] === "going") return;
    if (this.state[k] === "autumn") {
      this.ctx.sfx.wrong();
      s.classList.remove("no"); void s.offsetWidth; s.classList.add("no");
      return this.say(this.cfg.notEmpty || "Prima togli quella d'autunno!");
    }
    if (kind !== k) {
      this.ctx.sfx.wrong();
      s.classList.remove("over");
      return this.say(pick(this.cfg.wrongSpot || ["Lì? Mah… non ci sta bene."]));
    }
    this.state[k] = "xmas";
    this.placed++;
    this.sel = null;
    s.classList.remove("empty", "over");
    s.classList.add("in");
    s.innerHTML = art(k, "xmas");
    this.tray.querySelector(`.ad-item[data-k="${k}"]`)?.remove();
    this.ctx.sfx.good();
    this.updateHud();
    if (this.placed >= ORDER.length) return this.finish();
    this.say((this.cfg.placed || {})[k] || "Perfetto!", "smile");
  }

  finish() {
    this.room.classList.add("winter");
    this.tray.style.visibility = "hidden";
    this.ctx.sfx.chime();
    this.say(this.cfg.win || "È arrivato il Natale! ❤", "smile");
    this.timeout(() => this.onWin(), 3200);
  }

  destroy() { this._ghostCleanup?.(); this._ro?.disconnect(); super.destroy(); }
}
