// Calendario dell'avvento: una casella nuova al giorno, in ordine.
// La casella N si apre N-1 giorni dopo l'inizio (CONTENT.calendar.startDate o la prima apertura del gioco)
// e solo dopo aver superato la N-1. Le caselle già superate si rigiocano sempre.
import { CONTENT } from "../content.js";
import { Save } from "./storage.js";

const DAY = 86400000;
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

export function startDay() {
  return CONTENT.calendar?.startDate || Save.ensureStart(ymd(new Date()));
}

/** giorni passati dall'inizio (0 = il primo giorno) */
export function dayIndex() {
  const t = new Date();
  const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  return Math.round((today - parse(startDay())) / DAY);
}

/** quanti giorni mancano perché la casella sia aperta (0 = oggi o già passata) */
export function daysUntil(id) {
  if (isFree() || Save.get().allDays) return 0;
  return Math.max(0, id - 1 - dayIndex());
}

/** versione libera: tutte le caselle aperte subito, in qualsiasi ordine (CONTENT.calendar.free) */
export const isFree = () => !!CONTENT.calendar?.free;

export function isPlayable(id) {
  return isFree() || Save.isDone(id) || (Save.isUnlocked(id) && daysUntil(id) === 0);
}

export const fill = (tpl, vars) => String(tpl || "").replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
