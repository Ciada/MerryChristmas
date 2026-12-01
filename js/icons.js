// Icone delle caselle del calendario: disegni in colori pastello (niente emoji), una per livello.
// viewBox 64×64, contorno morbido color inchiostro caldo.
const INK = "#6b5249";
const S = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const wrap = (body) => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  // 1 — Boop: faccino con il nasino tondo
  1: wrap(`<circle cx="32" cy="34" r="20" fill="#f8dcc8" ${S}/>
    <path d="M14 30 C14 16 24 12 32 12 C42 12 50 18 50 30 C46 24 40 22 34 22 C28 24 20 24 14 30 Z" fill="#4a3a34" ${S}/>
    <circle cx="25" cy="34" r="2" fill="${INK}"/><circle cx="39" cy="34" r="2" fill="${INK}"/>
    <circle cx="21" cy="41" r="3.5" fill="#c9737b"/><circle cx="43" cy="41" r="3.5" fill="#c9737b"/>
    <circle cx="32" cy="40" r="4.2" fill="#f2b5a0" ${S}/>
    <path d="M27 46 Q32 49 37 46" fill="none" ${S}/>
    <path d="M52 16 l4 -3 M54 22 l5 -1 M48 11 l2 -4" fill="none" stroke="#c9737b" stroke-width="2.2" stroke-linecap="round"/>`),
  // 2 — Intervista: ombrello-microfono e onde sonore
  2: wrap(`<path d="M24 54 q-6 0 -6 -6" fill="none" ${S}/>
    <path d="M24 54 L34 26" ${S}/>
    <path d="M30 30 C28 22 34 12 44 6 C46 16 42 26 36 32 Z" fill="#86a891" ${S}/>
    <path d="M30 30 L36 32" stroke="#d9bc76" stroke-width="3" stroke-linecap="round"/>
    <path d="M50 20 q5 4 3 10 M54 14 q9 7 5 18" fill="none" stroke="#c9737b" stroke-width="2.2" stroke-linecap="round"/>`),
  // 3 — Attento ai chiodi: letto al buio con la luna
  3: wrap(`<rect x="8" y="30" width="48" height="18" rx="4" fill="#dfe4e0" ${S}/>
    <rect x="10" y="24" width="16" height="10" rx="4" fill="#fbf6ee" ${S}/>
    <path d="M24 30 H56 V40 H24 Z" fill="#cfd8d1" ${S}/>
    <path d="M8 48 V54 M56 48 V54" ${S}/>
    <path d="M48 8 a8 8 0 1 0 8 11 a6 6 0 1 1 -8 -11 z" fill="#ead7a4" ${S}/>
    <path d="M40 56 l2 -6 l2 6" fill="#d8dcd9" ${S}/>`),
  // 4 — Il cane che fa bau
  4: wrap(`<path d="M16 22 C8 26 8 42 14 46 C18 44 20 36 21 28 Z" fill="#c9a98c" ${S}/>
    <path d="M48 22 C56 26 56 42 50 46 C46 44 44 36 43 28 Z" fill="#c9a98c" ${S}/>
    <ellipse cx="32" cy="34" rx="16" ry="15" fill="#ecd3b4" ${S}/>
    <ellipse cx="32" cy="42" rx="8" ry="6" fill="#faf1e6" ${S}/>
    <ellipse cx="32" cy="38.5" rx="3" ry="2.2" fill="${INK}"/>
    <circle cx="26" cy="32" r="2" fill="${INK}"/><circle cx="38" cy="32" r="2" fill="${INK}"/>
    <path d="M44 8 h14 a3 3 0 0 1 3 3 v6 a3 3 0 0 1 -3 3 h-8 l-4 4 v-4 h-2 a3 3 0 0 1 -3 -3 v-6 a3 3 0 0 1 3 -3 z" fill="#eef0ec" ${S}/>
    <path d="M48 14 h8" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`),
  // 5 — Salva Giada in montagna: vetta con bandierina
  5: wrap(`<path d="M4 54 L24 22 L34 36 L42 26 L60 54 Z" fill="#a9c2a6" ${S}/>
    <path d="M24 22 L30 31 L26 29 L22 32 L19 30 Z" fill="#fbf6ee" ${S}/>
    <path d="M42 26 L42 10" ${S}/><path d="M42 10 L52 13 L42 17" fill="#c9737b" ${S}/>
    <path d="M10 54 Q24 44 36 54" fill="none" stroke="#d9bc76" stroke-width="2.2" stroke-dasharray="2 4" stroke-linecap="round"/>`),
  // 6 — Gazpacho: ciotola con zuppa e crostini
  6: wrap(`<ellipse cx="32" cy="30" rx="24" ry="7" fill="#c9737b" ${S}/>
    <path d="M8 30 Q10 52 32 52 Q54 52 56 30" fill="#fbf6ee" ${S}/>
    <path d="M14 38 Q32 46 50 38" fill="none" stroke="#e2e6e1" stroke-width="2.2" stroke-dasharray="1 5" stroke-linecap="round"/>
    <rect x="22" y="26" width="6" height="5" rx="1" fill="#e3cba8" ${S}/><rect x="34" y="27" width="5" height="4" rx="1" fill="#e3cba8" ${S}/>
    <circle cx="44" cy="29" r="2.2" fill="#a9c2a6"/>
    <path d="M26 14 q-3 -4 0 -8 M34 14 q-3 -4 0 -8" fill="none" stroke="#d9c7b0" stroke-width="2" stroke-linecap="round"/>`),
  // 7 — Le foglie più belle: foglia d'acero
  7: wrap(`<path d="M32 6 L36 18 L46 12 L43 25 L56 25 L46 34 L50 45 L37 41 L33 54 L31 54 L27 41 L14 45 L18 34 L8 25 L21 25 L18 12 L28 18 Z" fill="#d9a35f" ${S}/>
    <path d="M32 58 L32 18 M32 34 L44 18 M32 34 L20 18 M32 40 L46 30 M32 40 L18 30" fill="none" stroke="#a8733f" stroke-width="1.6" stroke-linecap="round"/>`),
  // 8 — Collo o colo? due tessere con le doppie
  8: wrap(`<rect x="8" y="16" width="22" height="30" rx="5" fill="#b7cdb2" ${S} transform="rotate(-8 19 31)"/>
    <rect x="34" y="16" width="22" height="30" rx="5" fill="#d89a9c" ${S} transform="rotate(7 45 31)"/>
    <path d="M17 22 V38 H23" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-8 19 31)"/>
    <path d="M43 22 V38 H49" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="rotate(7 45 31)"/>
    <path d="M18 54 Q32 48 46 54" fill="none" stroke="#c9737b" stroke-width="2.2" stroke-linecap="round"/>`),
  // 9 — Il colpo da maestro: palle da biliardo
  9: wrap(`<circle cx="24" cy="38" r="14" fill="#86a891" ${S}/><circle cx="24" cy="38" r="6" fill="#fff" ${S}/>
    <circle cx="44" cy="26" r="11" fill="#fbf6ee" ${S}/>
    <path d="M50 52 L60 12" stroke="#c9a45c" stroke-width="4" stroke-linecap="round"/><path d="M58 20 L60 12" stroke="#e2e6e1" stroke-width="4" stroke-linecap="round"/>
    <circle cx="19" cy="32" r="2.5" fill="#fff" opacity=".8"/>`),
  // 10 — Officina RC: macchinina
  10: wrap(`<path d="M8 40 C8 34 12 32 18 31 L24 22 C26 20 28 19 31 19 H42 C45 19 47 21 49 24 L53 31 C57 32 58 35 58 40 Z" fill="#c9737b" ${S}/>
    <path d="M27 24 H35 V31 H23 Z M39 24 H44 L48 31 H39 Z" fill="#eef0ec" ${S}/>
    <circle cx="20" cy="42" r="6" fill="#6b5a55" ${S}/><circle cx="20" cy="42" r="2.4" fill="#ead7a4"/>
    <circle cx="46" cy="42" r="6" fill="#6b5a55" ${S}/><circle cx="46" cy="42" r="2.4" fill="#ead7a4"/>
    <path d="M14 52 l6 -2 M44 52 l6 -2" stroke="#dfe4e0" stroke-width="2" stroke-linecap="round"/>`),
  // 11 — Strada per il Nivolet: tornanti e lago
  11: wrap(`<path d="M4 50 L22 20 L32 32 L40 22 L60 50 Z" fill="#e6eae5" ${S}/>
    <path d="M22 20 L27 27 L22 25 L18 27 Z" fill="#fff" ${S}/>
    <path d="M10 58 C30 56 40 52 26 46 C14 42 30 38 44 36" fill="none" stroke="#b9a07c" stroke-width="5" stroke-linecap="round"/>
    <path d="M10 58 C30 56 40 52 26 46 C14 42 30 38 44 36" fill="none" stroke="#fbf6ee" stroke-width="1.2" stroke-dasharray="2 3"/>
    <ellipse cx="50" cy="54" rx="10" ry="3.5" fill="#d9e0db" ${S}/>
    <circle cx="52" cy="12" r="5" fill="#ead7a4" ${S}/>`),
  // 12 — La corona d'alloro
  12: wrap(`<path d="M22 52 C10 46 8 30 14 18 M42 52 C54 46 56 30 50 18" fill="none" stroke="#b49a7a" stroke-width="2.4" stroke-linecap="round"/>
    ${[[14, 44, -40], [11, 34, -20], [12, 24, 0], [17, 15, 20], [50, 44, 40], [53, 34, 20], [52, 24, 0], [47, 15, -20]].map(([x, y, r]) =>
      `<ellipse cx="${x}" cy="${y}" rx="4" ry="7.5" fill="#a9c2a6" ${S} transform="rotate(${r} ${x} ${y})"/>`).join("")}
    <path d="M26 52 L32 56 L38 52 L32 50 Z" fill="#c9737b" ${S}/>`),
  // 13 — Tramonto in Liguria: case colorate sul mare
  13: wrap(`<circle cx="46" cy="30" r="9" fill="#e0b878" ${S}/>
    <path d="M4 40 H60 V58 H4 Z" fill="#e2e6e1" ${S}/>
    <rect x="8" y="22" width="11" height="20" fill="#d89a9c" ${S}/><rect x="19" y="16" width="11" height="26" fill="#ead7a4" ${S}/><rect x="30" y="26" width="10" height="16" fill="#b7cdb2" ${S}/>
    <path d="M11 27 h4 M11 33 h4 M22 21 h4 M22 28 h4 M22 35 h4 M33 31 h4" stroke="#4f7d63" stroke-width="2.4"/>
    <path d="M42 48 h12 M46 53 h8" stroke="#fbf6ee" stroke-width="2" stroke-linecap="round"/>`),
  // 14 — A teatro: maschere
  14: wrap(`<path d="M8 14 C16 10 26 10 32 14 C32 28 28 38 20 40 C12 38 8 28 8 14 Z" fill="#d89a9c" ${S}/>
    <path d="M13 21 q3 -2 6 0 M22 21 q3 -2 6 0" fill="none" ${S}/><path d="M14 30 Q20 36 26 30" fill="none" ${S}/>
    <path d="M32 26 C38 22 48 22 56 26 C56 40 52 50 44 52 C36 50 32 40 32 26 Z" fill="#86a891" ${S}/>
    <path d="M37 34 q3 2 6 0 M46 34 q3 2 6 0" fill="none" ${S}/><path d="M38 45 Q44 39 50 45" fill="none" ${S}/>
    <path d="M18 44 q-4 6 -8 8 M44 54 q4 3 8 3" fill="none" stroke="#d9bc76" stroke-width="2" stroke-linecap="round"/>`),
  // 15 — Le stelle di Ceresole: luna e stelle sul lago
  15: wrap(`<rect x="4" y="4" width="56" height="56" rx="12" fill="#2f4a3c"/>
    <path d="M24 12 a10 10 0 1 0 10 14 a8 8 0 1 1 -10 -14 z" fill="#ead7a4" ${S}/>
    <path d="M44 12 l2 5 l5 1 l-4 3 l1 5 l-4 -3 l-4 3 l1 -5 l-4 -3 l5 -1 z" fill="#fbf6ee" ${S}/>
    <circle cx="52" cy="30" r="1.8" fill="#fbf6ee"/><circle cx="38" cy="30" r="1.4" fill="#fbf6ee"/>
    <path d="M4 44 H60 V48 a12 12 0 0 1 -12 12 H16 a12 12 0 0 1 -12 -12 Z" fill="#cfd8d1"/>
    <path d="M12 50 h10 M30 53 h14" stroke="#fbf6ee" stroke-width="2" stroke-linecap="round"/>
    <rect x="4" y="4" width="56" height="56" rx="12" fill="none" ${S}/>`),
  // 16 — Il cubo magico
  16: wrap(`${(() => {
      const C = 0.866, s = 7;
      const P = (x, y, z) => [32 + (x - z) * C * s, 30 + (x + z) * 0.5 * s - y * s];
      const cols = { U: ["#fbf6ee", "#ead7a4", "#fbf6ee", "#ead7a4", "#fbf6ee", "#ead7a4", "#fbf6ee", "#ead7a4", "#fbf6ee"],
        F: ["#a9c2a6", "#e2e6e1", "#a9c2a6", "#e2e6e1", "#a9c2a6", "#e2e6e1", "#a9c2a6", "#e2e6e1", "#a9c2a6"],
        R: ["#c9737b", "#d9a35f", "#c9737b", "#d9a35f", "#c9737b", "#d9a35f", "#c9737b", "#d9a35f", "#c9737b"] };
      let out = "";
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const u = [[-1.5 + j, 1.5, -1.5 + i], [-0.5 + j, 1.5, -1.5 + i], [-0.5 + j, 1.5, -0.5 + i], [-1.5 + j, 1.5, -0.5 + i]].map((p) => P(...p));
        const f = [[-1.5 + j, 1.5 - i, 1.5], [-0.5 + j, 1.5 - i, 1.5], [-0.5 + j, 0.5 - i, 1.5], [-1.5 + j, 0.5 - i, 1.5]].map((p) => P(...p));
        const r = [[1.5, 1.5 - i, 1.5 - j], [1.5, 1.5 - i, 0.5 - j], [1.5, 0.5 - i, 0.5 - j], [1.5, 0.5 - i, 1.5 - j]].map((p) => P(...p));
        const k = i * 3 + j;
        for (const [pts, c] of [[u, cols.U[k]], [f, cols.F[k]], [r, cols.R[k]]]) out += `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="${c}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
      }
      return out;
    })()}`),
  // 17 — Arriva il Natale: una pallina di Natale con il nastro
  17: wrap(`<path d="M32 4 V14" stroke="#b49a7a" stroke-width="2"/><path d="M22 8 Q32 2 42 8 L32 14 Z" fill="#c9737b" ${S}/>
    <rect x="26" y="14" width="12" height="8" rx="2" fill="#e0c88a" ${S}/>
    <circle cx="32" cy="40" r="20" fill="#c9737b" ${S}/>
    <path d="M13 36 Q32 46 51 36" fill="none" stroke="#f6e3b4" stroke-width="4"/>
    <path d="M14 46 Q32 54 50 46" fill="none" stroke="#a9c2a6" stroke-width="3"/>
    <circle cx="25" cy="31" r="3" fill="#fff" opacity=".75"/>`),
  // 18 — L'albero insieme: abete con palline e puntale
  18: wrap(`<rect x="28" y="50" width="8" height="8" fill="#b49a7a" ${S}/><path d="M32 12 L48 34 L41 34 L54 50 L10 50 L23 34 L16 34 Z" fill="#86a891" ${S}/>
    <circle cx="26" cy="40" r="3" fill="#c9737b" ${S}/><circle cx="39" cy="44" r="3" fill="#e0b878" ${S}/><circle cx="34" cy="28" r="2.6" fill="#a9c7d9" ${S}/><circle cx="28" cy="30" r="2" fill="#e0b878"/>
    <path d="M32 3 L34.4 8.6 L40 9 L35.6 12.6 L37 18 L32 15 L27 18 L28.4 12.6 L24 9 L29.6 8.6 Z" fill="#e0b878" ${S}/>`),
};
