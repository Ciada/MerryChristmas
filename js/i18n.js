// Lingua del gioco: italiano (testi di content.js) o russo (content-ru.js + dizionario per i testi nel codice).
// La scelta è salvata a parte dai progressi; cambiandola la pagina si ricarica nella stessa schermata.
import { CONTENT } from "../content.js";
import { RU_CONTENT, RU_EXACT, RU_SUBS } from "../content-ru.js";

const KEY = "ilnostroanno.lang";
export const LANG = (() => { try { return localStorage.getItem(KEY) === "ru" ? "ru" : "it"; } catch { return "it"; } })();

export function setLang(lang) {
  try { localStorage.setItem(KEY, lang); } catch { /* modalità privata: pazienza */ }
  location.reload();
}

/** Unisce la traduzione ai testi: oggetti campo per campo, liste di oggetti posizione per posizione,
 *  liste di testi sostituite per intero. Le parti non tradotte restano in italiano. */
function merge(base, over) {
  for (const [k, v] of Object.entries(over)) {
    const b = base[k];
    if (Array.isArray(v) && Array.isArray(b) && v.length && typeof v[0] === "object" && v[0] !== null) {
      v.forEach((item, i) => { if (b[i] && typeof b[i] === "object") merge(b[i], item); else b[i] = item; });
    } else if (v && typeof v === "object" && !Array.isArray(v) && b && typeof b === "object" && !Array.isArray(b)) {
      merge(b, v);
    } else {
      base[k] = v;
    }
  }
}

if (LANG === "ru") {
  merge(CONTENT, RU_CONTENT);
  document.documentElement.lang = "ru";
  document.title = CONTENT.gameTitle;
}

/** Traduce i testi scritti direttamente nel codice (contatori, etichette, cartelli disegnati). */
export function tr(text) {
  if (LANG !== "ru" || !text) return text;
  const t = text.trim();
  if (Object.prototype.hasOwnProperty.call(RU_EXACT, t)) return text.replace(t, RU_EXACT[t]);
  let out = text;
  for (const [pat, rep] of RU_SUBS) out = typeof pat === "string" ? out.split(pat).join(rep) : out.replace(pat, rep);
  return out;
}

/** Pulsante per cambiare lingua (mostra la lingua in cui si passa). */
export function langButton(extraClass = "") {
  const b = document.createElement("button");
  b.className = `icon-btn lang-btn ${extraClass}`.trim();
  b.textContent = LANG === "ru" ? "IT" : "RU";
  b.setAttribute("aria-label", LANG === "ru" ? "Italiano" : "Русский");
  b.addEventListener("click", () => setLang(LANG === "ru" ? "it" : "ru"));
  return b;
}
