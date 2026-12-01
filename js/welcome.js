// Presentazione alla prima apertura: "sei pronto?" → scelta lingua → slide → calendario
import { CONTENT } from "../content.js";
import { Save } from "./storage.js";
import { Sfx } from "./audio.js";
import { startSnow, confetti } from "./fx.js";
import { el, esc, shuffle } from "./ui.js";
import { ICONS } from "./icons.js";
import { giadaSVG, luiSVG } from "./characters.js";
import { flagSVG } from "./flags.js";
import { LANG, setLang } from "./i18n.js";

const GIFT = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect x="16" y="50" width="88" height="62" rx="8" fill="#c0393f"/>
  <rect x="10" y="36" width="100" height="22" rx="6" fill="#d8474d"/>
  <rect x="53" y="36" width="14" height="76" fill="#f1d48c"/>
  <rect x="10" y="43" width="100" height="8" fill="#f1d48c" opacity=".0"/>
  <path d="M60 36 C44 14 22 20 34 34 C40 40 52 38 60 36 Z" fill="#f1d48c" stroke="#d9a441" stroke-width="3"/>
  <path d="M60 36 C76 14 98 20 86 34 C80 40 68 38 60 36 Z" fill="#f1d48c" stroke="#d9a441" stroke-width="3"/>
  <circle cx="60" cy="36" r="6" fill="#d9a441"/>
</svg>`;

function art(kind) {
  switch (kind) {
    case "couple":
      return `<div class="wl-couple">
        <div class="wl-g">${giadaSVG({ mood: "happy" })}</div>
        <div class="wl-hearts"><span>❤</span><span>❤</span><span>❤</span></div>
        <div class="wl-l">${luiSVG({ mood: "smile" })}</div>
      </div>`;
    case "games":
      // sei disegni presi a caso tra quelli delle caselle vere
      return `<div class="wl-games">${shuffle(CONTENT.levels.map((l) => ICONS[l.id]).filter(Boolean)).slice(0, 6)
        .map((svg, i) => `<span style="animation-delay:${i * 0.12}s">${svg}</span>`).join("")}</div>`;
    case "memory":
      return `<div class="wl-polaroid"><div class="ph">❤</div><div class="cap">2026</div></div>`;
    case "calendar": {
      // tante caselle quanti sono i livelli, su tre righe, a scacchiera rosso/verde
      const n = CONTENT.levels.length, cols = Math.ceil(n / 3);
      return `<div class="wl-cal" style="grid-template-columns:repeat(${cols}, 46px)">${Array.from({ length: n }, (_, i) =>
        `<span class="${i === 0 ? "open" : (i % cols + Math.floor(i / cols)) % 2 ? "g" : ""}">${i === 0 ? "★" : i + 1}</span>`).join("")}</div>`;
    }
    case "gift":
    default:
      return `<div class="wl-gift">${GIFT}</div>`;
  }
}

/**
 * @param {HTMLElement} app
 * @param {{ onDone: () => void }} opts
 * @returns {() => void} cleanup
 */
export function renderWelcome(app, { onDone }) {
  const W = CONTENT.welcome;
  const s = el(`<section class="screen welcome-screen">
    <canvas class="snow-canvas"></canvas>
    <div class="wl-stage"></div>
  </section>`);
  app.appendChild(s);
  const stopSnow = startSnow(s.querySelector(".snow-canvas"), { count: 45 });
  const stage = s.querySelector(".wl-stage");
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function swap(node) {
    stage.innerHTML = "";
    stage.appendChild(node);
  }

  // 1) Sei pronto?
  function ready() {
    const n = el(`<div class="wl-step wl-ready">
      <div class="wl-mystery">${GIFT}<span class="q">?</span></div>
      <h1>${esc(W.ready[0])}</h1>
      ${W.ready.slice(1).map((t) => `<p class="wl-alt">${esc(t)}</p>`).join("")}
      ${W.tapHint ? `<p class="wl-hint">${esc(W.tapHint)}</p>` : ""}
    </div>`);
    swap(n);
    // nessuna risposta: un tocco ovunque porta alla pagina successiva
    s.addEventListener("click", function go() {
      s.removeEventListener("click", go);
      Sfx.unlock(); Sfx.chime();
      const r = n.querySelector(".wl-mystery").getBoundingClientRect();
      confetti({ x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight, amount: 60, spread: 1.2 });
      n.classList.add("leaving");
      later(chooseLang, 450);
    });
  }

  // 2) Lingua
  function chooseLang() {
    const n = el(`<div class="wl-step wl-lang">
      <h2>${esc(W.chooseLang)}</h2>
      <div class="wl-langs">${W.languages.map((l) =>
        `<button class="wl-langbtn" data-code="${esc(l.code)}"><span class="f">${flagSVG(l.flag)}</span><span>${esc(l.name)}</span></button>`).join("")}
      </div>
    </div>`);
    swap(n);
    n.querySelectorAll(".wl-langbtn").forEach((b) => b.addEventListener("click", () => {
      Sfx.tap();
      Save.setLang(b.dataset.code);
      chosen = b.dataset.code;
      b.classList.add("chosen");
      later(() => slides(b.dataset.code), 300);
    }));
  }

  // 3) Presentazione
  function slides(lang) {
    // {n} = quanti giochi ci sono davvero
    const tr = (o) => ((o && (o[lang] ?? o.it ?? Object.values(o)[0])) || "").replace(/\{n\}/g, CONTENT.levels.length);
    let i = 0;
    const n = el(`<div class="wl-step wl-slides">
      <button class="wl-skip">${esc(tr(W.skip))} ›</button>
      <div class="wl-art"></div>
      <p class="wl-text"></p>
      <div class="wl-dots">${W.slides.map(() => "<span></span>").join("")}</div>
      <button class="btn wl-next"></button>
    </div>`);
    swap(n);
    const artBox = n.querySelector(".wl-art");
    const text = n.querySelector(".wl-text");
    const dots = [...n.querySelectorAll(".wl-dots span")];
    const next = n.querySelector(".wl-next");

    const show = () => {
      const sl = W.slides[i];
      artBox.innerHTML = art(sl.art);
      artBox.style.animation = "none"; void artBox.offsetWidth; artBox.style.animation = "";
      text.textContent = tr(sl.text);
      text.style.animation = "none"; void text.offsetWidth; text.style.animation = "";
      dots.forEach((d, k) => d.classList.toggle("on", k === i));
      const last = i === W.slides.length - 1;
      next.textContent = last ? tr(W.start) : `${tr(W.next)} →`;
      next.classList.toggle("gold", last);
    };
    next.addEventListener("click", () => {
      if (i < W.slides.length - 1) { Sfx.tap(); i++; show(); }
      else finish(next);
    });
    n.querySelector(".wl-skip").addEventListener("click", () => finish(next));
    show();
  }

  let done = false;
  let chosen = null;
  function finish(btn) {
    if (done) return;
    done = true;
    Sfx.win();
    const r = btn.getBoundingClientRect();
    confetti({ x: (r.left + r.width / 2) / innerWidth, y: r.top / innerHeight, amount: 90, spread: 1.4 });
    Save.setWelcomed(true);
    // la lingua scelta vale per tutto il gioco: se cambia, si ricarica direttamente sul calendario
    if (chosen && (chosen === "ru" ? "ru" : "it") !== LANG) later(() => { history.replaceState(null, "", "#/"); setLang(chosen); }, 700);
    else later(onDone, 700);
  }

  ready();
  return () => { stopSnow(); timers.forEach(clearTimeout); };
}
