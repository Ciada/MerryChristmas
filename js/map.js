// Calendario dell'avvento: un paesino innevato di notte con 15 caselle ritagliate nel disegno
// (numeri in ordine sparso, come nei calendari veri) e una casella grande al centro per il regalo finale.
// Una casella nuova al giorno (vedi calendar.js). Le caselle superate restano aperte e mostrano il ricordo.
import { CONTENT } from "../content.js";
import { Save } from "./storage.js";
import { Sfx } from "./audio.js";
import { startSnow, confetti } from "./fx.js";
import { el, esc, toast, onLongPress } from "./ui.js";
import { daysUntil, fill, isPlayable } from "./calendar.js";

const TOTAL = CONTENT.levels.length;
const COLS = 4, ROWS = 5;
// posizione delle caselle nella griglia 4×5: [colonna, riga, larghezza, altezza]
const LAYOUT = {
  4: [0, 0], 12: [1, 0], 1: [2, 0], 9: [3, 0],
  10: [0, 1], 6: [1, 1], 13: [2, 1], 3: [3, 1],
  7: [0, 2], 2: [3, 2],
  14: [0, 3], 5: [3, 3],
  15: [0, 4, 2, 1], 8: [2, 4], 11: [3, 4],
  finale: [1, 2, 2, 2],
};

const BOW = `<svg class="bow" viewBox="0 0 120 70" xmlns="http://www.w3.org/2000/svg">
  <path d="M60 36 C40 4 6 6 8 30 C10 52 40 50 60 36 Z" fill="#f1d48c" stroke="#b9852c" stroke-width="3"/>
  <path d="M60 36 C80 4 114 6 112 30 C110 52 80 50 60 36 Z" fill="#f1d48c" stroke="#b9852c" stroke-width="3"/>
  <path d="M26 24 C36 22 48 28 56 34 M94 24 C84 22 72 28 64 34" stroke="#d9a441" stroke-width="3" fill="none"/>
  <path d="M54 40 L40 68 L50 64 L54 70 L58 42 Z M66 40 L80 68 L70 64 L66 70 L62 42 Z" fill="#d9a441"/>
  <ellipse cx="60" cy="37" rx="10" ry="9" fill="#d9a441" stroke="#b9852c" stroke-width="3"/>
</svg>`;

