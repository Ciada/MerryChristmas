// Piccole icone in colori pastello che sostituiscono le emoji in tutto il gioco (vedi emoji.js).
// viewBox 32×32, contorno morbido color cacao. Le chiavi sono le emoji (senza il selettore di variante).
const K = "#6b5249";
const s = (w = 1.6) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const S = s();
// palette natalizia elegante: rosso vino e mirtillo, verde abete e salvia, oro champagne, avorio, legno, argento
const C = {
  blush: "#ecd0c8", rose: "#c46a72", peach: "#f0dcc6", apricot: "#c9737b", butter: "#ecdcae", mint: "#d6e2d1",
  sage: "#a9c2a6", sky: "#e2e6e1", peri: "#cfd6d0", lav: "#86a891", cream: "#fbf6ee", tan: "#e3cba8",
  cocoa: "#b98b62", grey: "#d8dcd9", wine: "#9e2a3a", gold: "#d9bc76",
};
const v = (b) => `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;

const heart = (fill = C.rose) => `<path d="M16 27 C6 20 3 15 4.5 10 C6 5.5 12 4.5 16 9.5 C20 4.5 26 5.5 27.5 10 C29 15 26 20 16 27 Z" fill="${fill}" ${S}/>`;
const star5 = (cx, cy, r, fill) => {
  let d = "";
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; d += `${i ? "L" : "M"}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)} `; }
  return `<path d="${d}Z" fill="${fill}" ${S}/>`;
};
const face = (fill, extra) => `<circle cx="16" cy="16" r="12" fill="${fill}" ${S}/>${extra}`;

export const PICONS = {
  "❤": v(heart()),
  "💗": v(heart(C.blush) + `<path d="M11 13 q2 -3 4 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`),
  "💕": v(`<g transform="translate(-3 3) scale(.75)">${heart(C.rose)}</g><g transform="translate(11 -1) scale(.62)">${heart(C.blush)}</g>`),
  "✨": v(`<path d="M13 4 C14 11 15 12 22 13 C15 14 14 15 13 22 C12 15 11 14 4 13 C11 12 12 11 13 4 Z" fill="${C.gold}" ${S}/>
    <path d="M24 18 C24.5 21 25 21.5 28 22 C25 22.5 24.5 23 24 26 C23.5 23 23 22.5 20 22 C23 21.5 23.5 21 24 18 Z" fill="${C.butter}" ${S}/>`),
  "❄": v(`<g ${S} fill="none"><path d="M16 3 V29 M4.7 9.5 L27.3 22.5 M4.7 22.5 L27.3 9.5"/><path d="M12.5 5.5 L16 8.5 L19.5 5.5 M12.5 26.5 L16 23.5 L19.5 26.5"/></g>
    <circle cx="16" cy="16" r="3" fill="${C.sky}" ${S}/>`),
  "🎁": v(`<rect x="5" y="13" width="22" height="15" rx="2" fill="${C.wine}" ${S}/><rect x="4" y="9" width="24" height="6" rx="2" fill="${C.blush}" ${S}/>
    <path d="M16 9 V28" stroke="${C.gold}" stroke-width="3.5"/><path d="M16 9 C11 3 7 6 10 9 Z M16 9 C21 3 25 6 22 9 Z" fill="${C.gold}" ${S}/>`),
  "🎄": v(`<path d="M16 3 L25 15 H20 L27 25 H5 L12 15 H7 Z" fill="${C.sage}" ${S}/><rect x="14" y="25" width="4" height="4" fill="${C.cocoa}" ${S}/>
    <circle cx="13" cy="18" r="1.5" fill="${C.rose}"/><circle cx="19" cy="21" r="1.5" fill="${C.gold}"/><circle cx="17" cy="12" r="1.3" fill="${C.rose}"/>`),
  "🔊": v(`<path d="M5 12 H10 L16 6 V26 L10 20 H5 Z" fill="${C.peri}" ${S}/><path d="M20 11 q3 5 0 10 M23.5 8 q6 8 0 16" fill="none" ${S}/>`),
  "🔇": v(`<path d="M5 12 H10 L16 6 V26 L10 20 H5 Z" fill="${C.grey}" ${S}/><path d="M20 12 L27 20 M27 12 L20 20" ${S}/>`),
  "🖼": v(`<rect x="4" y="6" width="24" height="20" rx="2" fill="${C.tan}" ${S}/><rect x="8" y="10" width="16" height="12" fill="${C.sky}" ${S}/>
    <path d="M8 22 L13 15 L17 19 L20 16 L24 22 Z" fill="${C.sage}" ${S}/><circle cx="20" cy="13" r="1.6" fill="${C.butter}"/>`),
  "📷": v(`<rect x="3" y="9" width="26" height="17" rx="3" fill="${C.peri}" ${S}/><path d="M11 9 L13 6 H19 L21 9" fill="${C.cream}" ${S}/>
    <circle cx="16" cy="17.5" r="5" fill="${C.cream}" ${S}/><circle cx="16" cy="17.5" r="2.2" fill="${C.lav}"/><circle cx="24.5" cy="12.5" r="1" fill="${K}"/>`),
  "📸": v(`<rect x="3" y="9" width="26" height="17" rx="3" fill="${C.blush}" ${S}/><path d="M11 9 L13 6 H19 L21 9" fill="${C.cream}" ${S}/>
    <circle cx="16" cy="17.5" r="5" fill="${C.cream}" ${S}/><circle cx="16" cy="17.5" r="2.2" fill="${C.lav}"/><path d="M25 3 l1 2.5 l2.5 1 l-2.5 1 l-1 2.5 l-1 -2.5 l-2.5 -1 l2.5 -1 z" fill="${C.gold}"/>`),
  "👃": v(face(C.peach, `<circle cx="16" cy="18" r="3.4" fill="${C.apricot}" ${S}/><circle cx="11" cy="14" r="1.2" fill="${K}"/><circle cx="21" cy="14" r="1.2" fill="${K}"/><circle cx="9" cy="19" r="2" fill="${C.blush}"/><circle cx="23" cy="19" r="2" fill="${C.blush}"/>`)),
  "🐶": v(`<path d="M7 9 C3 11 3 19 6 21 C8 20 9 16 9.5 12 Z M25 9 C29 11 29 19 26 21 C24 20 23 16 22.5 12 Z" fill="${C.cocoa}" ${S}/>
    <ellipse cx="16" cy="16" rx="9" ry="9" fill="${C.tan}" ${S}/><ellipse cx="16" cy="20.5" rx="4.5" ry="3.5" fill="${C.cream}" ${S}/>
    <ellipse cx="16" cy="18.5" rx="1.8" ry="1.3" fill="${K}"/><circle cx="12.5" cy="14.5" r="1.2" fill="${K}"/><circle cx="19.5" cy="14.5" r="1.2" fill="${K}"/>`),
  "🐾": v(`<ellipse cx="16" cy="21" rx="6" ry="5" fill="${C.cocoa}" ${S}/>${[[8, 13], [13, 8], [19, 8], [24, 13]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="3.2" fill="${C.tan}" ${S}/>`).join("")}`),
  "✏": v(`<path d="M6 26 L8 20 L22 6 L26 10 L12 24 Z" fill="${C.butter}" ${S}/><path d="M22 6 L26 10 L28 8 C29 7 29 6 28 5 L27 4 C26 3 25 3 24 4 Z" fill="${C.rose}" ${S}/><path d="M6 26 L8 20 L12 24 Z" fill="${C.tan}" ${S}/>`),
  // scolapasta: ciotola bucherellata con i manici
  "🍝": v(`<path d="M4 13 H28 L26 15 C25 23 21 27 16 27 C11 27 7 23 6 15 Z" fill="${C.grey}" ${S}/><path d="M3 13 H8 M24 13 H29" ${s(2.4)}/><g fill="${K}"><circle cx="11" cy="18" r="1"/><circle cx="16" cy="18" r="1"/><circle cx="21" cy="18" r="1"/><circle cx="13.5" cy="22" r="1"/><circle cx="18.5" cy="22" r="1"/></g><path d="M10 13 C11 9 14 10 13 6 M16 13 C17 9 20 10 19 6" fill="none" stroke="${C.butter}" stroke-width="2" stroke-linecap="round"/>`),
  // berretto di lana col pon pon (per "cappello")
  "🧢": v(`<path d="M6 22 C6 12 10 7 16 7 C22 7 26 12 26 22 Z" fill="${C.wine}" ${S}/><path d="M10 9.5 V21 M14 7.6 V21 M18 7.6 V21 M22 9.5 V21" stroke="#7d1f2e" stroke-width="1.2" opacity=".55"/><rect x="5" y="20" width="22" height="6" rx="2.5" fill="${C.cream}" ${S}/><path d="M8 23 h16" stroke="${C.grey}" stroke-width="1.2" stroke-dasharray="2 1.6"/><circle cx="16" cy="5.5" r="3.4" fill="${C.cream}" ${S}/>`),
  // una mano aperta: cinque dita
  "✋": v(`<path d="M9 17 V9.5 a1.8 1.8 0 0 1 3.6 0 V15 V6.5 a1.8 1.8 0 0 1 3.6 0 V15 V7.5 a1.8 1.8 0 0 1 3.6 0 V16 V11 a1.8 1.8 0 0 1 3.6 0 V19 C23.4 25 20 28 15.5 28 C11 28 9 25 7 22 L4.5 18 a1.9 1.9 0 0 1 3 -2.2 Z" fill="${C.peach}" ${S}/>`),
  "✒": v(`<path d="M8 24 L20 6 L26 10 L14 28 Z" fill="${C.lav}" ${S}/><path d="M8 24 L5 29 L10 27" fill="${C.gold}" ${S}/><path d="M20 6 L22 3 L28 7 L26 10" fill="${C.peri}" ${S}/>`),
  "🛏": v(`<rect x="4" y="15" width="24" height="8" rx="2" fill="${C.peri}" ${S}/><rect x="5" y="11" width="8" height="5" rx="2" fill="${C.cream}" ${S}/><path d="M4 23 V27 M28 23 V27 M4 11 V23" ${S}/>`),
  "☂": v(`<path d="M4 16 C4 9 9.5 5 16 5 C22.5 5 28 9 28 16 C26 14 24 14 22 16 C20 14 18 14 16 16 C14 14 12 14 10 16 C8 14 6 14 4 16 Z" fill="${C.lav}" ${S}/>
    <path d="M16 16 V25 q0 3 -3 3 q-2.5 0 -2.5 -2.5" fill="none" ${S}/>`),
  "🍅": v(`<circle cx="16" cy="18" r="10" fill="#c46a72" ${S}/><path d="M16 9 L13 6 M16 9 L19 6 M16 9 L11 9.5 M16 9 L21 9.5 M16 9 V5" stroke="#4f7d63" stroke-width="2.2" stroke-linecap="round"/><path d="M11 15 q1.5 -2 3.5 -2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`),
  "🎱": v(`<circle cx="16" cy="16" r="12" fill="${C.lav}" ${S}/><circle cx="16" cy="16" r="5.5" fill="${C.cream}" ${S}/><text x="16" y="19" text-anchor="middle" font-size="8" font-family="Georgia,serif" font-weight="700" fill="${K}">8</text>`),
  "🏎": v(`<path d="M3 21 C3 18 5 17 8 16.5 L11 12 C12 11 13 10.5 15 10.5 H21 C22.5 10.5 23.5 11.5 24.5 13 L26.5 16.5 C28.5 17 29 18.5 29 21 Z" fill="${C.apricot}" ${S}/>
    <path d="M13 13 H17 V16.5 H11 Z M19 13 H22 L24 16.5 H19 Z" fill="${C.sky}" ${S}/><circle cx="10" cy="22" r="3.2" fill="#6b5a55" ${S}/><circle cx="23" cy="22" r="3.2" fill="#6b5a55" ${S}/>`),
  "⛰": v(`<path d="M2 27 L12 9 L18 18 L22 13 L30 27 Z" fill="${C.sage}" ${S}/><path d="M12 9 L15.5 14 L13 13 L11 15 L9 13.5 Z" fill="${C.cream}" ${S}/>`),
  "🏔": v(`<path d="M2 27 L13 7 L20 18 L24 13 L30 27 Z" fill="${C.peri}" ${S}/><path d="M13 7 L17 13.5 L14.5 12.5 L12 14.5 L10 12.5 Z" fill="#fff" ${S}/>`),
  "🍂": v(`<path d="M16 3 L18 9 L23 6 L21.5 12.5 L28 12.5 L23 17 L25 22.5 L18.5 20.5 L16.5 27 L15.5 27 L13.5 20.5 L7 22.5 L9 17 L4 12.5 L10.5 12.5 L9 6 L14 9 Z" fill="${C.apricot}" ${S}/><path d="M16 29 V10" ${S}/>`),
  "🌅": v(`<path d="M3 20 H29 V27 H3 Z" fill="${C.sky}" ${S}/><path d="M8 20 a8 8 0 0 1 16 0 Z" fill="${C.peach}" ${S}/><path d="M16 5 V8 M7 9 L9 11 M25 9 L23 11" ${S}/><path d="M9 24 H15 M18 24 H23" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`),
  "🎭": v(`<path d="M3 7 C7 5 12 5 15 7 C15 15 13 20 9 21 C5 20 3 15 3 7 Z" fill="${C.blush}" ${S}/><path d="M6 12 q1.5 -1 3 0 M10.5 12 q1.5 -1 3 0 M6.5 16 Q9 19 12 16" fill="none" ${S}/>
    <path d="M17 12 C20 10 25 10 29 12 C29 20 27 25 23 26 C19 25 17 20 17 12 Z" fill="${C.lav}" ${S}/><path d="M19.5 16 q1.5 1 3 0 M24 16 q1.5 1 3 0 M20 23 Q23 20 26 23" fill="none" ${S}/>`),
  "🌿": v(`<path d="M8 28 C12 20 18 12 26 5" fill="none" ${S}/>${[[12, 22, -30], [16, 16, -40], [21, 10, -50], [10, 17, 50], [15, 11, 40], [20, 6, 30]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="4.6" fill="${C.sage}" ${S} transform="rotate(${r} ${x} ${y})"/>`).join("")}`),
  "🧊": v(`<path d="M16 3 L28 9 V23 L16 29 L4 23 V9 Z" fill="${C.sky}" ${S}/><path d="M4 9 L16 15 L28 9 M16 15 V29" fill="none" ${S}/><path d="M16 3 L28 9 L16 15 L4 9 Z" fill="${C.cream}" ${S}/>`),
  "🦒": v(`<path d="M10 29 V20 C10 17 12 15 14 13 L16 6" fill="none" stroke="${K}" stroke-width="5.6" stroke-linecap="round"/><path d="M10 29 V20 C10 17 12 15 14 13 L16 6" fill="none" stroke="${C.butter}" stroke-width="3.2" stroke-linecap="round"/>
    <ellipse cx="18.5" cy="5.5" rx="4.5" ry="2.8" fill="${C.butter}" ${S}/><path d="M16 3 V1 M18 3 V1" ${S}/><circle cx="19" cy="5" r=".8" fill="${K}"/><circle cx="12" cy="20" r="1.2" fill="${C.cocoa}"/><circle cx="14" cy="12" r="1" fill="${C.cocoa}"/>`),
  "📎": v(`<path d="M20 9 L11 18 C9 20 9 22.5 11 24 C12.5 25.5 15 25.5 17 23.5 L26 14.5 C28 12.5 28 9.5 26 7.5 C24 5.5 21 5.5 19 7.5 L9 17.5" fill="none" stroke="${K}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M20 9 L11 18 C9 20 9 22.5 11 24 C12.5 25.5 15 25.5 17 23.5 L26 14.5 C28 12.5 28 9.5 26 7.5 C24 5.5 21 5.5 19 7.5 L9 17.5" fill="none" stroke="${C.peri}" stroke-width="1.8" stroke-linecap="round"/>`),
  "👴": v(face(C.peach, `<path d="M5 14 C6 9 9 7 11 7 M27 14 C26 9 23 7 21 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M10 13 h4 M18 13 h4" ${S}/><circle cx="12" cy="15" r="2.5" fill="none" ${S}/><circle cx="20" cy="15" r="2.5" fill="none" ${S}/><path d="M11 22 q5 4 10 0" fill="#fff" ${S}/>`)),
  "💧": v(`<path d="M16 3 C22 11 26 16 26 20 A10 10 0 0 1 6 20 C6 16 10 11 16 3 Z" fill="${C.sky}" ${S}/><path d="M11 19 q0 4 4 5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`),
  "💸": v(`<rect x="4" y="9" width="24" height="14" rx="2" fill="${C.mint}" ${S}/><circle cx="16" cy="16" r="3.6" fill="${C.sage}" ${S}/><path d="M4 9 L1 5 M28 9 L31 5 M9 9 L7 4 M23 9 L25 4" ${S}/>`),
  "🌍": v(`<circle cx="16" cy="16" r="12" fill="${C.sky}" ${S}/><path d="M12 7 C15 8 17 10 16 13 C19 13 21 16 19 19 C18 22 16 25 15 28 C13 24 12 21 10 19 C8 17 8 14 10 12 C9 10 10 8 12 7 Z" fill="${C.sage}" ${S}/>`),
  "🥒": v(`<path d="M7 25 C4 22 6 17 12 11 C18 5 23 4 26 7 C29 10 27 15 21 21 C15 27 10 28 7 25 Z" fill="#86a891" ${S}/><path d="M11 18 l1 1 M15 14 l1 1 M19 10 l1 1 M16 19 l1 1 M20 15 l1 1" ${S}/>`),
  "🫑": v(`<path d="M9 11 C6 13 6 21 9 25 C11 28 14 27 16 25 C18 27 21 28 23 25 C26 21 26 13 23 11 C20 9 18 11 16 11 C14 11 12 9 9 11 Z" fill="#86a891" ${S}/><path d="M16 11 V6 q2 -2 4 -1" fill="none" stroke="#4f7d63" stroke-width="2.2" stroke-linecap="round"/>`),
  "🧄": v(`<path d="M16 5 C14 9 6 13 6 20 C6 25 10 28 16 28 C22 28 26 25 26 20 C26 13 18 9 16 5 Z" fill="${C.cream}" ${S}/><path d="M16 9 C14 14 13 20 14 27 M16 9 C18 14 19 20 18 27 M11 14 C9 18 9 23 11 27 M21 14 C23 18 23 23 21 27" fill="none" stroke="#d9cbb8" stroke-width="1.3"/><path d="M16 5 V2" ${S}/>`),
  "🫒": v(`<ellipse cx="13" cy="19" rx="6" ry="8" fill="#9fb27a" ${S} transform="rotate(-20 13 19)"/><path d="M15 11 C17 6 22 4 27 4 C25 8 21 10 17 11" fill="${C.sage}" ${S}/><ellipse cx="11" cy="16" rx="1.4" ry="2.4" fill="#fff" opacity=".6" transform="rotate(-20 11 16)"/>`),
  "🍞": v(`<path d="M6 13 C3 13 3 7 9 6 C12 5 20 5 23 6 C29 7 29 13 26 13 V26 H6 Z" fill="${C.tan}" ${S}/><path d="M9 13 V23 H23 V13" fill="${C.cream}" opacity=".7"/>`),
  "🍷": v(`<path d="M10 4 H22 C22 12 20 16 16 16 C12 16 10 12 10 4 Z" fill="${C.wine}" ${S}/><path d="M16 16 V26 M11 27 H21" ${S}/><path d="M10.5 8 H21.5" stroke="${K}" stroke-width="1"/>`),
  "🧂": v(`<path d="M10 12 H22 L24 28 H8 Z" fill="${C.cream}" ${S}/><path d="M11 12 C11 7 13 5 16 5 C19 5 21 7 21 12 Z" fill="${C.grey}" ${S}/><circle cx="14" cy="8" r=".8" fill="${K}"/><circle cx="18" cy="8" r=".8" fill="${K}"/><circle cx="16" cy="10" r=".8" fill="${K}"/>`),
  "🍫": v(`<rect x="7" y="4" width="18" height="24" rx="2" fill="#8a5a3c" ${S}/><path d="M7 12 H25 M7 20 H25 M16 4 V28" stroke="${K}" stroke-width="1.2"/><path d="M7 18 L25 14 V28 H7 Z" fill="${C.wine}" ${S}/>`),
  "🍌": v(`<path d="M6 8 C6 20 14 27 26 25 C27 24 27 22 25 22 C16 22 11 17 10 8 C10 6 6 6 6 8 Z" fill="${C.butter}" ${S}/><path d="M6 8 L5 5 M26 25 L28 26" ${S}/>`),
  "🐟": v(`<path d="M4 16 C8 9 16 8 22 13 L28 8 V24 L22 19 C16 24 8 23 4 16 Z" fill="${C.sky}" ${S}/><circle cx="10" cy="15" r="1.3" fill="${K}"/><path d="M15 13 q2 3 0 6" fill="none" ${S}/>`),
  "☁": v(`<path d="M8 24 C4 24 3 20 5 18 C4 14 8 12 11 13 C12 9 17 8 20 11 C24 10 28 13 27 17 C30 19 28 24 25 24 Z" fill="${C.cream}" ${S}/>`),
  "🎉": v(`<path d="M5 28 L11 12 L20 21 Z" fill="${C.butter}" ${S}/><path d="M8 20 L13 25 M10 15 L17 22" stroke="${C.rose}" stroke-width="2"/>
    <path d="M17 9 q3 -4 7 -3 M21 14 q4 -2 7 1 M15 5 l1 -3" fill="none" ${S}/><circle cx="25" cy="10" r="1.5" fill="${C.sky}"/><circle cx="20" cy="4" r="1.4" fill="${C.rose}"/><circle cx="28" cy="18" r="1.4" fill="${C.sage}"/>`),
  "🏁": v(`<path d="M6 29 V4" ${S}/><path d="M6 5 H26 V17 H6 Z" fill="${C.cream}" ${S}/><path d="M6 5 h5 v4 h-5 z M16 5 h5 v4 h-5 z M11 9 h5 v4 h-5 z M21 9 h5 v4 h-5 z M6 13 h5 v4 h-5 z M16 13 h5 v4 h-5 z" fill="#6b5a55"/>`),
  "⛳": v(`<path d="M10 28 V4" ${S}/><path d="M10 5 L24 9.5 L10 14 Z" fill="${C.rose}" ${S}/><ellipse cx="14" cy="28" rx="10" ry="2.5" fill="${C.sage}" ${S}/>`),
  "🐹": v(`<ellipse cx="16" cy="19" rx="10" ry="9" fill="${C.cocoa}" ${S}/><circle cx="9" cy="10" r="3" fill="${C.cocoa}" ${S}/><circle cx="23" cy="10" r="3" fill="${C.cocoa}" ${S}/>
    <ellipse cx="16" cy="22" rx="5" ry="4" fill="${C.cream}" ${S}/><circle cx="12.5" cy="16" r="1.2" fill="${K}"/><circle cx="19.5" cy="16" r="1.2" fill="${K}"/><ellipse cx="16" cy="19.5" rx="1.3" ry="1" fill="${C.rose}"/>`),
  "😅": v(face(C.butter, `<path d="M10 14 q2 -2 4 0 M18 14 q2 -2 4 0" fill="none" ${S}/><path d="M10 19 Q16 25 22 19 Z" fill="#fff" ${S}/><path d="M25 6 C27 9 28 10 28 11.5 A2 2 0 0 1 24 11.5 C24 10 25 9 25 6 Z" fill="${C.sky}" ${S}/>`)),
  "🍕": v(`<path d="M4 8 C12 3 20 3 28 8 L16 29 Z" fill="${C.butter}" ${S}/><path d="M4 8 C12 3 20 3 28 8 L26.5 11 C19 7 13 7 5.5 11 Z" fill="${C.tan}" ${S}/><circle cx="13" cy="13" r="2" fill="${C.apricot}" ${S}/><circle cx="19" cy="15" r="2" fill="${C.apricot}" ${S}/><circle cx="16" cy="21" r="1.8" fill="${C.apricot}" ${S}/>`),
  "🎓": v(`<path d="M16 6 L30 12 L16 18 L2 12 Z" fill="#6b5a55" ${S}/><path d="M8 15 V21 C8 23 12 25 16 25 C20 25 24 23 24 21 V15" fill="${C.lav}" ${S}/><path d="M26 13 V22" ${S}/><circle cx="26" cy="23" r="1.6" fill="${C.gold}" ${S}/>`),
  "👆": v(`<path d="M12 18 V6 C12 4 15 4 15 6 V14 L15 12 C15 10 18 10 18 12 V14 C18 12 21 12 21 14 V15 C21 13 24 13 24 15 V21 C24 26 21 29 17 29 C13 29 11 27 9 24 L7 20 C6 18 8 16 10 18 Z" fill="${C.peach}" ${S}/>`),
  "✔": v(`<circle cx="16" cy="16" r="12" fill="${C.mint}" ${S}/><path d="M10 16.5 L14.5 21 L22.5 11.5" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`),
  "👏": v(`<path d="M9 22 C5 18 6 12 9 8 L12 11 L14 6 C15 4 17 5 17 7 L16 12 L19 7 C20 5 22 6 22 8 L19 15 L23 11 C24 9 26 11 25 13 L20 22 C17 27 12 26 9 22 Z" fill="${C.peach}" ${S}/>
    <path d="M24 4 l1 -3 M27 7 l3 -1 M20 3 l-1 -2" ${S}/>`),
  "🙌": v(`<path d="M5 26 L7 15 C7 12 10 12 10 15 L10 18 L10 9 C10 7 13 7 13 9 V17 L14 26 Z M27 26 L25 15 C25 12 22 12 22 15 L22 18 L22 9 C22 7 19 7 19 9 V17 L18 26 Z" fill="${C.peach}" ${S}/><path d="M16 4 V1 M10 5 L8 2 M22 5 L24 2" ${S}/>`),
  "🏆": v(`<path d="M9 4 H23 V11 C23 16 20 19 16 19 C12 19 9 16 9 11 Z" fill="${C.gold}" ${S}/><path d="M9 7 H5 C5 12 7 14 10 14 M23 7 H27 C27 12 25 14 22 14" fill="none" ${S}/><path d="M16 19 V24 M10 28 H22 L21 24 H11 Z" fill="${C.tan}" ${S}/>`),
  "📱": v(`<rect x="9" y="3" width="14" height="26" rx="3" fill="${C.peri}" ${S}/><rect x="11" y="7" width="10" height="16" rx="1" fill="${C.cream}"/><circle cx="16" cy="26" r="1" fill="${K}"/>`),
  "🎤": v(`<rect x="12" y="3" width="8" height="14" rx="4" fill="${C.lav}" ${S}/><path d="M8 13 C8 18 11 21 16 21 C21 21 24 18 24 13 M16 21 V27 M11 28 H21" fill="none" ${S}/>`),
  "🎙": v(`<rect x="12" y="3" width="8" height="14" rx="4" fill="${C.rose}" ${S}/><path d="M8 13 C8 18 11 21 16 21 C21 21 24 18 24 13 M16 21 V27 M11 28 H21" fill="none" ${S}/><path d="M12 8 H20 M12 12 H20" stroke="${K}" stroke-width="1"/>`),
  "🥣": v(`<path d="M4 14 H28 C28 22 23 27 16 27 C9 27 4 22 4 14 Z" fill="${C.cream}" ${S}/><ellipse cx="16" cy="14" rx="12" ry="3" fill="${C.apricot}" ${S}/><path d="M20 12 L27 4" ${S}/>`),
  "🌀": v(`<path d="M16 16 C16 14 18 13 19.5 14.5 C21.5 16.5 20 21 16 21 C11 21 9 16 11 12 C13 8 19 7 23 10 C27 13 27 20 23 24" fill="none" stroke="${K}" stroke-width="3.6" stroke-linecap="round"/><path d="M16 16 C16 14 18 13 19.5 14.5 C21.5 16.5 20 21 16 21 C11 21 9 16 11 12 C13 8 19 7 23 10 C27 13 27 20 23 24" fill="none" stroke="${C.sky}" stroke-width="1.8" stroke-linecap="round"/>`),
  "⏱": v(`<circle cx="16" cy="18" r="11" fill="${C.cream}" ${S}/><path d="M16 18 V11 M16 18 L21 21" ${S}/><path d="M13 3 H19 M16 3 V7 M25 8 L27 6" ${S}/>`),
  "🔧": v(`<path d="M20 4 C16 4 14 8 15 11 L5 21 C3 23 3 25 5 27 C7 29 9 29 11 27 L21 17 C24 18 28 16 28 12 L24 14 L20 12 L18 8 Z" fill="${C.grey}" ${S}/>`),
  "🛠": v(`<path d="M20 4 C16 4 14 8 15 11 L5 21 C3 23 3 25 5 27 C7 29 9 29 11 27 L21 17 C24 18 28 16 28 12 L24 14 L20 12 L18 8 Z" fill="${C.grey}" ${S}/><path d="M6 6 L12 12" stroke="${C.cocoa}" stroke-width="3" stroke-linecap="round"/>`),
  "🥪": v(`<path d="M3 24 L16 6 L29 24 Z" fill="${C.tan}" ${S}/><path d="M5 22 L16 8 L27 22" fill="none" stroke="#b9d3b0" stroke-width="2.4"/><path d="M7 19 L16 11 L25 19" fill="none" stroke="${C.apricot}" stroke-width="2.4"/>`),
  "🪭": v(`<path d="M16 26 L4 12 C9 6 23 6 28 12 Z" fill="${C.blush}" ${S}/><path d="M16 26 L9 8.5 M16 26 L16 7 M16 26 L23 8.5 M16 26 L6 10.5 M16 26 L26 10.5" stroke="${K}" stroke-width="1"/><circle cx="16" cy="26" r="1.6" fill="${C.gold}" ${S}/>`),
  "🪑": v(`<path d="M9 4 V18 H24 M9 18 V28 M23 18 V28 M9 4 H14 V18" fill="none" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/><path d="M9 4 V18 H24 M9 18 V28 M23 18 V28 M9 4 H14 V18" fill="none" stroke="${C.cocoa}" stroke-width="1.6" stroke-linecap="round"/>`),
  "🥤": v(`<path d="M9 9 H23 L21 28 H11 Z" fill="${C.mint}" ${S}/><path d="M8 9 H24" ${S}/><path d="M17 9 L20 2" ${S}/>`),
  "☀": v(`<circle cx="16" cy="16" r="6.5" fill="${C.butter}" ${S}/><g ${S}><path d="M16 3 V6 M16 26 V29 M3 16 H6 M26 16 H29 M6.8 6.8 L9 9 M23 23 L25.2 25.2 M6.8 25.2 L9 23 M23 9 L25.2 6.8"/></g>`),
  "😮‍💨": v(face(C.peach, `<path d="M10 14 h4 M18 14 h4" ${S}/><circle cx="16" cy="20" r="2" fill="#fff" ${S}/><path d="M20 21 q4 0 6 -2 M21 24 q4 1 7 -1" fill="none" stroke="${C.sky}" stroke-width="1.8" stroke-linecap="round"/>`)),
  "🌙": v(`<path d="M20 4 A12 12 0 1 0 28 22 A10 10 0 1 1 20 4 Z" fill="${C.butter}" ${S}/>`),
  "💤": v(`<text x="5" y="27" font-size="15" font-family="Georgia,serif" font-weight="700" fill="${C.peri}" stroke="${K}" stroke-width=".8">z</text><text x="15" y="18" font-size="11" font-family="Georgia,serif" font-weight="700" fill="${C.lav}" stroke="${K}" stroke-width=".7">z</text><text x="22" y="10" font-size="8" font-family="Georgia,serif" font-weight="700" fill="${C.sky}" stroke="${K}" stroke-width=".6">z</text>`),
  "⚠": v(`<path d="M16 4 L29 27 H3 Z" fill="${C.butter}" ${S}/><path d="M16 12 V19" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="23" r="1.3" fill="${K}"/>`),
  "😳": v(face(C.peach, `<circle cx="11.5" cy="14" r="2.6" fill="#fff" ${S}/><circle cx="20.5" cy="14" r="2.6" fill="#fff" ${S}/><circle cx="11.5" cy="14" r="1" fill="${K}"/><circle cx="20.5" cy="14" r="1" fill="${K}"/><circle cx="9" cy="19.5" r="2.4" fill="${C.rose}"/><circle cx="23" cy="19.5" r="2.4" fill="${C.rose}"/><path d="M14 22 h4" ${S}/>`)),
  "★": v(star5(16, 16.5, 12, C.gold)),
};
PICONS["❤️"] = PICONS["❤"];
// baguette e ventilatore portatile (livello della montagna)
PICONS["🥖"] = v(`<path d="M5 25 C3 23 4 20 7 18 L22 6 C25 4 28 4 29 6 C30 8 29 11 26 13 L11 25 C9 27 7 27 5 25 Z" fill="${C.tan}" ${S}/>
  <path d="M10 19 l3 3 M15 15 l3 3 M20 11 l3 3" stroke="#b98b62" stroke-width="1.8" stroke-linecap="round"/>`);
// ventilatore portatile: NON va tra le chiavi di PICONS (sono emoji cercate nel testo: "fan" sostituirebbe "fanno")
export const FAN_ICON = v(`<circle cx="16" cy="12" r="9.5" fill="${C.sage}" ${S}/><circle cx="16" cy="12" r="6.5" fill="${C.cream}" ${S}/>
  <path d="M16 12 C14 8 16 6.5 17.5 7 C18.5 9 17.5 11 16 12 Z M16 12 C20 11 21 13 20.5 14.5 C18.5 15 17 14 16 12 Z M16 12 C14 15 12 15 11 13.5 C12 12 14 11.5 16 12 Z" fill="${C.wine}"/>
  <circle cx="16" cy="12" r="1.4" fill="${K}"/><path d="M16 21.5 V29" stroke="${K}" stroke-width="4.6" stroke-linecap="round"/><path d="M16 21.5 V29" stroke="${C.sage}" stroke-width="2.6" stroke-linecap="round"/>`);
