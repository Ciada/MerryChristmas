// Calendario dell'avvento a forma di baita di montagna (orizzontale): 17 finestrelle di carta regalo,
// 1 + 4 nel timpano sotto il tetto innevato e 2 file da 6 nella parete di tronchi. Numeri in ordine sparso,
// come nei calendari veri. Lucine lungo il tetto, fumo dal camino. Quando sono tutte aperte compare il regalo.
// Una casella nuova al giorno (vedi calendar.js). Le caselle superate mostrano l'icona del ricordo;
// le foto vanno in un mazzo di polaroid sempre visibile sotto il calendario (toccalo per vederle tutte).
import { CONTENT } from "../content.js";
import { Save } from "./storage.js";
import { Sfx } from "./audio.js";
import { startSnow, confetti } from "./fx.js";
import { el, esc, toast, onLongPress } from "./ui.js";
import { daysUntil, fill, isPlayable } from "./calendar.js";
import { ICONS } from "./icons.js";
import { langButton } from "./i18n.js";

const TOTAL = CONTENT.levels.length;
// la baita: disegno 600 × 460; le caselle (lato 76) stanno nel timpano (1 + 4) e nella parete (6 + 6)
const VB_W = 600, VB_H = 460, CELL = 76;
const SLOTS = [
  [262, 80],
  [138, 166], [222, 166], [306, 166], [390, 166],
  [52, 252], [136, 252], [220, 252], [304, 252], [388, 252], [472, 252],
  [52, 338], [136, 338], [220, 338], [304, 338], [388, 338], [472, 338],
];
// numeri sparsi come nei calendari veri, nell'ordine delle caselle qui sopra
const GRID = [17, 4, 12, 1, 16, 9, 10, 6, 13, 3, 7, 15, 2, 14, 11, 5, 8];
const PAPERS = 6; // fantasie di carta regalo (classi .p0 … .p5 in style.css)

