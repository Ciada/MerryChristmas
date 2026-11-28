// Suoni sintetizzati con WebAudio: nessun file audio, nessun copyright.
import { Save } from "./storage.js";

let ctx = null;
function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone({ freq = 440, to = null, type = "sine", dur = 0.15, vol = 0.18, delay = 0 }) {
  if (!Save.get().sound) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.12, vol = 0.12, delay = 0, freq = 1200 }) {
  if (!Save.get().sound) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 1.2;
  const g = a.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0);
}

/** Rumore filtrato con attacco morbido e filtro che può scivolare (per suoni "veri": sorsi, morsi, fiato). */
function burst({ dur = 0.1, vol = 0.1, delay = 0, type = "bandpass", freq = 1000, to = null, q = 1, attack = 0.004 }) {
  if (!Save.get().sound) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const buf = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * dur)), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(freq, t0);
  if (to) f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0); src.stop(t0 + dur + 0.02);
}
/** tanti piccoli scricchiolii ravvicinati: crosta del pane, carta stagnola */
function crackle(delay, span, n, vol, freq = 4000) {
  for (let i = 0; i < n; i++) {
    burst({ dur: 0.008 + Math.random() * 0.02, vol: vol * (0.4 + Math.random() * 0.8), delay: delay + Math.random() * span, type: "highpass", freq: freq * (0.7 + Math.random() * 0.8), q: 0.7, attack: 0.001 });
  }
}
/** un sorso: la gola che manda giù, con una bollicina nella borraccia */
function gulp(delay) {
  tone({ freq: 190, to: 85, dur: 0.11, vol: 0.2, type: "sine", delay });
  burst({ dur: 0.09, vol: 0.12, delay, type: "lowpass", freq: 420, q: 2 });
  tone({ freq: 620 + Math.random() * 200, to: 1250, dur: 0.05, vol: 0.05, type: "sine", delay: delay + 0.08 });
  tone({ freq: 900 + Math.random() * 200, to: 1600, dur: 0.04, vol: 0.035, type: "sine", delay: delay + 0.13 });
}
/** una masticata (più è morbido il cibo, più è bassa e ovattata) */
function chew(delay, soft = false) {
  burst({ dur: 0.09, vol: soft ? 0.07 : 0.09, delay, type: "lowpass", freq: soft ? 380 : 650, q: 1.5, attack: 0.01 });
  if (!soft) crackle(delay, 0.07, 4, 0.05, 2600);
}