export function renderMap(app, { onPlay, onFinale, onGallery, celebrateId = null }) {
  const cal = CONTENT.calendar || {};
  const doneCount = Save.get().completed.length;
  const screen = el(`<section class="screen map-screen">
    <header class="map-header">
      <button class="icon-btn" data-act="gallery" aria-label="Ricordi">🖼️</button>
      <div class="titles">
        <h1 class="map-title">${esc(CONTENT.gameTitle)}</h1>
        <p class="map-sub">${doneCount ? `${doneCount}/${TOTAL} caselle aperte ❄` : esc(cal.subtitle || CONTENT.gameSubtitle)}</p>
      </div>
      <button class="icon-btn" data-act="sound" aria-label="Suono">${Save.get().sound ? "🔊" : "🔇"}</button>
    </header>
    <div class="cal-area"><div class="cal-board"></div></div>
    <p class="cal-foot"></p>
    <canvas class="snow-canvas"></canvas>
  </section>`);
  app.appendChild(screen);

  const area = screen.querySelector(".cal-area");
  const board = screen.querySelector(".cal-board");
  const foot = screen.querySelector(".cal-foot");
  const scene = `url("data:image/svg+xml,${encodeURIComponent(sceneSVG())}")`;
  board.style.backgroundImage = scene;

  const current = Save.current(TOTAL);
  const doors = [];

  // ---------- caselle dei livelli ----------
  for (const lv of CONTENT.levels) {
    const [c, r, w = 1, h = 1] = LAYOUT[lv.id] || [0, 0];
    const done = Save.isDone(lv.id);
    const playable = isPlayable(lv.id);
    const wait = daysUntil(lv.id);
    const state = done ? "open" : playable ? "today" : "closed";
    const d = el(`<button class="door ${state}" aria-label="Casella ${lv.id}: ${esc(lv.title)}">
      <span class="inside"><span class="ico">${esc(lv.icon || "★")}</span><span class="ttl">${esc(lv.title)}</span></span>
      <span class="panel"><span class="face front"><span class="n">${lv.id}</span>${state === "today" ? `<span class="tag">oggi</span>` : ""}</span><span class="face back"></span></span>
      ${done ? `<span class="star">★</span>` : ""}
    </button>`);
    d.style.gridArea = `${r + 1} / ${c + 1} / span ${h} / span ${w}`;
    if (done) loadThumb(d.querySelector(".inside"), lv.memory?.photo);
    d.addEventListener("click", () => {
      Sfx.unlock();
      if (done) { Sfx.tap(); return onPlay(lv.id); }
      if (playable) return openDoor(d, () => onPlay(lv.id));
      Sfx.wrong();
      d.classList.remove("shake"); void d.offsetWidth; d.classList.add("shake");
      if (!Save.isUnlocked(lv.id)) toast(fill(cal.lockedPrev || "Prima apri la casella {n}!", { n: lv.id - 1 }));
      else toast(fill(wait === 1 ? cal.lockedDay : cal.lockedDays, { d: wait }));
    });
    board.appendChild(d);
    doors.push({ id: lv.id, d });
  }

  // ---------- casella del regalo finale ----------
  const finaleOpen = current === null;
  const [fc, fr, fw, fh] = LAYOUT.finale;
  const fd = el(`<button class="door gift ${finaleOpen ? "today" : "closed"}" aria-label="${esc(CONTENT.ui.finaleNode)}">
    <span class="inside"><span class="ico">🎁</span><span class="ttl">${esc(CONTENT.ui.finaleNode)}</span></span>
    <span class="panel"><span class="face front"><span class="ribbon-v"></span><span class="ribbon-h"></span>${BOW}
      <span class="n">${esc(CONTENT.ui.finaleNode)}</span></span><span class="face back"></span></span>
  </button>`);
  fd.style.gridArea = `${fr + 1} / ${fc + 1} / span ${fh} / span ${fw}`;
  fd.addEventListener("click", () => {
    Sfx.unlock();
    if (!finaleOpen) {
      Sfx.wrong(); fd.classList.remove("shake"); void fd.offsetWidth; fd.classList.add("shake");
      return toast(cal.finaleLocked || "Il regalo si apre dopo la casella 15 ✨");
    }
    Sfx.chime();
    openDoor(fd, onFinale);
  });
  board.appendChild(fd);
  doors.push({ id: "finale", d: fd });

  // ---------- riga sotto: cosa succede oggi ----------
  if (current === null) foot.textContent = cal.finaleReady || "";
  else {
    const wait = daysUntil(current);
    const prevDone = Save.isUnlocked(current);
    foot.textContent = !prevDone ? "" :
      wait === 0 ? fill(cal.today, { n: current }) :
      wait === 1 ? fill(cal.tomorrow, { n: current }) : fill(cal.later, { n: current, d: wait });
  }

  // ---------- dimensioni: la tavola riempie lo spazio, il disegno continua sulle caselle ----------
  const layout = () => {
    const cs = getComputedStyle(area);
    const aw = area.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 16; // 16 = cornice
    const ah = area.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 16;
    if (!aw || !ah) return;
    const w = Math.min(aw, 460, ah * 0.78);
    const h = Math.min(ah, w * 1.6);
    board.style.width = `${w}px`;
    board.style.height = `${h}px`;
    const bw = board.clientWidth, bh = board.clientHeight;
    board.style.backgroundSize = `${bw}px ${bh}px`;
    for (const { d } of doors) {
      if (d.classList.contains("gift")) continue;
      const f = d.querySelector(".front");
      f.style.backgroundImage = scene;
      f.style.backgroundSize = `${bw}px ${bh}px`;
      f.style.backgroundPosition = `${-d.offsetLeft}px ${-d.offsetTop}px`;
    }
  };
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(area);

  if (celebrateId) {
    const target = doors.find((x) => x.id === celebrateId)?.d;
    if (target) setTimeout(() => {
      const r = target.getBoundingClientRect();
      confetti({ x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight, amount: 50, spread: 0.7 });
      Sfx.pop();
    }, 350);
  }

  // ---------- pulsanti header ----------
  screen.querySelector("[data-act=gallery]").addEventListener("click", () => { Sfx.tap(); onGallery(); });
  const sb = screen.querySelector("[data-act=sound]");
  sb.addEventListener("click", () => {
    Save.setSound(!Save.get().sound);
    sb.textContent = Save.get().sound ? "🔊" : "🔇";
    Sfx.unlock(); Sfx.tap();
  });

  // trucchi per i test:
  //  - tieni premuto il titolo 3 secondi -> supera la casella corrente (anche se non è ancora il suo giorno)
  //  - tieni premuto il sottotitolo 3 secondi -> modalità prova: tutte le caselle aperte senza aspettare
  onLongPress(screen.querySelector(".map-title"), 3000, () => {
    const c = Save.current(TOTAL);
    if (!c) return toast("Tutto già completato!");
    Save.complete(c);
    toast(`(test) Casella ${c} superata`);
    onPlay(null);
  });
  onLongPress(screen.querySelector(".map-sub"), 3000, () => {
    Save.setAllDays(!Save.get().allDays);
    toast(Save.get().allDays ? "(test) Tutti i giorni aperti" : "(test) Una casella al giorno");
    onPlay(null);
  });

  const stopSnow = startSnow(screen.querySelector(".snow-canvas"), { count: 50 });
  return () => { stopSnow(); ro.disconnect(); };
}