export function renderMap(app, { onPlay, onFinale, onGallery, celebrateId = null }) {
  const cal = CONTENT.calendar || {};
  const doneCount = Save.get().completed.length;
  const screen = el(`<section class="screen map-screen">
    <header class="map-header">
      <button class="icon-btn" data-act="gallery" aria-label="Ricordi">🖼️</button>
      <div class="titles">
        <h1 class="map-title">${esc(CONTENT.gameTitle)}</h1>
        <p class="map-sub">${doneCount ? `${doneCount}/${TOTAL} caselle aperte ★` : esc(cal.subtitle || CONTENT.gameSubtitle)}</p>
      </div>
      <span class="bar-right"><span class="lang-slot"></span><button class="icon-btn" data-act="sound" aria-label="Suono">${Save.get().sound ? "🔊" : "🔇"}</button></span>
    </header>
    <div class="cal-area"><div class="cal-board chalet">${sceneSVG()}${chaletSVG()}<div class="cal-grid"></div></div></div>
    <div class="cal-foot"><button class="deck" aria-label="${esc(CONTENT.ui?.galleryTitle || "I nostri ricordi")}"></button><span class="msg"></span></div>
    <canvas class="snow-canvas"></canvas>
  </section>`);
  screen.querySelector(".lang-slot").replaceWith(langButton());
  app.appendChild(screen);

  const area = screen.querySelector(".cal-area");
  const board = screen.querySelector(".cal-board");
  const grid = screen.querySelector(".cal-grid");
  const foot = screen.querySelector(".cal-foot .msg");
  const deck = screen.querySelector(".deck");
  buildDeck(deck, celebrateId);
  deck.addEventListener("click", () => { Sfx.unlock(); Sfx.tap(); onGallery(); });
  const current = Save.current(TOTAL);
  const doors = [];

  GRID.forEach((id, i) => {
    const paper = `p${(i * 5 + Math.floor(i / 6)) % PAPERS}`;
    const isFinale = id === "finale";
    const lv = isFinale ? null : CONTENT.levels.find((l) => l.id === id);
    const done = isFinale ? false : Save.isDone(id);
    const playable = isFinale ? current === null : isPlayable(id);
    const state = done ? "open" : playable ? "today" : "closed";
    const label = isFinale ? CONTENT.ui.finaleNode : lv.title;
    const badge = isFinale ? "🎁" : id;
    // niente sportello: chiusa = carta regalo col numero, superata = icona e titolo del ricordo
    const d = el(`<button class="door ${paper} ${state} ${isFinale ? "gift" : ""}" aria-label="${isFinale ? esc(label) : `Casella ${id}: ${esc(label)}`}">
      ${done
        ? `<span class="inside"><span class="ico">${ICONS[id] || ""}</span><span class="ttl">${esc(label)}</span></span>`
        : `<span class="front"><span class="n">${badge}</span>${state === "today" ? `<span class="tag">${isFinale ? "apri!" : "oggi"}</span>` : ""}</span>`}
    </button>`);
    d.style.animationDelay = `${i * 35}ms`;
    const [sx, sy] = SLOTS[i];
    Object.assign(d.style, { left: `${(sx / VB_W) * 100}%`, top: `${(sy / VB_H) * 100}%`, width: `${(CELL / VB_W) * 100}%`, height: `${(CELL / VB_H) * 100}%` });
    if (state === "today") d.style.zIndex = 3;

    d.addEventListener("click", () => {
      Sfx.unlock();
      if (isFinale) {
        if (!playable) return refuse(d, cal.finaleLocked || "Il regalo si apre dopo l'ultima casella ✨");
        Sfx.chime();
        return openDoor(d, onFinale);
      }
      if (done) { Sfx.tap(); return onPlay(id); }
      if (playable) return openDoor(d, () => onPlay(id));
      const wait = daysUntil(id);
      if (!Save.isUnlocked(id)) refuse(d, fill(cal.lockedPrev || "Prima apri la casella {n}!", { n: id - 1 }));
      else refuse(d, fill(wait === 1 ? cal.lockedDay : cal.lockedDays, { d: wait }));
    });
    grid.appendChild(d);
    doors.push({ id, d });
  });

  // ---------- riga sotto: cosa succede oggi ----------
  let msg = "";
  if (current === null) msg = cal.finaleReady || "";
  else if (Save.isUnlocked(current)) {
    const wait = daysUntil(current);
    msg = wait === 0 ? fill(cal.today, { n: current }) : wait === 1 ? fill(cal.tomorrow, { n: current }) : fill(cal.later, { n: current, d: wait });
  }
  foot.textContent = msg;
  foot.hidden = !msg;
  // tutte aperte: la riga sotto diventa il pulsante del regalo finale
  if (current === null) {
    const gift = el(`<button class="btn gold cal-gift">${esc(cal.finaleButton || "🎁 Apri il regalo")}</button>`);
    gift.addEventListener("click", () => { Sfx.unlock(); Sfx.chime(); onFinale(); });
    foot.replaceWith(gift);
  }

  // ---------- dimensioni: la baita (orizzontale) riempie lo spazio mantenendo le proporzioni ----------
  const layout = () => {
    const cs = getComputedStyle(area);
    const aw = area.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const ah = area.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (aw <= 0 || ah <= 0) return;
    const w = Math.min(aw, 720, (ah * VB_W) / VB_H);
    board.style.width = `${w}px`;
    board.style.height = `${(w * VB_H) / VB_W}px`;
    board.style.fontSize = `${Math.max(10, Math.min(16, w / 30))}px`; // numeri e icone in proporzione
  };
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(area);

  if (celebrateId) {
    const target = doors.find((x) => x.id === celebrateId)?.d;
    if (target) setTimeout(() => {
      const r = target.getBoundingClientRect();
      confetti({ x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight, amount: 60, spread: 0.8 });
      Sfx.pop();
    }, 400);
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

  const stopSnow = startSnow(screen.querySelector(".snow-canvas"), { count: 45 });
  return () => { stopSnow(); ro.disconnect(); };
}

function refuse(d, msg) {
  Sfx.wrong();
  d.classList.remove("shake"); void d.offsetWidth; d.classList.add("shake");
  toast(msg);
}

function openDoor(d, then) {
  if (d.classList.contains("opening")) return;
  Sfx.pop();
  d.classList.add("opening");
  setTimeout(then, 320);
}

/** Il mazzo di polaroid: le foto dei ricordi sbloccati, la più recente in cima (al massimo 3 visibili).
 *  Si mostrano solo le foto che esistono davvero; finché non ce n'è nessuna si vede il retro di una carta.
 *  Il numero sul mazzo conta tutti i ricordi sbloccati. */
function buildDeck(deck, newId) {
  const done = Save.get().completed.filter((id) => CONTENT.levels.some((l) => l.id === id));
  const back = () => `<span class="card back" style="--r:-4deg"></span>`;
  deck.innerHTML = `${back()}<span class="count">${done.length}</span>`;
  const load = (id) => new Promise((res) => {
    const src = CONTENT.levels.find((l) => l.id === id)?.memory?.photo;
    if (!src) return res(null);
    const img = new Image(); img.alt = "";
    img.onload = () => res({ id, img }); img.onerror = () => res(null);
    img.src = src;
  });
  Promise.all(done.map(load)).then((all) => {
    const show = all.filter(Boolean).slice(-3);
    if (!show.length || !deck.isConnected) return;
    const tilt = [-9, 6, -2];
    deck.innerHTML = "";
    show.forEach(({ id, img }, k) => {
      const card = el(`<span class="card" style="--r:${tilt[k + 3 - show.length]}deg"><span class="ph"></span></span>`);
      card.querySelector(".ph").appendChild(img);
      if (id === newId) card.classList.add("new");
      deck.appendChild(card);
    });
    deck.appendChild(el(`<span class="count">${done.length}</span>`));
  });
}

/** Il paesaggio intorno alla baita: montagne innevate dietro, prato di neve e abeti ai lati.
 *  Disegno 1440 × 900 in cui la baita occupa x 420–1020, y 240–700 (vedi .chalet-scene in style.css). */
function sceneSVG() {
  const pine = (x, y, h) => `<g transform="translate(${x} ${y})"><rect x="-5" y="-14" width="10" height="16" fill="#5a341e"/>
    <path d="M0 ${-h} L${h * 0.32} ${-h * 0.55} L${h * 0.18} ${-h * 0.55} L${h * 0.42} ${-h * 0.2} L${h * 0.24} ${-h * 0.2} L${h * 0.5} 0 L${-h * 0.5} 0 L${-h * 0.24} ${-h * 0.2} L${-h * 0.42} ${-h * 0.2} L${-h * 0.18} ${-h * 0.55} L${-h * 0.32} ${-h * 0.55} Z" fill="#2f5d46"/>
    <path d="M0 ${-h} L${h * 0.14} ${-h * 0.78} L${-h * 0.14} ${-h * 0.78} Z M${-h * 0.3} ${-h * 0.52} L${h * 0.3} ${-h * 0.52} L${h * 0.2} ${-h * 0.47} L${-h * 0.2} ${-h * 0.47} Z" fill="#fff" opacity=".9"/></g>`;
  return `<svg class="chalet-scene" viewBox="0 0 1440 900" aria-hidden="true">
    <path d="M0 700 L140 430 L250 560 L420 300 L560 520 L700 360 L840 540 L1000 290 L1150 520 L1290 400 L1440 640 V700 Z" fill="#c98a93" opacity=".55"/>
    <path d="M420 300 L470 380 L440 372 L415 395 L390 365 L370 380 Z M1000 290 L1050 372 L1022 364 L998 386 L972 360 L950 372 Z M140 430 L180 505 L150 495 L120 512 Z M1290 400 L1330 470 L1300 462 L1275 478 Z" fill="#fff" opacity=".8"/>
    <!-- abeti dietro la baita: spuntano ai lati del tetto -->
    ${pine(440, 700, 380)}${pine(520, 700, 300)}${pine(1000, 700, 360)}${pine(925, 700, 280)}
    ${pine(250, 700, 260)}${pine(1190, 700, 250)}
    <!-- neve per terra fino in fondo allo schermo -->
    <path d="M0 700 Q200 650 420 690 L1020 690 Q1240 650 1440 690 V2600 H0 Z" fill="#fbf6ee"/>
    <path d="M0 760 Q300 720 600 755 Q900 790 1440 740" fill="none" stroke="#eadfce" stroke-width="6"/>
  </svg>`;
}

/** La baita: tetto innevato con lucine e camino che fuma, timpano di assi, parete di tronchi, base di pietra. */
function chaletSVG() {
  const logs = [];
  for (let y = 238; y < 420; y += 15) logs.push(`<path d="M30 ${y} H570" stroke="#5a341e" stroke-width="2" opacity=".55"/>`);
  const planks = [];
  for (let x = 60; x < 545; x += 22) planks.push(`<path d="M${x} 40 V236" stroke="#5a341e" stroke-width="2" opacity=".45"/>`);
  const stones = [];
  for (let i = 0; i < 15; i++) {
    const x = 34 + i * 38 + (i % 2) * 8, y = i % 2 ? 437 : 446;
    stones.push(`<ellipse cx="${x}" cy="${y}" rx="${16 + (i % 3) * 3}" ry="9" fill="${i % 3 ? "#9a948b" : "#aaa49a"}" stroke="#6f6a63" stroke-width="1.5"/>`);
  }
  // lucine lungo le falde del tetto
  const cols = ["#f6e3b4", "#efb8b0", "#f6e3b4", "#c9dcc4"];
  const bulbs = [];
  const along = (x1, y1, x2, y2, n, off) => {
    for (let i = 1; i < n; i++) {
      const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + 12;
      bulbs.push(`<g class="bulb" style="animation-delay:${((i + off) % 4) * 0.35}s"><path d="M${x} ${y - 9} V${y - 4}" stroke="#3d5a45" stroke-width="2"/><ellipse cx="${x}" cy="${y + 2}" rx="5" ry="7" fill="${cols[(i + off) % 4]}"/><ellipse cx="${x - 1.6}" cy="${y}" rx="1.5" ry="2.4" fill="#fff" opacity=".7"/></g>`);
    }
  };
  along(14, 244, 300, 26, 8, 0); along(300, 26, 586, 244, 8, 1);
  return `<svg class="chalet-svg" viewBox="0 0 ${VB_W} ${VB_H}" aria-hidden="true">
    <defs><clipPath id="ch-gable"><path d="M30 238 L300 40 L570 238 Z"/></clipPath><linearGradient id="ch-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b6440"/><stop offset="1" stop-color="#7c4a2c"/></linearGradient></defs>
    <!-- camino con il fumo -->
    <g class="ch-smoke"><circle cx="440" cy="40" r="10"/><circle cx="448" cy="22" r="13"/><circle cx="460" cy="4" r="16"/></g>
    <rect x="422" y="44" width="38" height="92" fill="#8f8a80" stroke="#5f5a53" stroke-width="2"/>
    <path d="M416 48 Q441 34 466 48 Z" fill="#fff"/>
    <!-- parete di tronchi e timpano di assi -->
    <rect x="30" y="232" width="540" height="196" fill="url(#ch-wood)"/>${logs.join("")}
    <path d="M30 238 L300 40 L570 238 Z" fill="#a06a45"/><g clip-path="url(#ch-gable)">${planks.join("")}</g>
    <path d="M30 238 L300 40 L570 238" fill="none" stroke="#7c4a2c" stroke-width="3"/>
    <!-- tetto con la neve -->
    <path d="M2 252 L300 18 L598 252 L578 262 L300 50 L22 262 Z" fill="#4a2c1d"/>
    <path d="M2 252 L300 18 L598 252" fill="none" stroke="#fff" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>
    <g fill="#fff"><circle cx="90" cy="190" r="5"/><circle cx="150" cy="144" r="4"/><circle cx="450" cy="144" r="4"/><circle cx="520" cy="198" r="5"/><circle cx="560" cy="226" r="4"/></g>
    ${bulbs.join("")}
    <!-- basamento di pietra e neve per terra -->
    ${stones.join("")}
    <path d="M0 458 Q60 444 130 452 Q220 446 300 454 Q390 446 470 452 Q540 444 600 456 V460 H0 Z" fill="#fff"/>
  </svg>`;
}

/** Filo di lucine colorate sopra il calendario (brillano a turno). */
export function lightsSVG() {
  const colors = ["#f6e3b4", "#efb8b0", "#f6e3b4", "#c9dcc4", "#f6e3b4"]; // lucine calde e delicate
  const n = 11;
  let bulbs = "";
  for (let i = 0; i < n; i++) {
    const x = 20 + (i * 360) / (n - 1);
    const y = 16 + Math.sin((i / (n - 1)) * Math.PI) * 16;
    const col = colors[i % colors.length];
    bulbs += `<g class="bulb" style="animation-delay:${(i % 4) * 0.35}s" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i - 5) * 3})">
      <rect x="-3.5" y="-2" width="7" height="6" rx="1.5" fill="#3d5a45"/>
      <ellipse cx="0" cy="11" rx="6.5" ry="9" fill="${col}"/><ellipse cx="-2" cy="8" rx="2" ry="3" fill="#fff" opacity=".7"/></g>`;
  }
  return `<svg class="cal-lights" viewBox="0 0 400 54" aria-hidden="true">
    <path d="M0 8 Q200 50 400 8" fill="none" stroke="#3d5a45" stroke-width="2.5"/>${bulbs}</svg>`;
}
