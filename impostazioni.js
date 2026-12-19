// Barbatos Atelier — Impostazioni dell'app: tema, colore, carattere, testo, animazioni, suoni e Home.
// Si salvano nel cloud (uguali su telefono e PC) e in una copia sul dispositivo, per applicarle subito all'avvio.

export const TEMI = {
  antracite: { nome: 'Antracite', desc: 'Il grigio scuro di sempre', v: {} },
  notte: { nome: 'Notte', desc: 'Nero pieno, riposa gli occhi', v: { bg: '#050506', bg2: '#0b0b0c', card: '#131314', card2: '#1c1c1e', line: '#27272a', line2: '#3b3b3f' } },
  federazione: { nome: 'Blu notte', desc: 'Blu scuro da plancia', v: { bg: '#0c1017', bg2: '#111722', card: '#161d29', card2: '#1e2735', line: '#283245', line2: '#3b4860' } },
  hangar: { nome: 'Hangar', desc: 'Verde militare scuro', v: { bg: '#0f110e', bg2: '#151813', card: '#1b1f19', card2: '#242920', line: '#30362c', line2: '#444c3e' } },
  marte: { nome: 'Marte', desc: 'Bruno rossiccio, polvere di Marte', v: { bg: '#130f0e', bg2: '#1a1513', card: '#211a18', card2: '#2b2220', line: '#3a2e2a', line2: '#51413b' } },
  zeon: { nome: 'Zeon', desc: 'Verde scuro e acciaio, da Zaku', v: { bg: '#0e1210', bg2: '#131915', card: '#18201b', card2: '#212b24', line: '#2c3830', line2: '#3f4f44' } },
  celestial: { nome: 'Celestial', desc: 'Blu petrolio con riflessi GN', v: { bg: '#0a1214', bg2: '#0f1a1d', card: '#132226', card2: '#1a2d32', line: '#233c42', line2: '#335459' } },
  cosmic: { nome: 'Cosmic Era', desc: 'Viola notte da spazio profondo', v: { bg: '#100e17', bg2: '#16131f', card: '#1c1828', card2: '#252033', line: '#312a44', line2: '#463c5f' } },
  shuffle: { nome: 'Shuffle', desc: 'Cremisi scuro, da torneo', v: { bg: '#140c0d', bg2: '#1b1113', card: '#231618', card2: '#2d1d20', line: '#3d272b', line2: '#563a3f' } },
  mercurio: { nome: 'Mercurio', desc: 'Blu ardesia, pulito e moderno', v: { bg: '#0f1218', bg2: '#141821', card: '#1a1f2a', card2: '#222936', line: '#2e3647', line2: '#424d63' } },
  unicorn: { nome: 'Psicoframe', desc: 'Nero lucido, come la Destroy Mode', v: { bg: '#080809', bg2: '#0e0e10', card: '#151517', card2: '#1d1d20', line: '#2b2a2e', line2: '#413f45' } },
};
export const ACCENTI = {
  bianco: { nome: 'Bianco', hex: '#f4f4f2' }, giallo: { nome: 'Giallo antenna', hex: '#e6dc2a' }, rosso: { nome: 'Rosso', hex: '#ff6464' },
  blu: { nome: 'Blu', hex: '#7aa7ff' }, char: { nome: 'Rosa cometa', hex: '#ff5c8a' }, zeon: { nome: 'Verde Zaku', hex: '#8fcf6a' }, gn: { nome: 'Particelle GN', hex: '#4dffc3' },
  psico: { nome: 'Psicoframe', hex: '#ff3355' }, psicov: { nome: 'Psico verde', hex: '#39ff88' }, oro: { nome: 'Oro Akatsuki', hex: '#e3b341' }, fuoco: { nome: 'Fuoco God', hex: '#ffb02e' },
  aerial: { nome: 'Blu Aerial', hex: '#5b8cff' }, ciano: { nome: 'Ciano Cosmic', hex: '#4fd8ff' }, tekkadan: { nome: 'Ferro e sangue', hex: '#e0262a', segreto: true }, mio: { nome: 'Scegli tu', hex: '#ff8a3d', mio: true }, verde: { nome: 'Verde GN', hex: '#5fd6a0' }, arancio: { nome: 'Arancio', hex: '#ff9d52' }, viola: { nome: 'Viola', hex: '#b99dff' },
};
// colore "compagno" di ogni colore principale, per le parti rosse del logo (abbinamenti delle serie)
const LOGO2 = { bianco: '#e0262a', giallo: '#e0262a', rosso: '#e3b341', blu: '#e0262a', char: '#ffd84a', zeon: '#ff3355', gn: '#5b8cff', psico: '#e3b341', psicov: '#e3b341',
  oro: '#e0262a', fuoco: '#e0262a', aerial: '#ffd84a', ciano: '#e3b341', tekkadan: '#e3b341', verde: '#e0262a', arancio: '#5b8cff', viola: '#8fcf6a' };
