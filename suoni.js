// Barbatos Atelier — Suoni dell'app, generati al momento con l'audio del browser
// (nessun file registrato: sono tutti originali, fatti di oscillatori e rumore filtrato).
// Ci sono più "set" (Plancia, Mobile Suit, Newtype, Retro, Minimal, Reattore) e si sceglie quali eventi suonano.
import { imp } from './impostazioni.js';

let ctx = null, master = null, comp = null, ultimo = 0;
export const ultimoSuono = () => ultimo;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); master = ctx.createGain();
    // il compressore permette di alzare il volume senza gracchiare
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .15;
    master.connect(comp); comp.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  master.gain.value = 1.1 * imp().volume;
  return ctx;
}
// Il browser permette l'audio solo dopo un tocco: lo "sblocco" al primo gesto
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { if (imp().suoni) audio(); }, { once: true, capture: true }));

function tono({ f = 880, f2 = null, tipo = 'sine', dur = .08, vol = .5, att = .004, dopo = 0, filtro = null, q = 1 }) {
  const c = ctx, t = c.currentTime + dopo;
  const o = c.createOscillator(), g = c.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  let n = o; if (filtro) { const bq = c.createBiquadFilter(); bq.type = 'lowpass'; bq.frequency.value = filtro; bq.Q.value = q; o.connect(bq); n = bq; }
  n.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
}
function soffio({ dur = .25, vol = .25, da = 400, a = 3000, dopo = 0, q = 1.2, tipo = 'bandpass' }) {
  const c = ctx, t = c.currentTime + dopo, len = Math.ceil(c.sampleRate * dur);
  const b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b;
  const bq = c.createBiquadFilter(); bq.type = tipo; bq.Q.value = q; bq.frequency.setValueAtTime(da, t); bq.frequency.exponentialRampToValueAtTime(a, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .15); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(bq); bq.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .02);
}
// eco luminosa (per il set Newtype)
function eco(fn, n = 3, gap = .11, cala = .45) { for (let i = 0; i < n; i++) fn(i * gap, Math.pow(cala, i)); }
// rombo basso che sale (reattore, avvio)
function rombo({ da = 45, a = 190, dur = 1.1, vol = .3, filtroDa = 160, filtroA = 1800, dopo = 0, tipo = 'sawtooth' }) {
  const c = ctx, t = c.currentTime + dopo, o = c.createOscillator(), g = c.createGain(), bq = c.createBiquadFilter();
  o.type = tipo; o.frequency.setValueAtTime(da, t); o.frequency.exponentialRampToValueAtTime(a, t + dur * .8);
  bq.type = 'lowpass'; bq.frequency.setValueAtTime(filtroDa, t); bq.frequency.exponentialRampToValueAtTime(filtroA, t + dur * .8);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .3); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(bq); bq.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
}

// tono "vintage": oscillatore con vibrato lento (tremolio del nastro) e filtro morbido
function vib({ f = 880, f2 = null, tipo = 'square', dur = .12, vol = .2, dopo = 0, prof = 12, vel = 7, filtro = 2200 }) {
  const c = ctx, t = c.currentTime + dopo, o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain(), bq = c.createBiquadFilter();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  lfo.frequency.value = vel; lg.gain.value = prof; lfo.connect(lg); lg.connect(o.frequency);
  bq.type = 'lowpass'; bq.frequency.value = filtro; bq.Q.value = .7;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.setValueAtTime(vol, t + dur * .6); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(bq); bq.connect(g); g.connect(master); o.start(t); lfo.start(t); o.stop(t + dur + .02); lfo.stop(t + dur + .02);
}
// campanello FM (synth anni '80): una portante modulata da un'altra onda
function fm({ f = 880, rapp = 3.5, indice = 3, dur = .4, vol = .18, dopo = 0 }) {
  const c = ctx, t = c.currentTime + dopo, o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain();
  o.frequency.value = f; m.frequency.value = f * rapp;
  mg.gain.setValueAtTime(f * indice, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + dur);
  m.connect(mg); mg.connect(o.frequency);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); m.start(t); o.stop(t + dur + .02); m.stop(t + dur + .02);
}
// colpo metallico (parziali non armoniche, come una lamiera o un gong)
function metallo({ f = 220, dur = .6, vol = .2, dopo = 0, parz = [1, 2.76, 5.4, 8.93] }) { parz.forEach((r, i) => tono({ f: f * r, dur: dur / (1 + i * .5), vol: vol / (1 + i * .8), dopo })); }

