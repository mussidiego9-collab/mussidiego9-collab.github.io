// Barbatos Atelier — icone. Sezioni: tratto 1.6 in currentColor (viewBox 24).
// Materiali: stesso stile; solo pennarelli e boccette hanno il colore vero nel riempimento.
const S = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter"';
const svg = (inner, size) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" ${S} aria-hidden="true">${inner}</svg>`;
const SEZ = {
 "account": "<circle cx=\"12\" cy=\"8.5\" r=\"4\"/><path d=\"M4.5 20.5 C5.5 16.5 8.5 14.5 12 14.5 C15.5 14.5 18.5 16.5 19.5 20.5\"/>",
 "acquisti": "<path d=\"M6 3 H18 V21 L16 19.5 L14 21 L12 19.5 L10 21 L8 19.5 L6 21 Z\"/><path d=\"M9 8 H15\"/><path d=\"M9 12 H15\"/><path d=\"M9 16 H12.5\"/>",
 "aiuto": "<path d=\"M4 5 H20 V16 H11 L7 20 V16 H4 Z\"/><path d=\"M10 8.8 C10 7.6 11 7 12 7 C13.1 7 14 7.7 14 8.8 C14 10.2 12 10.4 12 12\"/><path d=\"M12 13.8 V14.2\"/>",
 "guida": "<path d=\"M12 7 C10 5.5 7 5 4 5.5 V19 C7 18.5 10 19 12 20.5 C14 19 17 18.5 20 19 V5.5 C17 5 14 5.5 12 7 Z\"/><path d=\"M12 7 V20.5\"/>",
 "hangar": "<path d=\"M2.5 20.5 H21.5\"/><path d=\"M4 20.5 V9 L12 4 L20 9 V20.5\"/><path d=\"M8 20.5 V12 H16 V20.5\"/><path d=\"M10 12 L12 15 L14 12\"/>",
 "home": "<path d=\"M4 11 L12 4 L20 11\"/><path d=\"M6 9.5 V20 H10.5 V14.5 H13.5 V20 H18 V9.5\"/>",
 "impostazioni": "<path d=\"M12 2.8 L20 7.4 V16.6 L12 21.2 L4 16.6 V7.4 Z\"/><circle cx=\"12\" cy=\"12\" r=\"3.2\"/>",
 "lista-desideri": "<path d=\"M12 3.5 L14.6 9 L20.5 9.6 L16 13.6 L17.3 19.5 L12 16.5 L6.7 19.5 L8 13.6 L3.5 9.6 L9.4 9 Z\"/>",
 "lista-spesa": "<path d=\"M8 4.5 H6 V21 H18 V4.5 H16\"/><path d=\"M9 3 H15 V6 H9 Z\"/><path d=\"M9 11 L10.5 12.5 L13 10\"/><path d=\"M14.5 11.5 H16\"/><path d=\"M9 16 L10.5 17.5 L13 15\"/><path d=\"M14.5 16.5 H16\"/>",
 "consigliati": "<path d=\"M5 8 H19 L18 21 H6 Z\"/><path d=\"M9 8 V6.5 C9 4.8 10.3 3.5 12 3.5 C13.7 3.5 15 4.8 15 6.5 V8\"/><path d=\"M12 11 L13.1 13.3 L15.5 13.6 L13.7 15.2 L14.2 17.6 L12 16.4 L9.8 17.6 L10.3 15.2 L8.5 13.6 L10.9 13.3 Z\"/>",
 "suono": "<path d=\"M4 9.5 H8 L13 5 V19 L8 14.5 H4 Z\"/><path d=\"M16 9 C17.2 10.4 17.2 13.6 16 15\"/><path d=\"M18.5 6.5 C21 9.2 21 14.8 18.5 17.5\"/>",
 "grafico": "<path d=\"M3.5 20.5 H20.5\"/><path d=\"M6 20.5 V12 H9 V20.5\"/><path d=\"M10.5 20.5 V7 H13.5 V20.5\"/><path d=\"M15 20.5 V14 H18 V20.5\"/>",
 "magazzino": "<path d=\"M3.5 7.5 L12 3 L20.5 7.5 V16.5 L12 21 L3.5 16.5 Z\"/><path d=\"M3.5 7.5 L12 12 L20.5 7.5\"/><path d=\"M12 12 V21\"/><path d=\"M7.75 5.25 L16.25 9.75\"/>"
};
export const icoSez = (n, size = 22) => svg(SEZ[n] || SEZ.magazzino, size);

