// Barbatos Atelier — Suoni in stile plancia mecha, generati al momento con l'audio del browser
// (nessun file registrato: sono tutti originali, fatti di oscillatori e rumore filtrato).
import { imp } from './impostazioni.js';

let ctx = null, master = null, ultimo = 0;
export const ultimoSuono = () => ultimo;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  master.gain.value = .35 * imp().volume;
  return ctx;
}
// Il browser permette l'audio solo dopo un tocco: lo "sblocco" al primo gesto
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { if (imp().suoni) audio(); }, { once: true, capture: true }));

function tono({ f = 880, f2 = null, tipo = 'sine', dur = .08, vol = .5, att = .004, dopo = 0, filtro = null }) {
  const c = ctx, t = c.currentTime + dopo;
  const o = c.createOscillator(), g = c.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  let n = o; if (filtro) { const bq = c.createBiquadFilter(); bq.type = 'lowpass'; bq.frequency.value = filtro; o.connect(bq); n = bq; }
  n.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
}
function soffio({ dur = .25, vol = .25, da = 400, a = 3000, dopo = 0, q = 1.2 }) {
  const c = ctx, t = c.currentTime + dopo, len = Math.ceil(c.sampleRate * dur);
  const b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b;
  const bq = c.createBiquadFilter(); bq.type = 'bandpass'; bq.Q.value = q; bq.frequency.setValueAtTime(da, t); bq.frequency.exponentialRampToValueAtTime(a, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .2); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(bq); bq.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .02);
}

const SUONI = {
  tap: () => tono({ f: 1650, f2: 1250, tipo: 'triangle', dur: .045, vol: .22 }),
  apri: () => { soffio({ dur: .22, vol: .12, da: 500, a: 2600, q: 2 }); tono({ f: 520, f2: 780, tipo: 'sine', dur: .14, vol: .12 }); },
  chiudi: () => { soffio({ dur: .18, vol: .1, da: 2400, a: 500, q: 2 }); },
  conferma: () => { tono({ f: 990, tipo: 'square', dur: .05, vol: .12, filtro: 3200 }); tono({ f: 1480, tipo: 'square', dur: .09, vol: .12, dopo: .06, filtro: 3200 }); },
  annulla: () => { tono({ f: 900, f2: 520, tipo: 'triangle', dur: .12, vol: .2 }); },
  errore: () => { tono({ f: 180, tipo: 'sawtooth', dur: .1, vol: .18, filtro: 900 }); tono({ f: 150, tipo: 'sawtooth', dur: .14, vol: .18, dopo: .13, filtro: 900 }); },
  // fase completata: servo idraulico + arpeggio che sale
  fase: () => {
    soffio({ dur: .35, vol: .16, da: 300, a: 1800, q: 1.5 });
    [523, 659, 784, 1046].forEach((f, i) => tono({ f, tipo: 'square', dur: .16, vol: .1, dopo: .12 + i * .08, filtro: 2600 }));
    tono({ f: 1046, tipo: 'sine', dur: .6, vol: .14, dopo: .44 });
  },
  // avvio: il reattore che si accende (sweep basso che sale) + tre bip di sistema
  avvio: () => {
    const c = ctx, t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain(), bq = c.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(48, t); o.frequency.exponentialRampToValueAtTime(190, t + .9);
    bq.type = 'lowpass'; bq.frequency.setValueAtTime(180, t); bq.frequency.exponentialRampToValueAtTime(1800, t + .9);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .3); g.gain.exponentialRampToValueAtTime(.0001, t + 1.2);
    o.connect(bq); bq.connect(g); g.connect(master); o.start(t); o.stop(t + 1.25);
    [0, 1, 2].forEach(i => tono({ f: 1760, tipo: 'square', dur: .04, vol: .08, dopo: .95 + i * .11, filtro: 4000 }));
  },
  notifica: () => { tono({ f: 1320, tipo: 'sine', dur: .09, vol: .14 }); tono({ f: 1760, tipo: 'sine', dur: .12, vol: .12, dopo: .09 }); },
};

// Suona un effetto (se i suoni sono accesi). Evita raffiche: al massimo uno ogni 40 ms.
export function suona(nome) {
  if (!imp().suoni || !SUONI[nome]) return;
  const ora = performance.now(); if (ora - ultimo < 40 && nome === 'tap') return; ultimo = ora;
  const c = audio(); if (!c) return;
  const via = () => { try { SUONI[nome](); } catch {} };
  if (c.state !== 'running') { c.resume().then(() => { if (c.state === 'running') via(); }).catch(() => {}); return; }
  via();
}
