// Barbatos Atelier — Impostazioni dell'app: tema, colore, carattere, testo, animazioni, suoni e Home.
// Si salvano nel cloud (uguali su telefono e PC) e in una copia sul dispositivo, per applicarle subito all'avvio.

export const TEMI = {
  antracite: { nome: 'Antracite', desc: 'Il grigio scuro di sempre', v: {} },
  notte: { nome: 'Notte', desc: 'Nero pieno, riposa gli occhi', v: { bg: '#050506', bg2: '#0b0b0c', card: '#131314', card2: '#1c1c1e', line: '#27272a', line2: '#3b3b3f' } },
  federazione: { nome: 'Blu notte', desc: 'Blu scuro da plancia', v: { bg: '#0c1017', bg2: '#111722', card: '#161d29', card2: '#1e2735', line: '#283245', line2: '#3b4860' } },
  hangar: { nome: 'Hangar', desc: 'Verde militare scuro', v: { bg: '#0f110e', bg2: '#151813', card: '#1b1f19', card2: '#242920', line: '#30362c', line2: '#444c3e' } },
  marte: { nome: 'Marte', desc: 'Bruno rossiccio, polvere di Marte', v: { bg: '#130f0e', bg2: '#1a1513', card: '#211a18', card2: '#2b2220', line: '#3a2e2a', line2: '#51413b' } },
};
export const ACCENTI = {
  bianco: { nome: 'Bianco', hex: '#f4f4f2' }, giallo: { nome: 'Giallo antenna', hex: '#e6dc2a' }, rosso: { nome: 'Rosso', hex: '#ff6464' },
  blu: { nome: 'Blu', hex: '#7aa7ff' }, verde: { nome: 'Verde GN', hex: '#5fd6a0' }, arancio: { nome: 'Arancio', hex: '#ff9d52' }, viola: { nome: 'Viola', hex: '#b99dff' },
};
export const CARATTERI = {
  tecnico: { nome: 'Tecnico', desc: 'Moderno e leggibile', font: '"Space Grotesk"', tit: '"Space Grotesk"', mono: '"JetBrains Mono"' },
  mecha: { nome: 'Mecha', desc: 'Titoli da robot, testo stretto', font: 'Rajdhani', tit: 'Orbitron', mono: '"JetBrains Mono"' },
  cockpit: { nome: 'Cockpit', desc: 'Squadrato, da strumentazione', font: '"Chakra Petch"', tit: '"Chakra Petch"', mono: '"JetBrains Mono"' },
  pulito: { nome: 'Pulito', desc: 'Semplice, come un\'app moderna', font: 'Inter', tit: 'Inter', mono: '"JetBrains Mono"' },
  sistema: { nome: 'Del telefono', desc: 'Il carattere del tuo dispositivo', font: 'system-ui', tit: 'system-ui', mono: 'ui-monospace' },
};
export const TESTI = { piccolo: { nome: 'Piccolo', z: .92 }, normale: { nome: 'Normale', z: 1 }, grande: { nome: 'Grande', z: 1.1 }, enorme: { nome: 'Molto grande', z: 1.2 } };
export const ANIMAZIONI = { piene: { nome: 'Tutte', desc: 'Effetti da plancia, scansioni e transizioni' }, ridotte: { nome: 'Ridotte', desc: 'Solo le transizioni essenziali' }, nessuna: { nome: 'Nessuna', desc: 'Tutto fermo e immediato' } };
export const DISEGNI = {
  rx78: { nome: 'Gundam a linee', src: '/img/hero-linee.webp' },
  logo: { nome: 'Il tuo logo', src: '/logo-grande.svg' },
  mio: { nome: 'Una tua immagine', src: null },
  nessuno: { nome: 'Nessun disegno', src: null },
};
export const STILI = { linee: { nome: 'Linee bianche' }, accento: { nome: 'Col tuo colore' }, blueprint: { nome: 'Progetto tecnico' }, ologramma: { nome: 'Ologramma' } };

export const DEF = { tema: 'antracite', accento: 'bianco', carattere: 'tecnico', testo: 'normale', animazioni: 'piene', suoni: true, volume: .6,
  home: { disegno: 'rx78', stile: 'linee', evidenza: true, numeri: true, saluto: true, sfondo: null } };

const scegli = (v, lista, def) => Object.hasOwn(lista, v) ? v : def;
export function pulisci(x = {}) {
  const h = x.home || {};
  return {
    tema: scegli(x.tema, TEMI, DEF.tema), accento: scegli(x.accento, ACCENTI, DEF.accento), carattere: scegli(x.carattere, CARATTERI, DEF.carattere),
    testo: scegli(x.testo, TESTI, DEF.testo), animazioni: scegli(x.animazioni, ANIMAZIONI, DEF.animazioni),
    suoni: x.suoni === undefined ? DEF.suoni : !!x.suoni, volume: Math.min(1, Math.max(0, Number.isFinite(+x.volume) ? +x.volume : DEF.volume)),
    home: {
      disegno: scegli(h.disegno, DISEGNI, DEF.home.disegno), stile: scegli(h.stile, STILI, DEF.home.stile),
      evidenza: h.evidenza === undefined ? true : !!h.evidenza, numeri: h.numeri === undefined ? true : !!h.numeri, saluto: h.saluto === undefined ? true : !!h.saluto,
      sfondo: typeof h.sfondo === 'string' && /^https:\/\//.test(h.sfondo) ? h.sfondo.slice(0, 500) : null,
    },
  };
}

const CHIAVE = 'atelier-imp';
export function leggiLocale() { try { return pulisci(JSON.parse(localStorage.getItem(CHIAVE) || '{}')); } catch { return pulisci(); } }

let ATT = leggiLocale();
export const imp = () => ATT;
export const animazioni = () => matchMedia('(prefers-reduced-motion: reduce)').matches && ATT.animazioni === 'piene' ? 'ridotte' : ATT.animazioni;

// Applica le impostazioni alla pagina (colori, carattere, dimensione, animazioni)
export function applica(x) {
  ATT = pulisci(x);
  try { localStorage.setItem(CHIAVE, JSON.stringify(ATT)); } catch {}
  const r = document.documentElement, st = r.style;
  const t = TEMI[ATT.tema].v;
  for (const k of ['bg', 'bg2', 'card', 'card2', 'line', 'line2']) t[k] ? st.setProperty('--' + k, t[k]) : st.removeProperty('--' + k);
  st.setProperty('--accent', ACCENTI[ATT.accento].hex);
  const c = CARATTERI[ATT.carattere];
  st.setProperty('--font', `${c.font}, "Segoe UI", system-ui, sans-serif`);
  st.setProperty('--font-tit', `${c.tit}, ${c.font}, "Segoe UI", system-ui, sans-serif`);
  st.setProperty('--mono', `${c.mono}, "Cascadia Mono", Consolas, ui-monospace, monospace`);
  st.zoom = TESTI[ATT.testo].z === 1 ? '' : TESTI[ATT.testo].z;
  r.dataset.anim = animazioni();
  r.dataset.tema = ATT.tema;
  r.dataset.accento = ATT.accento;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', t.bg || '#121213');
  return ATT;
}
applica(ATT);