const I = {
  nastro: () => `<circle cx="11" cy="11" r="7.5"/><circle cx="11" cy="11" r="3.5"/><path d="M18.5 11 V20.5 H11" />`,
  // pennarello da ritocco: cappuccio del colore vero
  marker: c => `<g transform="rotate(40 12 12)"><rect x="8.5" y="1.5" width="7" height="7" fill="${c}"/><rect x="8.5" y="8.5" width="7" height="9"/><rect x="8.5" y="11.5" width="7" height="3" fill="${c}" stroke="none"/><path d="M10 17.5 L12 22.5 L14 17.5 Z" fill="${c}"/></g>`,
  // pennarello a colata (panel lining): punta lunga e sottile
  colata: c => `<g transform="rotate(40 12 12)"><rect x="8.5" y="1.5" width="7" height="6" fill="${c}"/><rect x="8.5" y="7.5" width="7" height="9"/><rect x="8.5" y="10.5" width="7" height="3" fill="${c}" stroke="none"/><path d="M11 16.5 V20 H13 V16.5 Z" fill="${c}"/><path d="M12 20 V23"/></g>`,
  // gomma per panel lining
  gomma: () => `<g transform="rotate(40 12 12)"><rect x="9" y="1.5" width="6" height="5" fill="#F2F2F0"/><rect x="9" y="6.5" width="6" height="10"/><path d="M10 16.5 H14 V21 H10 Z" fill="#F2F2F0" fill-opacity=".35"/></g>`,
  // lucido trasparente: cappuccio vuoto con riflesso
  clear: () => `<g transform="rotate(40 12 12)"><rect x="9" y="1.8" width="6" height="6.2" fill="#F2F2F0" fill-opacity=".14"/><rect x="9" y="8" width="6" height="9.5"/><path d="M10.2 17.5 L12 22 L13.8 17.5"/></g><path d="M19 2.5 V6.5 M17 4.5 H21" stroke-width="1.3"/>`,
  // boccetta panel liner Tamiya: liquido del colore vero
  boccetta: c => `<rect x="7.8" y="11.5" width="8.4" height="8.2" fill="${c}" stroke="none"/><path d="M7 8.5 H17 V20.5 H7 Z"/><path d="M9.5 3 H14.5 V8.5 H9.5 Z"/><path d="M12 8.5 V11.5"/>`,
  // spray top coat: lucido = scintilla, opaco = fascia piena
  sprayLucido: () => `<path d="M7 9 C7 7 9 6.5 12 6.5 C15 6.5 17 7 17 9 V21 H7 Z"/><path d="M10.5 3 H13.5 V6.5 H10.5 Z"/><path d="M7 12 H17 M7 17 H17"/><path d="M19.5 1.5 V5.5 M17.5 3.5 H21.5" stroke-width="1.3"/><path d="M9 14.5 H10.5" stroke-width="1.3"/>`,
  sprayOpaco: () => `<path d="M7 9 C7 7 9 6.5 12 6.5 C15 6.5 17 7 17 9 V21 H7 Z"/><path d="M10.5 3 H13.5 V6.5 H10.5 Z"/><rect x="7" y="12" width="10" height="5" fill="currentColor" fill-opacity=".35"/>`,
  // colla con pennellino nel tappo
  colla: () => `<path d="M6.5 10.5 H17.5 V21 H6.5 Z"/><path d="M9 5 H15 V10.5 H9 Z"/><path d="M12 13 C10.6 15 10.6 16.4 12 17.2 C13.4 16.4 13.4 15 12 13 Z" fill="currentColor"/>`,
  // colla con ago (Revell Contacta)
  collaAgo: () => `<path d="M8 11 H16 V21 H8 Z"/><path d="M10.5 11 V8 H13.5 V11"/><path d="M12 8 V2.5"/><path d="M10 15 H14"/>`,
  // liquidi per decal: Setter (goccia), Softer (onde), Mark Fit (goccia +)
  decalSetter: () => `<path d="M7 8.5 H17 V20.5 H7 Z"/><path d="M9.5 3.5 H14.5 V8.5 H9.5 Z"/><path d="M12 11.5 C10.4 13.7 10.4 15.6 12 16.5 C13.6 15.6 13.6 13.7 12 11.5 Z" fill="currentColor"/>`,
  decalSofter: () => `<path d="M7 8.5 H17 V20.5 H7 Z"/><path d="M9.5 3.5 H14.5 V8.5 H9.5 Z"/><path d="M9 13 C10 12 11 14 12 13 C13 12 14 14 15 13 M9 16.5 C10 15.5 11 17.5 12 16.5 C13 15.5 14 17.5 15 16.5"/>`,
  decalFit: () => `<path d="M6 9.5 H15 V20.5 H6 Z"/><path d="M8.2 4.5 H12.8 V9.5 H8.2 Z"/><path d="M10.5 12 C9.2 13.8 9.2 15.4 10.5 16.2 C11.8 15.4 11.8 13.8 10.5 12 Z" fill="currentColor"/><path d="M19 7 V12 M16.5 9.5 H21.5"/>`,
  // cotton fioc
  cotton: () => `<path d="M6 18 L18 6"/><path d="M4 20 L6.8 17.2" stroke-width="3.6" stroke-linecap="round"/><path d="M17.2 6.8 L20 4" stroke-width="3.6" stroke-linecap="round"/><path d="M8 21 L20 9" stroke-opacity=".5"/>`,
  // pinzette dritte e curve
  pinzette: () => `<path d="M11 2.5 H13"/><path d="M11 2.5 L7.5 19 L9 21.5"/><path d="M13 2.5 L16.5 19 L15 21.5"/><path d="M9 10 L15 10" stroke-opacity=".4"/>`,
  pinzetteCurve: () => `<path d="M11 2.5 H13"/><path d="M11 2.5 L8.5 15 C8 18 9 20 12 21.5"/><path d="M13 2.5 L15.5 15 C16 18 15 20 13.5 21"/>`,
  // mani libere (pinze a coccodrillo su bastoncino)
  maniLibere: () => `<path d="M8 21.5 V11 M16 21.5 V11"/><path d="M5.5 11 L8 4 L10.5 11 Z"/><path d="M13.5 11 L16 4 L18.5 11 Z"/><path d="M4 21.5 H20"/>`,
  // seghetto a rasoio
  seghetto: () => `<path d="M3 15 L15 3 L19 7 L7 19 Z"/><path d="M5 17 L4 16 M7 15 L6 14 M9 13 L8 12 M11 11 L10 10 M13 9 L12 8"/><path d="M17 9 L21 13 L19 15 L15 11"/>`,
  // pennelli
  pennello: () => `<path d="M14 10 L21 3"/><path d="M11 9.5 L14.5 13 L12.5 15 L9 11.5 Z"/><path d="M9.5 12 C6 12.5 4 15 3 21 C9 20 11.5 18 12 14.5" fill="currentColor" fill-opacity=".25"/>`,
  // spugne abrasive
  spugna: () => `<path d="M3.5 8 H17 L20.5 11 V18 H7 L3.5 15 Z"/><path d="M3.5 8 L7 11 H20.5 M7 11 V18"/><path d="M10 13.5 h.01 M13 15 h.01 M16 13.5 h.01 M11.5 16 h.01 M14.5 12.5 h.01" stroke-width="2"/>`,
  // diluente (bottiglia grande)
  diluente: () => `<path d="M6.5 9 C6.5 7.5 8 7 9.5 7 V4 H14.5 V7 C16 7 17.5 7.5 17.5 9 V21 H6.5 Z"/><path d="M9 3 H15"/><path d="M6.5 15 H17.5" stroke-opacity=".5"/><path d="M10 11.5 H14 M12 11.5 V18"/>`,
  // penna per incidere le linee (scriber)
  scriber: () => `<g transform="rotate(40 12 12)"><rect x="9.5" y="1.5" width="5" height="12"/><path d="M9.5 5 H14.5 M9.5 7 H14.5" stroke-opacity=".5"/><path d="M10.5 13.5 L11 18 H13 L13.5 13.5 M12 18 L12 22.5"/></g>`,
  // valigetta attrezzi (kit HOTUT)
  valigetta: () => `<path d="M3 8.5 H21 V20 H3 Z"/><path d="M9 8.5 V5 H15 V8.5"/><path d="M3 13 H21"/><path d="M10.5 11.5 H13.5 V14.5 H10.5 Z" fill="currentColor"/>`,
  // tronchesina
  tronchesina: () => `<path d="M10 2.5 L12 9 L14 2.5"/><circle cx="12" cy="10.5" r="1.6"/><path d="M11 12 L6.5 21.5 M13 12 L17.5 21.5"/><path d="M8 17 C10 16 14 16 16 17" stroke-opacity=".5"/>`,
  // set di pennarelli: scatola con i tappi dei colori veri
  set: cs => `<path d="M3 10 H21 V20.5 H3 Z"/>${cs.slice(0, 4).map((c, i) => `<rect x="${4.6 + i * 4}" y="4" width="2.8" height="6" fill="${c}"/>`).join('')}<path d="M3 14 H21" stroke-opacity=".5"/>`,
};

