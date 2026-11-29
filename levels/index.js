// Registro dei livelli: id -> file in levels/
// I livelli non ancora pronti usano placeholder.js (si superano con un pulsante).
export const LEVEL_FILES = {
  1: "01-boop.js",
  2: "02-cane-bau.js",
  3: "03-doppie.js",
  4: "04-chiodi.js",
  5: "05-africa.js",
  6: "06-gazpacho.js",
  7: "07-biliardo.js",
  8: "08-rc.js",
  9: "09-montagna.js",
  10: "10-nivolet.js",
  11: "11-foglie.js",
  12: "12-liguria.js",
  13: "13-teatro.js",
  14: "14-corona.js",
  15: "15-cubo.js",
  16: "16-addobbi.js",
  17: "17-stelle.js",
};

export async function loadLevel(id) {
  const file = LEVEL_FILES[id] || "placeholder.js";
  const mod = await import(`./${file}`);
  return mod.default;
}
