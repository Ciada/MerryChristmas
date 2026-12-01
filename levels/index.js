// Registro dei livelli: id -> file in levels/
// I livelli non ancora pronti usano placeholder.js (si superano con un pulsante).
export const LEVEL_FILES = {
  1: "01-boop.js",
  2: "02-africa.js",
  3: "03-chiodi.js",
  4: "04-cane-bau.js",
  5: "05-montagna.js",
  6: "06-gazpacho.js",
  7: "07-foglie.js",
  8: "08-doppie.js",
  9: "09-biliardo.js",
  10: "10-rc.js",
  11: "11-nivolet.js",
  12: "12-corona.js",
  13: "13-liguria.js",
  14: "14-teatro.js",
  15: "15-stelle.js",
  16: "16-cubo.js",
  17: "17-addobbi.js",
  18: "18-albero.js",
};

export async function loadLevel(id) {
  const file = LEVEL_FILES[id] || "placeholder.js";
  const mod = await import(`./${file}`);
  return mod.default;
}