const SET = {
  plancia: {
    tap: () => tono({ f: 1650, f2: 1250, tipo: 'triangle', dur: .05, vol: .3 }),
    apri: () => { soffio({ dur: .22, vol: .16, da: 500, a: 2600, q: 2 }); tono({ f: 520, f2: 780, dur: .14, vol: .16 }); },
    chiudi: () => soffio({ dur: .18, vol: .14, da: 2400, a: 500, q: 2 }),
    conferma: () => { tono({ f: 990, tipo: 'square', dur: .05, vol: .16, filtro: 3200 }); tono({ f: 1480, tipo: 'square', dur: .09, vol: .16, dopo: .06, filtro: 3200 }); },
    annulla: () => tono({ f: 900, f2: 520, tipo: 'triangle', dur: .12, vol: .26 }),
    errore: () => { tono({ f: 180, tipo: 'sawtooth', dur: .1, vol: .24, filtro: 900 }); tono({ f: 150, tipo: 'sawtooth', dur: .14, vol: .24, dopo: .13, filtro: 900 }); },
    fase: () => { soffio({ dur: .35, vol: .2, da: 300, a: 1800, q: 1.5 }); [523, 659, 784, 1046].forEach((f, i) => tono({ f, tipo: 'square', dur: .16, vol: .13, dopo: .12 + i * .08, filtro: 2600 })); tono({ f: 1046, dur: .6, vol: .18, dopo: .44 }); },
    avvio: () => { rombo({}); [0, 1, 2].forEach(i => tono({ f: 1760, tipo: 'square', dur: .04, vol: .11, dopo: .95 + i * .11, filtro: 4000 })); },
    notifica: () => { tono({ f: 1320, dur: .09, vol: .2 }); tono({ f: 1760, dur: .12, vol: .17, dopo: .09 }); },
  },
  mobile: {
    tap: () => { tono({ f: 240, f2: 120, tipo: 'square', dur: .06, vol: .22, filtro: 900 }); soffio({ dur: .05, vol: .12, da: 2500, a: 1200, q: 3 }); },
    apri: () => { soffio({ dur: .32, vol: .2, da: 300, a: 1400, q: 4 }); tono({ f: 90, f2: 150, tipo: 'sawtooth', dur: .3, vol: .16, filtro: 600 }); },
    chiudi: () => { soffio({ dur: .25, vol: .18, da: 1400, a: 250, q: 4 }); tono({ f: 70, tipo: 'square', dur: .1, vol: .2, dopo: .2, filtro: 300 }); },
    conferma: () => { tono({ f: 140, tipo: 'square', dur: .08, vol: .26, filtro: 700 }); soffio({ dur: .06, vol: .2, da: 3500, a: 2500, q: 6, dopo: .02 }); },
    annulla: () => tono({ f: 200, f2: 90, tipo: 'sawtooth', dur: .16, vol: .22, filtro: 700 }),
    errore: () => tono({ f: 80, tipo: 'sawtooth', dur: .22, vol: .32, filtro: 500 }),
    fase: () => { soffio({ dur: .5, vol: .24, da: 200, a: 2200, q: 2 }); [130, 196, 261].forEach((f, i) => tono({ f, tipo: 'sawtooth', dur: .3, vol: .16, dopo: .1 + i * .14, filtro: 1400 })); tono({ f: 65, tipo: 'square', dur: .25, vol: .3, dopo: .55, filtro: 250 }); },
    avvio: () => { rombo({ da: 30, a: 120, dur: 1.4, vol: .4, filtroA: 900 }); soffio({ dur: .9, vol: .18, da: 150, a: 3000, q: 1, dopo: .2 }); [0, 1].forEach(i => tono({ f: 60, tipo: 'square', dur: .12, vol: .3, dopo: 1.2 + i * .18, filtro: 300 })); },
    notifica: () => { tono({ f: 330, tipo: 'square', dur: .1, vol: .18, filtro: 1500 }); tono({ f: 495, tipo: 'square', dur: .12, vol: .16, dopo: .11, filtro: 1500 }); },
  },
  newtype: {
    tap: () => eco((d, v) => tono({ f: 2093, dur: .12, vol: .14 * v, dopo: d }), 2, .07),
    apri: () => eco((d, v) => tono({ f: 1318, f2: 1760, dur: .25, vol: .14 * v, dopo: d }), 3, .09),
    chiudi: () => eco((d, v) => tono({ f: 1760, f2: 1174, dur: .22, vol: .12 * v, dopo: d }), 2, .08),
    conferma: () => eco((d, v) => { tono({ f: 1568, dur: .2, vol: .15 * v, dopo: d }); tono({ f: 2349, dur: .3, vol: .12 * v, dopo: d + .07 }); }, 3, .12),
    annulla: () => eco((d, v) => tono({ f: 1174, f2: 880, dur: .2, vol: .14 * v, dopo: d }), 2, .1),
    errore: () => { tono({ f: 466, tipo: 'triangle', dur: .3, vol: .2 }); tono({ f: 440, tipo: 'triangle', dur: .3, vol: .2, dopo: .02 }); },
    fase: () => [1046, 1318, 1568, 2093, 2637].forEach((f, i) => eco((d, v) => tono({ f, dur: .5, vol: .1 * v, dopo: i * .09 + d }), 3, .14)),
    avvio: () => { rombo({ da: 110, a: 440, dur: 1.3, vol: .14, tipo: 'triangle', filtroA: 4000 }); [1046, 1568, 2093].forEach((f, i) => eco((d, v) => tono({ f, dur: .6, vol: .1 * v, dopo: .9 + i * .16 + d }), 3, .15)); },
    notifica: () => eco((d, v) => tono({ f: 1760, dur: .25, vol: .14 * v, dopo: d }), 3, .1),
  },
  retro: {
    tap: () => tono({ f: 880, tipo: 'square', dur: .04, vol: .12 }),
    apri: () => [523, 784].forEach((f, i) => tono({ f, tipo: 'square', dur: .05, vol: .12, dopo: i * .05 })),
    chiudi: () => [784, 523].forEach((f, i) => tono({ f, tipo: 'square', dur: .05, vol: .12, dopo: i * .05 })),
    conferma: () => [659, 988].forEach((f, i) => tono({ f, tipo: 'square', dur: .07, vol: .13, dopo: i * .07 })),
    annulla: () => [392, 262].forEach((f, i) => tono({ f, tipo: 'square', dur: .08, vol: .13, dopo: i * .08 })),
    errore: () => [196, 147].forEach((f, i) => tono({ f, tipo: 'square', dur: .12, vol: .15, dopo: i * .12 })),
    fase: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tono({ f, tipo: 'square', dur: .1, vol: .12, dopo: i * .09 })),
    avvio: () => [262, 330, 392, 523, 659, 784, 1046].forEach((f, i) => tono({ f, tipo: 'square', dur: .09, vol: .12, dopo: i * .08 })),
    notifica: () => [1046, 1318].forEach((f, i) => tono({ f, tipo: 'square', dur: .06, vol: .12, dopo: i * .06 })),
  },
  minimal: {
    tap: () => tono({ f: 1200, dur: .025, vol: .14 }),
    apri: () => tono({ f: 700, f2: 900, dur: .08, vol: .12 }),
    chiudi: () => tono({ f: 900, f2: 700, dur: .08, vol: .1 }),
    conferma: () => tono({ f: 1400, dur: .07, vol: .14 }),
    annulla: () => tono({ f: 800, dur: .07, vol: .12 }),
    errore: () => tono({ f: 300, dur: .15, vol: .16, tipo: 'triangle' }),
    fase: () => [880, 1320].forEach((f, i) => tono({ f, dur: .25, vol: .14, dopo: i * .12 })),
    avvio: () => [660, 990, 1320].forEach((f, i) => tono({ f, dur: .3, vol: .12, dopo: i * .15 })),
    notifica: () => tono({ f: 1320, dur: .12, vol: .14 }),
  },
  vintage: {
    tap: () => vib({ f: 1180, dur: .05, vol: .16, prof: 8 }),
    apri: () => { vib({ f: 440, f2: 880, dur: .2, vol: .14, prof: 18, vel: 9 }); soffio({ dur: .2, vol: .06, da: 1500, a: 3000, q: .7 }); },
    chiudi: () => vib({ f: 880, f2: 440, dur: .18, vol: .13, prof: 18, vel: 9 }),
    conferma: () => [784, 1175].forEach((f, i) => vib({ f, dur: .09, vol: .15, dopo: i * .09 })),
    annulla: () => vib({ f: 520, f2: 330, tipo: 'triangle', dur: .18, vol: .2 }),
    errore: () => [233, 220].forEach((f, i) => vib({ f, tipo: 'sawtooth', dur: .16, vol: .18, dopo: i * .17, filtro: 1000 })),
    fase: () => { [523, 659, 784, 1046].forEach((f, i) => vib({ f, dur: .14, vol: .14, dopo: i * .1 })); vib({ f: 1046, tipo: 'triangle', dur: .8, vol: .16, dopo: .42, prof: 20, vel: 6 }); },
    avvio: () => { soffio({ dur: 1.2, vol: .1, da: 200, a: 2200, q: .6 }); [0, .25, .5].forEach(d => vib({ f: 1568, tipo: 'sine', dur: .18, vol: .16, dopo: d, prof: 4 })); [392, 523, 659, 784].forEach((f, i) => vib({ f, dur: .2, vol: .14, dopo: .8 + i * .12 })); },
    notifica: () => [1046, 1568].forEach((f, i) => vib({ f, tipo: 'sine', dur: .15, vol: .16, dopo: i * .12 })),
  },
  fm: {
    tap: () => fm({ f: 1320, rapp: 2, indice: 1.5, dur: .08, vol: .14 }),
    apri: () => fm({ f: 660, rapp: 1.5, indice: 4, dur: .3, vol: .14 }),
    chiudi: () => fm({ f: 440, rapp: 1.5, indice: 3, dur: .22, vol: .12 }),
    conferma: () => [988, 1480].forEach((f, i) => fm({ f, rapp: 3.5, indice: 2, dur: .35, vol: .13, dopo: i * .08 })),
    annulla: () => fm({ f: 392, rapp: .5, indice: 3, dur: .25, vol: .16 }),
    errore: () => fm({ f: 147, rapp: 1.41, indice: 6, dur: .35, vol: .2 }),
    fase: () => [523, 659, 784, 1046, 1318].forEach((f, i) => fm({ f, rapp: 3.5, indice: 2.5, dur: .6, vol: .11, dopo: i * .09 })),
    avvio: () => { fm({ f: 55, rapp: 1, indice: 8, dur: 1.4, vol: .22 }); [523, 784, 1046, 1568].forEach((f, i) => fm({ f, rapp: 3.5, indice: 2, dur: .8, vol: .1, dopo: .7 + i * .13 })); },
    notifica: () => fm({ f: 1046, rapp: 3.5, indice: 2, dur: .5, vol: .14 }),
  },
  ferro: {
    tap: () => { metallo({ f: 640, dur: .12, vol: .12 }); soffio({ dur: .04, vol: .1, da: 5000, a: 3000, q: 4 }); },
    apri: () => { soffio({ dur: .3, vol: .16, da: 200, a: 900, q: 6 }); metallo({ f: 180, dur: .4, vol: .14, dopo: .22 }); },
    chiudi: () => { soffio({ dur: .22, vol: .14, da: 900, a: 200, q: 6 }); tono({ f: 70, tipo: 'square', dur: .12, vol: .22, dopo: .18, filtro: 260 }); },
    conferma: () => { tono({ f: 90, f2: 50, dur: .18, vol: .35 }); metallo({ f: 420, dur: .35, vol: .12, dopo: .02 }); },
    annulla: () => metallo({ f: 150, dur: .35, vol: .16 }),
    errore: () => { tono({ f: 55, tipo: 'sawtooth', dur: .3, vol: .3, filtro: 300 }); metallo({ f: 110, dur: .5, vol: .12 }); },
    fase: () => { [0, .18, .36].forEach(d => { tono({ f: 80, f2: 45, dur: .16, vol: .32, dopo: d }); metallo({ f: 300, dur: .25, vol: .1, dopo: d }); }); metallo({ f: 110, dur: 1.4, vol: .22, dopo: .6 }); },
    avvio: () => { rombo({ da: 28, a: 70, dur: 1.6, vol: .4, filtroA: 500 }); [.9, 1.15].forEach(d => tono({ f: 60, f2: 35, dur: .25, vol: .4, dopo: d })); metallo({ f: 98, dur: 1.6, vol: .2, dopo: 1.15 }); },
    notifica: () => metallo({ f: 520, dur: .45, vol: .14 }),
  },
  gn: {
    tap: () => [2637, 3951].forEach((f, i) => tono({ f, dur: .1, vol: .08, dopo: i * .02 })),
    apri: () => { soffio({ dur: .4, vol: .08, da: 4000, a: 9000, q: 1, tipo: 'highpass' }); [1760, 2637, 3520].forEach((f, i) => tono({ f, dur: .4, vol: .07, dopo: i * .05 })); },
    chiudi: () => [3520, 2637].forEach((f, i) => tono({ f, dur: .25, vol: .07, dopo: i * .05 })),
    conferma: () => eco((d, v) => [2093, 3136].forEach(f => tono({ f, dur: .35, vol: .08 * v, dopo: d })), 3, .1),
    annulla: () => tono({ f: 1760, f2: 1318, dur: .25, vol: .1 }),
    errore: () => { tono({ f: 622, tipo: 'triangle', dur: .3, vol: .16 }); tono({ f: 659, tipo: 'triangle', dur: .3, vol: .16 }); },
    fase: () => { soffio({ dur: 1, vol: .1, da: 3000, a: 10000, q: .6, tipo: 'highpass' }); [1318, 1760, 2349, 2637, 3520].forEach((f, i) => eco((d, v) => tono({ f, dur: .6, vol: .07 * v, dopo: i * .07 + d }), 3, .12)); },
    avvio: () => { soffio({ dur: 1.6, vol: .12, da: 2000, a: 11000, q: .5, tipo: 'highpass' }); rombo({ da: 220, a: 880, dur: 1.2, vol: .1, tipo: 'sine', filtroA: 6000 }); [1760, 2637, 3520, 5274].forEach((f, i) => eco((d, v) => tono({ f, dur: .7, vol: .07 * v, dopo: 1 + i * .1 + d }), 3, .15)); },
    notifica: () => eco((d, v) => tono({ f: 2637, dur: .3, vol: .09 * v, dopo: d }), 3, .09),
  },
  fighter: {
    tap: () => { soffio({ dur: .06, vol: .2, da: 3000, a: 800, q: .8, tipo: 'lowpass' }); tono({ f: 160, f2: 90, dur: .07, vol: .2 }); },
    apri: () => soffio({ dur: .25, vol: .2, da: 600, a: 4000, q: 1.5 }),
    chiudi: () => soffio({ dur: .2, vol: .18, da: 4000, a: 600, q: 1.5 }),
    conferma: () => { soffio({ dur: .12, vol: .3, da: 4000, a: 300, q: .6, tipo: 'lowpass' }); tono({ f: 110, f2: 55, dur: .2, vol: .4 }); },
    annulla: () => soffio({ dur: .2, vol: .18, da: 2000, a: 300, q: 1 }),
    errore: () => metallo({ f: 98, dur: .6, vol: .2 }),
    fase: () => { [0, .12, .24].forEach(d => { soffio({ dur: .1, vol: .28, da: 4000, a: 300, q: .6, tipo: 'lowpass', dopo: d }); tono({ f: 120, f2: 60, dur: .14, vol: .35, dopo: d }); }); metallo({ f: 130, dur: 2, vol: .3, dopo: .45 }); },
    avvio: () => { soffio({ dur: .6, vol: .25, da: 200, a: 5000, q: 1 }); tono({ f: 80, f2: 40, dur: .5, vol: .5, dopo: .55 }); metallo({ f: 110, dur: 2.2, vol: .32, dopo: .55 }); },
    notifica: () => metallo({ f: 330, dur: .7, vol: .16 }),
  },
  cosmic: {
    tap: () => tono({ f: 2200, f2: 3000, tipo: 'square', dur: .03, vol: .08, filtro: 6000 }),
    apri: () => { tono({ f: 400, f2: 2400, dur: .18, vol: .14 }); tono({ f: 2400, tipo: 'square', dur: .03, vol: .06, dopo: .18, filtro: 5000 }); },
    chiudi: () => tono({ f: 2400, f2: 400, dur: .16, vol: .13 }),
    conferma: () => [0, .05, .1].forEach((d, i) => tono({ f: 1800 + i * 600, tipo: 'square', dur: .03, vol: .08, dopo: d, filtro: 6000 })),
    annulla: () => tono({ f: 1200, f2: 300, dur: .18, vol: .14 }),
    errore: () => [0, .1, .2].forEach(d => tono({ f: 300, tipo: 'square', dur: .05, vol: .12, dopo: d, filtro: 1500 })),
    fase: () => { tono({ f: 200, f2: 3200, dur: .5, vol: .14 }); [0, 1, 2, 3, 4, 5].forEach(i => tono({ f: 1600 + i * 400, tipo: 'square', dur: .03, vol: .07, dopo: .45 + i * .05, filtro: 7000 })); tono({ f: 1568, dur: .5, vol: .12, dopo: .8 }); },
    avvio: () => { [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => tono({ f: 900 + i * 250, tipo: 'square', dur: .03, vol: .06, dopo: i * .07, filtro: 6000 })); tono({ f: 100, f2: 1600, dur: .9, vol: .14, dopo: .55 }); tono({ f: 1568, dur: .5, vol: .12, dopo: 1.4 }); },
    notifica: () => [1760, 2349].forEach((f, i) => tono({ f, dur: .1, vol: .12, dopo: i * .08 })),
  },
  mercurio: {
    tap: () => tono({ f: 1046, tipo: 'triangle', dur: .07, vol: .14 }),
    apri: () => [659, 988].forEach((f, i) => tono({ f, tipo: 'triangle', dur: .3, vol: .1, dopo: i * .06 })),
    chiudi: () => [988, 659].forEach((f, i) => tono({ f, tipo: 'triangle', dur: .25, vol: .09, dopo: i * .06 })),
    conferma: () => eco((d, v) => [784, 1175].forEach((f, i) => tono({ f, tipo: 'triangle', dur: .25, vol: .1 * v, dopo: d + i * .07 })), 2, .16),
    annulla: () => tono({ f: 587, f2: 440, tipo: 'triangle', dur: .2, vol: .13 }),
    errore: () => [311, 294].forEach((f, i) => tono({ f, tipo: 'triangle', dur: .2, vol: .16, dopo: i * .15 })),
    fase: () => [587, 740, 880, 1175, 1480].forEach((f, i) => eco((d, v) => tono({ f, tipo: 'triangle', dur: .5, vol: .09 * v, dopo: i * .1 + d }), 2, .18)),
    avvio: () => { rombo({ da: 147, a: 294, dur: 1.4, vol: .08, tipo: 'triangle', filtroA: 2000 }); [587, 880, 1175, 1760].forEach((f, i) => eco((d, v) => tono({ f, tipo: 'triangle', dur: .6, vol: .09 * v, dopo: .5 + i * .18 + d }), 2, .2)); },
    notifica: () => [880, 1318].forEach((f, i) => tono({ f, tipo: 'triangle', dur: .3, vol: .12, dopo: i * .1 })),
  },
  reattore: {
    tap: () => { tono({ f: 55, tipo: 'sawtooth', dur: .08, vol: .2, filtro: 400 }); tono({ f: 1800, dur: .03, vol: .08 }); },
    apri: () => rombo({ da: 60, a: 140, dur: .35, vol: .2, filtroA: 1200 }),
    chiudi: () => rombo({ da: 140, a: 50, dur: .3, vol: .18, filtroA: 300 }),
    conferma: () => { rombo({ da: 80, a: 220, dur: .25, vol: .2 }); tono({ f: 1760, tipo: 'square', dur: .05, vol: .1, dopo: .18, filtro: 4000 }); },
    annulla: () => rombo({ da: 160, a: 60, dur: .25, vol: .2, filtroA: 300 }),
    errore: () => tono({ f: 45, tipo: 'square', dur: .3, vol: .3, filtro: 200 }),
    fase: () => { rombo({ da: 40, a: 260, dur: 1, vol: .3, filtroA: 3000 }); soffio({ dur: .8, vol: .2, da: 100, a: 4000, q: .8, dopo: .3 }); },
    avvio: () => { rombo({ da: 25, a: 90, dur: 2, vol: .45, filtroA: 700 }); rombo({ da: 50, a: 180, dur: 1.6, vol: .2, dopo: .5 }); soffio({ dur: 1.2, vol: .15, da: 80, a: 2500, q: .7, dopo: .6 }); },
    notifica: () => rombo({ da: 90, a: 200, dur: .3, vol: .2 }),
  },
};
// Effetti speciali (uguali per tutti i set): il ruggito dell'easter egg e l'impatto della manata
const SPECIALI = {
  ruggito: () => { rombo({ da: 70, a: 40, dur: 1.2, vol: .45, filtroDa: 900, filtroA: 200 }); soffio({ dur: 1, vol: .3, da: 1200, a: 200, q: .6, tipo: 'lowpass' }); tono({ f: 110, f2: 55, tipo: 'square', dur: .9, vol: .15, filtro: 500 }); },
  impatto: () => { soffio({ dur: .35, vol: .45, da: 4000, a: 120, q: .5, tipo: 'lowpass' }); tono({ f: 90, f2: 40, dur: .5, vol: .5 }); },
  carica: () => { soffio({ dur: .6, vol: .2, da: 300, a: 2500, q: 2 }); tono({ f: 80, f2: 160, tipo: 'sawtooth', dur: .6, vol: .12, filtro: 700 }); },
  discesa: () => { soffio({ dur: .7, vol: .22, da: 3000, a: 300, q: 1.2 }); tono({ f: 70, f2: 45, tipo: 'square', dur: .25, vol: .3, dopo: .62, filtro: 300 }); },
};
const EVENTO = { tap: 'tocchi', apri: 'aperture', chiudi: 'aperture', conferma: 'conferme', annulla: 'conferme', fase: 'fasi', avvio: 'avvio' };

// Suona un effetto (se i suoni sono accesi e l'evento è attivo). forza = suona anche da spenti (pulsanti "Prova").
export function suona(nome, forza = false) {
  const I = imp(); if (!I.suoni && !forza) return;
  if (!forza && EVENTO[nome] && I.eventi?.[EVENTO[nome]] === false) return;
  const fn = SPECIALI[nome] || (SET[I.set] || SET.plancia)[nome]; if (!fn) return;
  const ora = performance.now(); if (ora - ultimo < 40 && nome === 'tap') return; ultimo = ora;
  const c = audio(); if (!c) return;
  const via = () => { try { fn(); } catch {} };
  if (c.state !== 'running') { c.resume().then(() => { if (c.state === 'running') via(); }).catch(() => {}); return; }
  via();
}