function openDoor(d, then) {
  if (d.classList.contains("opening")) return;
  Sfx.pop();
  d.classList.add("opening");
  setTimeout(then, 750);
}

/** Dentro la casella aperta: la foto del ricordo se c'è, altrimenti l'icona. */
function loadThumb(inside, src) {
  if (!src) return;
  const img = new Image();
  img.alt = "";
  img.onload = () => { inside.classList.add("has-photo"); inside.prepend(img); };
  img.src = src;
}

// ---------- il disegno: paesino innevato di notte ----------
function sceneSVG() {
  const W = 400, H = 640;
  let rnd = 7;
  const r = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
  const p = [];
  p.push(`<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0f1534"/><stop offset=".45" stop-color="#22305f"/><stop offset=".75" stop-color="#4a5d93"/><stop offset="1" stop-color="#7d8fbd"/>
    </linearGradient>
    <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
  </defs>`);
  p.push(`<rect width="${W}" height="${H}" fill="url(#sky)"/>`);
  for (let i = 0; i < 90; i++) {
    const rr = (r() * 1.5 + 0.5).toFixed(2);
    p.push(`<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * H * 0.55).toFixed(1)}" r="${rr}" fill="#fff" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`);
  }
  // luna
  p.push(`<circle cx="318" cy="84" r="44" fill="url(#glow)"/><circle cx="318" cy="84" r="24" fill="#fbf1cf"/><circle cx="328" cy="77" r="22" fill="#1a2245"/>`);
  // montagne lontane
  p.push(`<path d="M0 360 L60 290 L110 330 L180 250 L250 320 L300 280 L400 340 L400 420 L0 420 Z" fill="#6c7fae" opacity=".8"/>`);
  p.push(`<path d="M160 272 L180 250 L202 274 L190 270 L180 278 L170 270 Z M286 292 L300 280 L316 296 L304 293 Z" fill="#eef2fb"/>`);
  // colline innevate
  p.push(`<path d="M0 420 C80 380 160 400 220 410 C290 420 340 390 400 400 L400 640 L0 640 Z" fill="#dfe6f2"/>`);
  p.push(`<path d="M0 470 C90 440 180 470 260 460 C320 452 360 440 400 450 L400 640 L0 640 Z" fill="#eef2f8"/>`);
  // casette con le finestre accese
  const houses = [[18, 430, 54, "#b4473f"], [86, 452, 46, "#c98b3c"], [270, 440, 50, "#3f6e57"], [330, 424, 56, "#a8523a"], [150, 470, 40, "#7d5a8c"]];
  for (const [x, y, w, col] of houses) {
    const h = w * 0.8;
    p.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>`);
    p.push(`<path d="M${x - 6} ${y + 2} L${x + w / 2} ${y - w * 0.5} L${x + w + 6} ${y + 2} Z" fill="#5b3a2c"/>`);
    p.push(`<path d="M${x - 7} ${y + 3} L${x + w / 2} ${y - w * 0.5 - 2} L${x + w + 7} ${y + 3} L${x + w - 2} ${y - 2} L${x + w / 2} ${y - w * 0.36} L${x + 2} ${y - 2} Z" fill="#fff"/>`);
    p.push(`<rect x="${x + w * 0.16}" y="${y + h * 0.22}" width="${w * 0.24}" height="${h * 0.26}" fill="#ffd77a"/><rect x="${x + w * 0.6}" y="${y + h * 0.22}" width="${w * 0.24}" height="${h * 0.26}" fill="#ffd77a"/>`);
    p.push(`<rect x="${x + w * 0.4}" y="${y + h * 0.56}" width="${w * 0.2}" height="${h * 0.44}" fill="#4a3426"/>`);
  }
  // alberi
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="40" width="8" height="14" fill="#6d4a31"/>
    <path d="M0 -50 L26 -6 L13 -6 L34 40 L-34 40 L-13 -6 L-26 -6 Z" fill="#2f5d46"/>
    <path d="M0 -50 L10 -32 L3 -34 L0 -28 L-4 -34 L-10 -32 Z M-18 -4 L-6 -7 L0 -2 L7 -7 L19 -4 L13 -6 L-13 -6 Z" fill="#fff" opacity=".9"/></g>`;
  p.push(tree(120, 420, 0.7), tree(240, 410, 0.6), tree(384, 470, 0.8), tree(60, 520, 0.9));
  // grande albero di Natale
  p.push(`<g transform="translate(205 470)">
    <ellipse cx="0" cy="118" rx="80" ry="12" fill="#c9d3e3"/>
    <rect x="-10" y="92" width="20" height="26" fill="#6d4a31"/>
    <path d="M0 -150 L52 -70 L28 -70 L74 10 L42 10 L96 96 L-96 96 L-42 10 L-74 10 L-28 -70 L-52 -70 Z" fill="#2a5a41"/>
    <path d="M-52 -70 Q0 -50 52 -70 M-74 10 Q0 40 74 10 M-96 96 Q0 120 96 96" stroke="#fff" stroke-width="5" fill="none" opacity=".85"/>
    <g fill="#c0393f"><circle cx="-20" cy="-60" r="6"/><circle cx="30" cy="-20" r="7"/><circle cx="-44" cy="40" r="7"/><circle cx="50" cy="66" r="7"/><circle cx="-10" cy="80" r="7"/></g>
    <g fill="#d9a441"><circle cx="12" cy="-100" r="5"/><circle cx="-30" cy="-10" r="6"/><circle cx="18" cy="30" r="6"/><circle cx="-66" cy="84" r="6"/><circle cx="74" cy="90" r="5"/></g>
    <path d="M0 -176 L7 -160 L24 -160 L10 -150 L15 -133 L0 -143 L-15 -133 L-10 -150 L-24 -160 L-7 -160 Z" fill="#f1d48c" stroke="#d9a441" stroke-width="2"/>
  </g>`);
  // pacchetti sotto l'albero
  p.push(`<rect x="130" y="560" width="34" height="28" fill="#c0393f"/><rect x="144" y="560" width="6" height="28" fill="#f1d48c"/>
    <rect x="248" y="566" width="30" height="24" fill="#2f5d46"/><rect x="260" y="566" width="6" height="24" fill="#f1d48c"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${p.join("")}</svg>`;
}
