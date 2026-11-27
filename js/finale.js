// Finale: busta che si apre, lettera scritta a macchina, premio, galleria
import { CONTENT } from "../content.js";
import { Save } from "./storage.js";
import { Sfx } from "./audio.js";
import { startSnow, celebrate } from "./fx.js";
import { el, esc } from "./ui.js";
import { lightsSVG } from "./map.js";
import { langButton } from "./i18n.js";

export function renderFinale(app, { onGallery, onBack }) {
  const F = CONTENT.finale;
  const ini = (CONTENT.levels[CONTENT.levels.length - 1]?.initials || ["", "G"]).filter(Boolean).join(" · ");
  const holly = `<svg class="holly" viewBox="0 0 80 50" aria-hidden="true">
    <path d="M40 30 C30 18 14 16 4 22 C10 24 10 30 6 34 C14 32 18 36 18 42 C24 36 32 36 40 30 Z" fill="#4f7d63" stroke="#2f4a3c" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M40 30 C50 18 66 16 76 22 C70 24 70 30 74 34 C66 32 62 36 62 42 C56 36 48 36 40 30 Z" fill="#5d8a6e" stroke="#2f4a3c" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M40 30 L14 26 M40 30 L66 26" stroke="#2f4a3c" stroke-width="1"/>
    <circle cx="36" cy="32" r="5" fill="#9e2a3a"/><circle cx="44" cy="33" r="5" fill="#b03447"/><circle cx="40" cy="26" r="5" fill="#8a2232"/>
    <circle cx="34.5" cy="30.5" r="1.4" fill="#fff" opacity=".6"/><circle cx="42.5" cy="31.5" r="1.4" fill="#fff" opacity=".6"/><circle cx="38.5" cy="24.5" r="1.4" fill="#fff" opacity=".6"/></svg>`;
  const s = el(`<section class="screen finale-screen">
    <div class="fin-lights">${lightsSVG()}</div>
    <canvas class="snow-canvas"></canvas>
    <button class="icon-btn fin-back" data-act="back" aria-label="Calendario">←</button>
    <div class="stage">
      <div class="envelope-wrap" role="button" aria-label="Apri la busta">
        <div class="envelope">
          <div class="letter"><span></span></div>
          <div class="pocket l"></div><div class="pocket r"></div><div class="pocket b"></div>
          <div class="flap"></div>
          <div class="seal"><span>${esc(ini || "❤")}</span></div>
          ${holly}
        </div>
      </div>
      <div class="envelope-label"><em>${esc(F.envelopeLabel)}</em><small>tocca per aprire</small></div>
    </div>
  </section>`);
  s.appendChild(langButton("fin-lang"));
  app.appendChild(s);
  const stopSnow = startSnow(s.querySelector(".snow-canvas"), { count: 50 });
  const stage = s.querySelector(".stage");
  const env = s.querySelector(".envelope-wrap");
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  env.addEventListener("click", () => {
    if (env.classList.contains("open")) return;
    Sfx.unlock(); Sfx.chime();
    env.classList.add("open");
    later(showLetter, 1900);
  }, { once: true });

  function showLetter() {
    stage.innerHTML = "";
    const card = el(`<div class="letter-full">
      <div class="corner">${holly}</div>
      <h2>${esc(F.letterTitle)}</h2>
      <div class="body typing"></div>
      <div class="sig" style="opacity:0">${esc(F.signature)}</div>
      <div class="after"></div>
    </div>`);
    stage.appendChild(card);
    const body = card.querySelector(".body");
    const text = F.letter;
    let i = 0;
    const skip = () => { i = text.length; };
    card.addEventListener("click", skip);
    const type = () => {
      i = Math.min(text.length, i + (text[i] === "\n" ? 1 : 2));
      body.textContent = text.slice(0, i);
      card.scrollTop = card.scrollHeight;
      if (i < text.length) later(type, 28);
      else {
        body.classList.remove("typing");
        card.removeEventListener("click", skip);
        card.querySelector(".sig").style.cssText = "opacity:1;transition:opacity 1s";
        later(() => showPrize(card), 1200);
      }
    };
    type();
  }

  function showPrize(card) {
    Save.setFinaleSeen();
    Sfx.win(); celebrate();
    const box = el(`<div class="prize-box">
      <div class="ribbon"></div>
      <h3>${esc(F.prizeTitle)}</h3>
      <div>${esc(F.prizeText)}</div>
      ${F.prizeCode ? `<div class="code">${esc(F.prizeCode)}</div>` : ""}
      <div style="margin-top:16px"><button class="btn green small">${esc(F.galleryButton)}</button></div>
    </div>`);
    box.querySelector("button").addEventListener("click", () => { Sfx.tap(); onGallery(); });
    card.querySelector(".after").appendChild(box);
    setTimeout(() => box.scrollIntoView({ behavior: "smooth", block: "end" }), 100);
  }

  s.querySelector("[data-act=back]").addEventListener("click", () => { Sfx.tap(); onBack(); });

  return () => { stopSnow(); timers.forEach(clearTimeout); };
}
