// Calendario dell'avvento: 16 caselle uguali di carta regalo colorata (numeri in ordine sparso, come nei
// calendari veri). Quando sono tutte aperte, sotto compare il pulsante del regalo finale.
// Sopra, un filo di lucine che brillano.
// Una casella nuova al giorno (vedi calendar.js). Le caselle superate restano aperte e mostrano il ricordo.
import { CONTENT } from "../content.js";
import { Save } from "./storage.js";
import { Sfx } from "./audio.js";
import { startSnow, confetti } from "./fx.js";
import { el, esc, toast, onLongPress } from "./ui.js";
import { daysUntil, fill, isPlayable } from "./calendar.js";
import { ICONS } from "./icons.js";
import { langButton } from "./i18n.js";

const TOTAL = CONTENT.levels.length;
// griglia 4×4, riga per riga: numeri sparsi come nei calendari veri
const GRID = [
  4, 12, 1, 9,
  10, 6, 13, 3,
  7, 15, 2, 14,
  11, 5, 8, 16,
];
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
    <div class="cal-area"><div class="cal-board">${lightsSVG()}<div class="cal-grid"></div></div></div>
    <p class="cal-foot"><span></span></p>
    <canvas class="snow-canvas"></canvas>
  </section>`);
  screen.querySelector(".lang-slot").replaceWith(langButton());
  app.appendChild(screen);

  const area = screen.querySelector(".cal-area");
  const board = screen.querySelector(".cal-board");
  const grid = screen.querySelector(".cal-grid");
  const foot = screen.querySelector(".cal-foot span");
  const current = Save.current(TOTAL);
  const doors = [];

  GRID.forEach((id, i) => {
    const r = Math.floor(i / 4), c = i % 4;
    const paper = `p${(r + c * 2) % PAPERS}`;
    const isFinale = id === "finale";
    const lv = isFinale ? null : CONTENT.levels.find((l) => l.id === id);
    const done = isFinale ? false : Save.isDone(id);
    const playable = isFinale ? current === null : isPlayable(id);
    const state = done ? "open" : playable ? "today" : "closed";
    const label = isFinale ? CONTENT.ui.finaleNode : lv.title;
    const badge = isFinale ? "🎁" : id;
    const d = el(`<button class="door ${paper} ${state} ${isFinale ? "gift" : ""}" aria-label="${isFinale ? esc(label) : `Casella ${id}: ${esc(label)}`}">
      <span class="inside"><span class="ico">${isFinale ? "" : ICONS[id] || ""}</span><span class="ttl">${esc(label)}</span></span>
      <span class="panel">
        <span class="face front"><span class="n">${badge}</span>${state === "today" ? `<span class="tag">${isFinale ? "apri!" : "oggi"}</span>` : ""}</span>
        <span class="face back"></span>
      </span>
      ${done ? `<span class="star">★</span>` : ""}
    </button>`);
    d.style.animationDelay = `${i * 35}ms`;
    // lo sportello aperto si piega verso sinistra: la casella a sinistra deve stare sopra, così il suo
    // contenuto resta leggibile e dello sportello si vede solo il bordo; la casella di oggi sta sopra a tutte
    d.style.zIndex = (state === "today" ? 30 : 10) + (3 - c);
    if (done) loadThumb(d.querySelector(".inside"), lv.memory?.photo);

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

  // ---------- dimensioni: caselle un po' più alte che larghe, la tavola riempie lo spazio ----------
  const layout = () => {
    const cs = getComputedStyle(area);
    const aw = area.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const ah = area.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (aw <= 0 || ah <= 0) return;
    const w = Math.min(aw, 460, ah / 1.5);
    board.style.width = `${w}px`;
    board.style.height = `${Math.min(ah, w * 1.5)}px`;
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
  d.style.zIndex = 50; // mentre si apre, lo sportello passa sopra a tutto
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