const COL = {
  rosso: '#D23B33', giallo: '#F0C419', nero: '#161616', rosa: '#FF4FA3', verdeMet: '#3E9A62', bianco: '#F2F2F0',
  grigio: '#8C8F94', marrone: '#6E4B33', blu: '#2F5FA8', arancio: '#D9782D', oliva: '#6E7240',
  tNero: '#141414', tGrigio: '#8C8F94', tMarroneScuro: '#4B3324', tArancioMarrone: '#A0592A',
};

// Colore dal nome (italiano o inglese)
const COLORI_NOME = [
  [/arancio[\s-]*marrone|orange[\s-]*brown/, COL.tArancioMarrone], [/marrone scuro|dark brown/, COL.tMarroneScuro],
  [/rosa|pink/, COL.rosa], [/verde|green/, COL.verdeMet], [/oliva|olive/, COL.oliva], [/marrone|brown/, COL.marrone],
  [/arancio|orange/, COL.arancio], [/blu|blue/, COL.blu], [/rosso|red\b/, COL.rosso], [/giallo|yellow/, COL.giallo],
  [/grigio|grey|gray/, COL.grigio], [/bianco|white/, COL.bianco], [/nero|black/, COL.nero], [/oro|gold/, "#C9A54A"], [/argento|silver/, "#B8BCC2"],
];
const coloreDi = t => (COLORI_NOME.find(([re]) => re.test(t)) || [0, "#8C8F94"])[1];
// Quale icona per un prodotto del magazzino: tipo, colore e codice corto
export function iconaProdotto(p) {
  const t = `${p.nome || ""} ${p.codice || ""} ${p.note || ""}`.toLowerCase();
  // categoria sbagliata o generica (es. "Consumabili" su una riga scritta a mano): se il nome dice che è un pennarello, lo tratto come tale
  let c = p.categoria || "";
  if (c !== "Panel liner" && c !== "Marker" && /gundam marker|\bmarker\b|\bgms?-?\d{2,3}\b|panel ?line (accent|colou?r|black|gr[ae]y|brown|nero|grigio|marrone)/.test(t) && !/pen\b.*scriber|scriber/.test(t)) c = /accent|colou?r|tamiya/.test(t) ? "Panel liner" : "Marker";
  let k = "valigetta", col = null, codice = "";
  const corto = () => String(p.codice || "").replace(/^(gunz|tami|tam|reve|mato)(?=[a-z]*\d)/i, "").replace(/^GMS-(\d+)-.*/i, "GMS$1").replace(/^GM-(\d+)/i, "GM$1").slice(0, 7);
  if (c === "Panel liner" || c === "Marker") {
    codice = corto();
    if (/gomma|eraser|gm-?300\b/.test(t)) k = "gomma";
    else if (/clear|gm-?501/.test(t)) k = "clear";
    else if (/tamiya|accent|boccett|enamel/.test(t)) { k = "boccetta"; col = coloreDi(t); }
    else if (c === "Panel liner" || /colata|pour|gm-?3\d\d/.test(t)) { k = "colata"; col = coloreDi(t); }
    else { k = "marker"; col = coloreDi(t); }
  }
  else if (c === "Top coat") k = /gloss|lucid/.test(t) ? "sprayLucido" : "sprayOpaco";
  else if (c === "Colla") k = /contacta|ago|needle|revell/.test(t) ? "collaAgo" : "colla";
  else if (c === "Decal") k = /soft/.test(t) ? "decalSofter" : /fit/.test(t) ? "decalFit" : "decalSetter";
  else if (c === "Diluente") k = "diluente";
  else if (c === "Pennelli") k = "pennello";
  else if (c === "Levigatura") k = "spugna";
  else if (/hotut|craft set|kit attrezzi|\d+ pezzi/.test(t)) k = "valigetta";
  else if (/cotton|swab|fioc/.test(t)) k = "cotton";
  else if (/pinzett|tweezer/.test(t)) k = /curv/.test(t) ? "pinzetteCurve" : "pinzette";
  else if (/free hands|gt-?34|mani libere|clip/.test(t)) k = "maniLibere";
  else if (/sega|saw|rasoio/.test(t)) k = "seghetto";
  else if (/panel line pen|scriber|incis|bmc/.test(t)) k = "scriber";
  else if (/nipper|tronches|god ?hand|cutter/.test(t)) k = "tronchesina";
  else if (/pennell|brush/.test(t)) k = "pennello";
  else if (/spugn|sponge|carta abras|lima|file/.test(t)) k = "spugna";
  return { k, col, codice };
}
export function icoProdotto(p, size = 24) {
  const { k, col, codice } = iconaProdotto(p);
  const s = svg(I[k](col), size);
  return codice ? `<span class="icod">${s}<small>${codice.replace(/[<>&"]/g, "")}</small></span>` : s;
}
export const icoOggettoCol = (chiave, col, size = 24) => I[chiave] ? svg(I[chiave](col || "#F2F2F0"), size) : icoSez("consigliati", size);
export function icoOggetto(chiave, size = 24) { return I[chiave] ? svg(I[chiave](null), size) : icoSez("magazzino", size); }