function ruota(hex, gradi) {
  const n = parseInt(String(hex).slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0; const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return `hsl(${Math.round((h * 60 + gradi + 360) % 360)} ${Math.round(Math.max(s, .6) * 100)}% ${Math.round(Math.min(Math.max(l, .5), .62) * 100)}%)`;
}
export const CARATTERI = {
  tecnico: { nome: 'Tecnico', desc: 'Moderno e leggibile', font: '"Space Grotesk"', tit: '"Space Grotesk"', mono: '"JetBrains Mono"' },
  mecha: { nome: 'Mecha', desc: 'Titoli da robot, testo stretto', font: 'Rajdhani', tit: 'Orbitron', mono: '"JetBrains Mono"' },
  cockpit: { nome: 'Cockpit', desc: 'Squadrato, da strumentazione', font: '"Chakra Petch"', tit: '"Chakra Petch"', mono: '"JetBrains Mono"' },
  pulito: { nome: 'Pulito', desc: 'Semplice, come un\'app moderna', font: 'Inter', tit: 'Inter', mono: '"JetBrains Mono"' },
  arcade: { nome: 'Arcade', desc: 'Titoli tondi e futuristici', font: '"Exo 2"', tit: 'Audiowide', mono: '"Share Tech Mono"' },
  scheda: { nome: 'Scheda tecnica', desc: 'Larghi e tecnici, da manuale', font: '"Exo 2"', tit: 'Michroma', mono: '"Share Tech Mono"' },
  poster: { nome: 'Poster', desc: 'Stretti e alti, da locandina', font: '"Saira Condensed"', tit: 'Teko', mono: '"Share Tech Mono"' },
  terminale: { nome: 'Terminale', desc: 'Tutto monospazio, da computer di bordo', font: '"Share Tech Mono"', tit: '"Share Tech Mono"', mono: '"Share Tech Mono"' },
  sistema: { nome: 'Del telefono', desc: 'Il carattere del tuo dispositivo', font: 'system-ui', tit: 'system-ui', mono: 'ui-monospace' },
};
export const TESTI = { piccolo: { nome: 'Piccolo', z: .92 }, normale: { nome: 'Normale', z: 1 }, grande: { nome: 'Grande', z: 1.1 }, enorme: { nome: 'Molto grande', z: 1.2 } };
export const ANIMAZIONI = { piene: { nome: 'Tutte', desc: 'Effetti da plancia, scansioni e transizioni' }, ridotte: { nome: 'Ridotte', desc: 'Solo le transizioni essenziali' }, nessuna: { nome: 'Nessuna', desc: 'Tutto fermo e immediato' } };
export const STILI = { linee: { nome: 'Linee bianche' }, accento: { nome: 'Col tuo colore' }, blueprint: { nome: 'Progetto tecnico' }, ologramma: { nome: 'Ologramma' } };
export const ENTRATE = { dissolvenza: { nome: 'Dissolvenza', desc: 'Appare piano' }, discesa: { nome: 'Discesa', desc: 'Scende dall\'alto e atterra' }, manata: { nome: 'Manata', desc: 'Carica, colpisce e resta fermo' }, scansione: { nome: 'Scansione', desc: 'Si disegna dall\'alto in basso' },
  zoom: { nome: 'Avvicinamento', desc: 'Arriva da lontano verso di te' }, lato: { nome: 'Scatto laterale', desc: 'Entra di lato con una scia' },
  accensione: { nome: 'Accensione', desc: 'Come uno schermo che si accende' }, sfocato: { nome: 'Messa a fuoco', desc: 'Da sfocato a nitido' },
  glitchin: { nome: 'Segnale', desc: 'Arriva a scatti, come un segnale disturbato' }, nessuna: { nome: 'Nessuna', desc: 'Subito fermo' } };
export const EFFETTI = { nessuno: { nome: 'Nessuno' }, respiro: { nome: 'Respiro', desc: 'Si muove piano su e giù' }, bagliore: { nome: 'Bagliore', desc: 'Si illumina a ondate' }, glitch: { nome: 'Disturbo', desc: 'Ogni tanto il segnale trema' },
  fluttua: { nome: 'Fluttua', desc: 'Galleggia in assenza di gravità' }, pulsa: { nome: 'Pulsazione', desc: 'Si avvicina e allontana piano' },
  cromatico: { nome: 'Cromatico', desc: 'Bordi rossi e blu come un vecchio monitor' }, scansiona: { nome: 'Scanner', desc: 'Una linea di luce lo percorre' },
  ondeggia: { nome: 'Ondeggia', desc: 'Oscilla appena a destra e sinistra' } };
export const ROTAZIONI = { fisso: { nome: 'Sempre quello scelto' }, preset: { nome: 'Uno dei miei preset a caso', desc: 'A ogni apertura' }, apertura: { nome: 'Un disegno diverso a ogni apertura' }, giorno: { nome: 'Un disegno diverso ogni giorno' } };
export const AVVII = { tocca: { nome: 'Tocca per accendere', desc: 'Schermata di avvio con il suono del reattore' }, auto: { nome: 'Automatico', desc: 'Parte da solo (senza suono: il telefono lo blocca)' }, no: { nome: 'Niente', desc: 'Apre subito la Home' } };
export const SET_SUONI = {
  plancia: { nome: 'Plancia', desc: 'Bip puliti da cabina di pilotaggio' },
  mobile: { nome: 'Mobile Suit', desc: 'Servomotori, colpi metallici, pesante' },
  newtype: { nome: 'Newtype', desc: 'Brillanti, con un\'eco luminosa' },
  retro: { nome: 'Retro 8-bit', desc: 'Come un videogioco anni \'80' },
  minimal: { nome: 'Minimal', desc: 'Tocchi morbidi e discreti' },
  vintage: { nome: 'Vintage \'79', desc: 'Bip analogici con il tremolio del nastro, come i robot anni \'70-\'80' },
  fm: { nome: 'Anni \'80 FM', desc: 'Campanelli e synth FM da serie anni \'80' },
  ferro: { nome: 'Ferro e sangue', desc: 'Ispirato a Iron-Blooded Orphans: metallo, colpi pesanti, officina' },
  gn: { nome: 'Particelle GN', desc: 'Ispirato a Gundam 00: cristallino, luminoso' },
  fighter: { nome: 'Fighter', desc: 'Ispirato a G Gundam: colpi da arti marziali e gong' },
  cosmic: { nome: 'Cosmic Era', desc: 'Ispirato a Gundam SEED: scie digitali e scansioni' },
  mercurio: { nome: 'Mercurio', desc: 'Ispirato a The Witch from Mercury: morbido e moderno' },
  reattore: { nome: 'Reattore', desc: 'Segreto: ronzio di un reattore che si accende', segreto: true },
};
export const EVENTI_SUONO = { tocchi: 'Tocchi su pulsanti e link', aperture: 'Apertura di menu e schede', conferme: 'Step fatti e conferme', fasi: 'Fase completata', avvio: 'Avvio dell\'app' };
// Disegni sempre presenti nella galleria della Home
export const DISEGNI_BASE = [
  { id: 'rx78', nome: 'Gundam a linee', url: '/img/hero-linee.webp', base: true },
  { id: 'logo', nome: 'Il tuo logo', url: '/logo-grande.svg', base: true, scala: .75, y: 4, aureola: { on: true, forma: 'raggi', fuoco: false, colore: '#e6dc2a', dim: 95, y: 30 } },
  { id: 'manata', nome: 'La manata (mecha animato)', url: '/img/mecha-manata.svg', base: true, svg: true, entrata: 'nessuna', luce: .8, scala: .9, y: 4 },
];
export const FORME_AUREOLA = { anello: { nome: 'Anello', desc: 'Cerchio di luce a fasce, come il God Gundam' }, raggi: { nome: 'Raggi', desc: 'Una ruota di punte' }, entrambi: { nome: 'Anello e raggi' } };
// Fondali originali per la Home (disegnati con il CSS, nessuna immagine presa dal web)
export const FONDALI = {
  nessuno: { nome: 'Nessuno', desc: 'Solo il colore del tema' },
  stelle: { nome: 'Spazio profondo', desc: 'Stelle che brillano piano' },
  hangar: { nome: 'Hangar', desc: 'Pavimento a griglia in prospettiva' },
  esagoni: { nome: 'Corazza', desc: 'Trama a esagoni' },
  particelle: { nome: 'Particelle', desc: 'Luci che salgono lente' },
  radar: { nome: 'Radar', desc: 'Cerchi e scansione che gira' },
  colonia: { nome: 'Colonia spaziale', desc: 'Linee curve di un cilindro orbitale' },
  marte: { nome: 'Tramonto su Marte', desc: 'Cielo rosso e polvere' },
  progetto: { nome: 'Tavola tecnica', desc: 'Righe e quote da progetto' },
  nebulosa: { nome: 'Nebulosa', desc: 'Nuvole di colore nello spazio' },
  velocita: { nome: 'Velocità', desc: 'Linee di velocità verso il centro' },
  pioggia: { nome: 'Pioggia di dati', desc: 'Colonne di luce che scendono' },
  orizzonte: { nome: 'Orizzonte', desc: 'Pianeta all\'orizzonte e alba' },
  circuiti: { nome: 'Circuiti', desc: 'Piste di un circuito che si accendono' },
};
// Set pronti: un tocco cambia tema, colori, carattere, fondale e suoni ispirati a una serie
export const PRESET = {
  tekkadan: { nome: 'Tekkadan', serie: 'Iron-Blooded Orphans', imp: { tema: 'marte', accento: 'rosso', carattere: 'mecha', set: 'ferro' }, home: { fondale: 'marte', stile: 'linee' } },
  federazione: { nome: 'Federazione', serie: 'Universal Century', imp: { tema: 'federazione', accento: 'blu', carattere: 'scheda', set: 'vintage' }, home: { fondale: 'radar', stile: 'blueprint' } },
  zeon: { nome: 'Zeon', serie: 'Universal Century', imp: { tema: 'zeon', accento: 'char', carattere: 'cockpit', set: 'mobile' }, home: { fondale: 'esagoni', stile: 'accento' } },
  celestial: { nome: 'Celestial Being', serie: 'Gundam 00', imp: { tema: 'celestial', accento: 'gn', carattere: 'tecnico', set: 'gn' }, home: { fondale: 'particelle', stile: 'ologramma' } },
  shuffle: { nome: 'Shuffle Alliance', serie: 'G Gundam', imp: { tema: 'shuffle', accento: 'fuoco', carattere: 'poster', set: 'fighter' }, home: { fondale: 'velocita', stile: 'accento' } },
  cosmic: { nome: 'Cosmic Era', serie: 'Gundam SEED', imp: { tema: 'cosmic', accento: 'ciano', carattere: 'arcade', set: 'cosmic' }, home: { fondale: 'nebulosa', stile: 'linee' } },
  mercurio: { nome: 'Mercurio', serie: 'The Witch from Mercury', imp: { tema: 'mercurio', accento: 'aerial', carattere: 'pulito', set: 'mercurio' }, home: { fondale: 'progetto', stile: 'linee' } },
  unicorn: { nome: 'Destroy Mode', serie: 'Gundam Unicorn', imp: { tema: 'unicorn', accento: 'psico', carattere: 'scheda', set: 'newtype' }, home: { fondale: 'circuiti', stile: 'accento' } },
  newtype: { nome: 'Newtype', serie: 'Char\'s Counterattack', imp: { tema: 'notte', accento: 'psicov', carattere: 'tecnico', set: 'newtype' }, home: { fondale: 'stelle', stile: 'ologramma' } },
};
const DEF_DIS = { entrata: 'dissolvenza', effetto: 'nessuno', aureola: { on: false, forma: 'anello', colore: '#e6dc2a', fuoco: true, arcobaleno: false, dim: 100, x: 50, y: 32, raggi: 16 }, y: 0, scala: 1, specchia: false, luce: .5 };
const num = (v, min, max, d) => { v = +v; return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d; };
const hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v || '') ? v : d;
export function pulisciDisegno(x = {}, base = {}) {
  const a = { ...DEF_DIS.aureola, ...(base.aureola || {}), ...(x.aureola || {}) };
  return {
    id: String(x.id || base.id || '').replace(/[^a-z0-9-]/gi, '').slice(0, 40), nome: String(x.nome ?? base.nome ?? 'Disegno').slice(0, 40),
    url: base.base ? base.url : (typeof x.url === 'string' && /^https:\/\//.test(x.url) ? x.url.slice(0, 500) : ''), base: !!base.base, svg: !!base.svg,
    ...(['modello', 'serie', 'stile', 'fonte'].reduce((o, k) => (typeof x[k] === 'string' && x[k].trim() ? { ...o, [k]: x[k].trim().slice(0, 40) } : o), {})),
    colori: !!x.colori, chiave: typeof x.chiave === 'string' ? x.chiave.replace(/[^\w-]/g, '').slice(0, 90) : undefined,
    entrata: scegli(x.entrata ?? base.entrata, ENTRATE, DEF_DIS.entrata), effetto: scegli(x.effetto ?? base.effetto, EFFETTI, DEF_DIS.effetto),
    aureola: { on: !!a.on, gira: a.gira !== false, forma: ['anello', 'raggi', 'entrambi'].includes(a.forma) ? a.forma : 'anello', colore: hex(a.colore, '#e6dc2a'), fuoco: !!a.fuoco && !a.arcobaleno, arcobaleno: !!a.arcobaleno, dim: num(a.dim, 40, 180, 100), x: num(a.x, 10, 90, 50), y: num(a.y, 0, 120, 32), raggi: Math.round(num(a.raggi, 6, 32, 16)) },
    y: num(x.y ?? base.y, -40, 40, 0), scala: num(x.scala ?? base.scala, .4, 1.6, 1), specchia: !!(x.specchia ?? base.specchia), luce: num(x.luce ?? base.luce, .1, 1, .5),
  };
}

export const DEF = { tema: 'antracite', accento: 'bianco', accentoMio: '#ff8a3d', carattere: 'tecnico', testo: 'normale', animazioni: 'piene', suoni: true, volume: .8, set: 'plancia',
  eventi: { tocchi: true, aperture: true, conferme: true, fasi: true, avvio: true }, avvio: 'tocca', account: null, segreti: [],
  home: { disegno: 'rx78', rotazione: 'fisso', stile: 'linee', colore: '', fondale: 'nessuno', intensita: .8, evidenza: true, numeri: true, saluto: true, galleria: [] } };

const scegli = (v, lista, def) => Object.hasOwn(lista, v) ? v : def;
export function pulisci(x = {}) {
  const h = x.home || {}, ev = x.eventi || {};
  // galleria: prima i disegni di base (con le tue modifiche), poi le tue immagini
  const tue = Array.isArray(h.galleria) ? h.galleria : [];
  if (h.sfondo && !tue.some(g => g.url === h.sfondo)) tue.push({ id: 'mio1', nome: 'La tua immagine', url: h.sfondo });   // dalla v0.8
  const galleria = [...DISEGNI_BASE.map(b => pulisciDisegno(tue.find(g => g.id === b.id) || {}, b)),
    ...tue.filter(g => !DISEGNI_BASE.some(b => b.id === g.id)).map(g => pulisciDisegno(g)).filter(g => g.id && g.url).slice(-250)]   // piena: restano i più recenti (i nuovi non si perdono);
  let disegno = h.disegno === 'mio' ? (galleria.find(g => g.url === h.sfondo)?.id || 'rx78') : h.disegno;
  if (!(disegno === 'nessuno' || galleria.some(g => g.id === disegno))) disegno = DEF.home.disegno;
  return {
    tema: scegli(x.tema, TEMI, DEF.tema), accento: scegli(x.accento, ACCENTI, DEF.accento), accentoMio: hex(x.accentoMio, DEF.accentoMio), carattere: scegli(x.carattere, CARATTERI, DEF.carattere),
    testo: scegli(x.testo, TESTI, DEF.testo), animazioni: scegli(x.animazioni, ANIMAZIONI, DEF.animazioni),
    suoni: x.suoni === undefined ? DEF.suoni : !!x.suoni, volume: num(x.volume, 0, 1.5, DEF.volume), set: scegli(x.set, SET_SUONI, DEF.set),
    eventi: Object.fromEntries(Object.keys(EVENTI_SUONO).map(k => [k, ev[k] === undefined ? true : !!ev[k]])),
    avvio: scegli(x.avvio, AVVII, DEF.avvio),
    account: typeof x.account === 'string' && /^https:\/\//.test(x.account) ? x.account.slice(0, 500) : null,
    segreti: Array.isArray(x.segreti) ? x.segreti.filter(s => /^[a-z]{2,20}$/.test(s)).slice(0, 20) : [],
    home: {
      disegno, rotazione: scegli(h.rotazione, ROTAZIONI, 'fisso'), stile: scegli(h.stile, STILI, DEF.home.stile),
      colore: hex(h.colore, ''), fondale: scegli(h.fondale, FONDALI, 'nessuno'), intensita: num(h.intensita, .1, 1, .8),
      evidenza: h.evidenza === undefined ? true : !!h.evidenza, numeri: h.numeri === undefined ? true : !!h.numeri, saluto: h.saluto === undefined ? true : !!h.saluto,
      galleria,
      pinterest: typeof h.pinterest === 'string' ? h.pinterest.trim().slice(0, 300) : '',
      pinVisti: Array.isArray(h.pinVisti) ? h.pinVisti.map(String).filter(v => /^[\w-]{1,80}$/.test(v)).slice(-600) : [],
      pacchettoV: num(h.pacchettoV, 0, 9999, 0),
      preset: (Array.isArray(h.preset) ? h.preset : []).map(pulisciPreset).filter(p => p.id && p.disegno).slice(0, 40),
      presetGiro: (Array.isArray(h.presetGiro) ? h.presetGiro : []).map(String).filter((id, i, l) => l.indexOf(id) === i && (h.preset || []).some(p => p && p.id === id)).slice(0, 10),
      pacchetti: Array.isArray(h.pacchetti) ? h.pacchetti.map(String).filter(v => /^[\w-]{1,60}$/.test(v)).slice(-100) : [],
    },
  };
}

// Preset della Home: disegno + sue regolazioni + sfondo, stile e colore. Fino a 40, e fino a 10 nella rotazione casuale
export function pulisciPreset(p = {}) {
  const d = pulisciDisegno({ ...(p.dis || {}), id: 'p', url: 'https://x' });
  return { id: String(p.id || '').replace(/[^a-z0-9-]/gi, '').slice(0, 30), nome: String(p.nome || 'Preset').trim().slice(0, 30) || 'Preset', disegno: String(p.disegno || '').replace(/[^a-z0-9-]/gi, '').slice(0, 40),
    dis: { entrata: d.entrata, effetto: d.effetto, aureola: d.aureola, y: d.y, scala: d.scala, specchia: d.specchia, luce: d.luce },
    stile: scegli(p.stile, STILI, 'linee'), colore: hex(p.colore, ''), fondale: scegli(p.fondale, FONDALI, 'nessuno'), intensita: num(p.intensita, .1, 1, .8) };
}
const CHIAVE = 'atelier-imp';
export function leggiLocale() { try { return pulisci(JSON.parse(localStorage.getItem(CHIAVE) || '{}')); } catch { return pulisci(); } }

let ATT = leggiLocale();
export const imp = () => ATT;
export const coloreAccento = () => ATT.accento === 'mio' ? ATT.accentoMio : ACCENTI[ATT.accento].hex;
export const animazioni = () => matchMedia('(prefers-reduced-motion: reduce)').matches && ATT.animazioni === 'piene' ? 'ridotte' : ATT.animazioni;

// Applica le impostazioni alla pagina (colori, carattere, dimensione, animazioni)
export function applica(x) {
  ATT = pulisci(x);
  try { localStorage.setItem(CHIAVE, JSON.stringify(ATT)); } catch {}
  const r = document.documentElement, st = r.style;
  const t = TEMI[ATT.tema].v;
  for (const k of ['bg', 'bg2', 'card', 'card2', 'line', 'line2']) t[k] ? st.setProperty('--' + k, t[k]) : st.removeProperty('--' + k);
  const acc = coloreAccento();
  st.setProperty('--accent', acc);
  // logo e stemma dell'account prendono i colori del set: le parti gialle = colore principale, le rosse = il suo compagno
  const coppia = LOGO2[ATT.accento] || ruota(acc, 180);
  st.setProperty('--logo-a', acc); st.setProperty('--logo-c', coppia);
  st.setProperty('--emblema', ['giallo', 'oro', 'fuoco', 'bianco'].includes(ATT.accento) ? '#e0262a' : acc);
  st.setProperty('--hc', ATT.home.colore || acc);   // colore dei disegni a un colore e dei fondali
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