export const Sfx = {
  unlock() { ac(); }, // da chiamare al primo tocco (iOS)
  tap() { tone({ freq: 660, dur: 0.06, vol: 0.08, type: "triangle" }); },
  boop() {
    tone({ freq: 520 + Math.random() * 120, to: 260, dur: 0.18, vol: 0.22, type: "sine" });
    tone({ freq: 1040, to: 700, dur: 0.08, vol: 0.06, type: "triangle", delay: 0.02 });
  },
  pop() { tone({ freq: 880, to: 1320, dur: 0.09, vol: 0.12, type: "triangle" }); },
  wrong() {
    tone({ freq: 300, to: 200, dur: 0.18, vol: 0.12, type: "square" });
  },
  bark() {
    tone({ freq: 380, to: 180, dur: 0.12, vol: 0.2, type: "sawtooth" });
    noise({ dur: 0.1, vol: 0.08, freq: 900 });
    tone({ freq: 400, to: 190, dur: 0.12, vol: 0.18, type: "sawtooth", delay: 0.17 });
  },
  good() {
    tone({ freq: 784, dur: 0.1, vol: 0.13, type: "triangle" });
    tone({ freq: 1175, dur: 0.16, vol: 0.13, type: "triangle", delay: 0.08 });
  },
  /** jingle di vittoria con campanelle */
  win() {
    const notes = [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659];
    let t = 0;
    for (const n of notes) {
      if (n) {
        tone({ freq: n, dur: 0.22, vol: 0.14, type: "triangle", delay: t });
        tone({ freq: n * 2, dur: 0.12, vol: 0.04, type: "sine", delay: t });
      }
      t += n ? 0.13 : 0.1;
    }
    tone({ freq: 1568, dur: 0.6, vol: 0.05, type: "sine", delay: t });
  },
  /** interruttore della luce */
  click() {
    noise({ dur: 0.03, vol: 0.2, freq: 3000 });
    tone({ freq: 1800, dur: 0.03, vol: 0.05, type: "square", delay: 0.01 });
  },
  /** passo leggero */
  step() { noise({ dur: 0.05, vol: 0.05, freq: 500 }); },
  /** muro / mobile */
  bump() { tone({ freq: 140, to: 90, dur: 0.1, vol: 0.14, type: "sine" }); },
  /** AHIA! */
  ouch() {
    tone({ freq: 900, to: 420, dur: 0.22, vol: 0.16, type: "sawtooth" });
    tone({ freq: 700, to: 300, dur: 0.3, vol: 0.12, type: "triangle", delay: 0.12 });
  },
  /** tuono lontano */
  thunder() {
    noise({ dur: 0.9, vol: 0.22, freq: 120 });
    noise({ dur: 0.6, vol: 0.12, freq: 260, delay: 0.15 });
  },
  /** applausi: forza 1–3 (più forte = più mani) */
  applause(power = 2) {
    const claps = 10 + power * 14;
    const dur = 0.9 + power * 0.4;
    for (let i = 0; i < claps; i++) {
      noise({ dur: 0.035, vol: 0.05 + Math.random() * 0.05 * power, freq: 900 + Math.random() * 1800, delay: Math.random() * dur });
    }
  },
  /** frullatore (chiamalo a ripetizione mentre frulla) */
  whir() { tone({ freq: 140 + Math.random() * 30, to: 190, dur: 0.16, vol: 0.06, type: "sawtooth" }); },
  /** campanello di casa: din-don */
  doorbell() {
    tone({ freq: 784, dur: 0.6, vol: 0.16, type: "sine" });
    tone({ freq: 622, dur: 0.9, vol: 0.16, type: "sine", delay: 0.45 });
  },
  /** liquido versato */
  pour() { noise({ dur: 0.5, vol: 0.08, freq: 600 }); },
  /** una nota qualsiasi (per piccole melodie) */
  note(freq, dur = 0.2, vol = 0.06, type = "triangle", delay = 0) { tone({ freq, dur, vol, type, delay }); },
  /** foglia secca che si sbriciola */
  crunch() { noise({ dur: 0.16, vol: 0.14, freq: 2600 }); noise({ dur: 0.1, vol: 0.08, freq: 1400, delay: 0.05 }); },
  /** scatto della macchina fotografica */
  shutter() { noise({ dur: 0.04, vol: 0.22, freq: 3200 }); noise({ dur: 0.05, vol: 0.16, freq: 1800, delay: 0.09 }); },
  /** beve dalla borraccia: tappo, tre sorsi e un "aah" soddisfatto */
  drink() {
    tone({ freq: 700, to: 320, dur: 0.05, vol: 0.12, type: "triangle" });
    burst({ dur: 0.05, vol: 0.12, type: "highpass", freq: 3000 });
    [0.38, 0.72, 1.06].forEach((t) => gulp(t));
    burst({ dur: 0.45, vol: 0.06, delay: 1.3, type: "bandpass", freq: 1100, to: 600, q: 3, attack: 0.05 });
  },
  /** morso alla baguette: la crosta che si spezza, poi qualche masticata */
  bite() {
    crackle(0, 0.14, 16, 0.12, 3500);
    burst({ dur: 0.08, vol: 0.14, type: "lowpass", freq: 900, q: 1 });
    [0.3, 0.58, 0.86].forEach((t) => chew(t));
  },
  /** cioccolatino: la carta che si scarta, poi si scioglie in bocca ("mmm") */
  choco() {
    crackle(0, 0.35, 22, 0.06, 5200);
    [0.5, 0.78].forEach((t) => chew(t, true));
    tone({ freq: 196, to: 233, dur: 0.5, vol: 0.05, type: "sine", delay: 1.0 });
    tone({ freq: 392, to: 466, dur: 0.5, vol: 0.015, type: "sine", delay: 1.0 });
  },
  /** ventilatore portatile: clic dell'interruttore, motorino che ronza e aria che soffia */
  fan(dur = 1.5) {
    if (!Save.get().sound) return;
    const a = ac(); if (!a) return;
    burst({ dur: 0.03, vol: 0.14, type: "highpass", freq: 2500, attack: 0.001 });
    const t0 = a.currentTime + 0.05, t1 = t0 + dur;
    const o = a.createOscillator(); o.type = "sawtooth";
    o.frequency.setValueAtTime(60, t0); o.frequency.exponentialRampToValueAtTime(210, t0 + 0.25);
    o.frequency.setValueAtTime(210, t1 - 0.3); o.frequency.exponentialRampToValueAtTime(80, t1);
    const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.03, t0 + 0.2);
    g.gain.setValueAtTime(0.03, t1 - 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t1);
    o.connect(lp).connect(g).connect(a.destination); o.start(t0); o.stop(t1 + 0.05);
    // aria: rumore soffiato che pulsa al ritmo delle pale
    const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(); src.buffer = buf;
    const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1600; bp.Q.value = 0.6;
    const ng = a.createGain();
    ng.gain.setValueAtTime(0.0001, t0); ng.gain.exponentialRampToValueAtTime(0.05, t0 + 0.3);
    ng.gain.setValueAtTime(0.05, t1 - 0.3); ng.gain.exponentialRampToValueAtTime(0.0001, t1);
    const lfo = a.createOscillator(); lfo.frequency.value = 22;
    const lg = a.createGain(); lg.gain.value = 0.02;
    lfo.connect(lg).connect(ng.gain);
    src.connect(bp).connect(ng).connect(a.destination);
    src.start(t0); lfo.start(t0); src.stop(t1); lfo.stop(t1);
  },
  /** si siede sulla panchina: legno che scricchiola e un sospiro di sollievo */
  sitDown() {
    tone({ freq: 160, to: 120, dur: 0.12, vol: 0.12, type: "triangle" });
    tone({ freq: 340, to: 290, dur: 0.18, vol: 0.04, type: "square", delay: 0.06 });
    burst({ dur: 0.6, vol: 0.07, delay: 0.25, type: "bandpass", freq: 1300, to: 450, q: 2.5, attack: 0.06 });
  },
  /** musica calma della foto finale: tre accordi lenti */
  ending() {
    [[392, 494, 587], [349, 440, 523], [392, 494, 659]].forEach((ch, i) => ch.forEach((f) => tone({ freq: f, dur: 1.6, vol: 0.04, type: "sine", delay: 0.3 + i * 1.3 })));
  },
  chime() {
    [1046, 1318, 1568, 2093].forEach((f, i) => tone({ freq: f, dur: 0.5, vol: 0.07, type: "sine", delay: i * 0.09 }));
  },
};
