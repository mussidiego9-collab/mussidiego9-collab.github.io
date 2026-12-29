// Barbatos Atelier — lettore fatture.
// Riceve il testo già estratto (dal PDF o dall'OCR) e restituisce un ordine nel formato standard:
// {file, negozio, numero, data, valuta, cambio_eur, righe[], spedizione, dazi_tasse, sconti,
//  totale, totale_eur, confidenza, note, avvisi[], stato, arrivo_previsto}
// Nessuna dipendenza: funziona uguale nel browser e in Node (per i test).

// ---------- numeri e date ----------

// "1.234,56" "10.79" "€145.90" "22513" "€ 6,93" → numero. Con centesimi=true un numero
// senza separatore e con 3+ cifre (errore tipico OCR: "539" invece di "5,39") viene diviso per 100.
export function parseNum(s, { centesimi = false } = {}) {
  if (s == null) return null;
  let t = String(s).replace(/[^\d.,-]/g, '');
  if (!/\d/.test(t)) return null;
  const ultimoP = t.lastIndexOf('.'), ultimaV = t.lastIndexOf(',');
  if (ultimoP >= 0 && ultimaV >= 0) {
    const dec = ultimoP > ultimaV ? '.' : ',';
    t = t.split(dec === '.' ? ',' : '.').join('').replace(dec, '.');
  } else if (ultimaV >= 0) {
    t = /,\d{1,2}$/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  } else if (ultimoP >= 0) {
    if (!/\.\d{1,2}$/.test(t)) t = t.replace(/\./g, '');
  } else if (centesimi && t.replace('-', '').length >= 3) {
    return Number(t) / 100;
  }
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

const r2 = n => Math.round(n * 100) / 100;
const MESI = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
  gen: 1, mag: 5, giu: 6, lug: 7, ago: 8, set: 9, ott: 10, dic: 12,
  gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6, luglio: 7, agosto: 8, settembre: 9, ottobre: 10, novembre: 11, dicembre: 12 };
const iso = (a, m, g) => `${a}-${String(m).padStart(2, '0')}-${String(g).padStart(2, '0')}`;

// Trova la prima data riconoscibile in un testo. Restituisce {data:"AAAA-MM-GG", annoIndovinato}.
export function trovaData(testo, oggi = new Date()) {
  let m;
  if ((m = testo.match(/\b(20\d\d)[\/.-](\d{1,2})[\/.-](\d{1,2})\b/))) return { data: iso(m[1], m[2], m[3]) };
  if ((m = testo.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](20\d\d)\b/))) return { data: iso(m[3], m[2], m[1]) };
  if ((m = testo.match(/\b(\d{1,2})\s+([a-z]{3,9})\.?\s+(20\d\d)\b/i)) && MESI[m[2].toLowerCase()]) return { data: iso(m[3], MESI[m[2].toLowerCase()], m[1]) };
  if ((m = testo.match(/\b([a-z]{3})[a-z]*\.?\s+(\d{1,2})\s*,?\s*(20\d\d)\b/i)) && MESI[m[1].toLowerCase()]) return { data: iso(m[3], MESI[m[1].toLowerCase()], m[2]) };
  if ((m = testo.match(/\b([a-z]{3})[a-z]*\.?\s+(\d{1,2})\b/i)) && MESI[m[1].toLowerCase()]) {
    const mese = MESI[m[1].toLowerCase()];
    const anno = oggi.getFullYear() - (mese > oggi.getMonth() + 1 ? 1 : 0);
    return { data: iso(anno, mese, m[2]), annoIndovinato: true };
  }
  return { data: null };
}

// ---------- classificazione righe ----------

const MATERIALI = /tool ?set|\btools?\b|attrezz|marker|panel ?line|accent|spray|top ?coat|thinner|diluente|tweezer|pinzett|colla|glue|cement|pennell|brush|swab|cotton|fioc|\bsega\b|\bsaw\b|pliers|tronches|nipper|mark (setter|softer|fit)|spugn|sponge|\blim[ae]\b|sandpaper|abrasiv|primer|surfacer|vernic|\bpaint|acrylic|acrilic|enamel|smalto|lacquer|masking|decal|cutting mat|knife|cutter|scriber|stand|base/i;
const KIT = /\b1\/(144|100|72|60|48|35)\b|\b(HG|HGUC|HGIBO|RG|MG|PG|MGEX|MGSD|SD|EG|FM|RE\/100)\b|gunpla|model kit|plastic (figure|model)|in ?era\+?|xunxin|motor ?nuclear|cang ?dao|snaa|mechanicore|daban|fenrir|barbatos|strike freedom|\bgundam\b(?! marker)|zaku|\bkit\b(?! 6)/i;

export function classifica(descrizione) {
  if (MATERIALI.test(descrizione) && !/\b1\/(144|100|72|60)\b/.test(descrizione)) return 'materiale';
  if (KIT.test(descrizione)) return 'kit';
  return 'materiale';
}

const MARCHE = [
  [/tamiya|\btam\d|\btami\d/i, 'Tamiya'], [/gundam marker|mr\.? ?hobby|gunze|\bmr\.? (mark|precision|cotton|premium)|\bgsm|\bgms-|\bgm-\d|\bb-60\d|gun-mt|gunz/i, 'Mr. Hobby (Gunze)'],
  [/dspiae|\bdsp-/i, 'DSPIAE'], [/ray ?studio/i, 'Ray Studio'], [/revell|reve\d/i, 'Revell'], [/master ?tools|mato\d/i, 'Master Tools'], [/obscurium/i, 'Obscurium'],
  [/in ?era\+?/i, 'In Era+'], [/xunxin/i, 'XunXin'], [/motor ?nuclear/i, 'Motor Nuclear'], [/bandai|\bgundam\b.*\b(HG|MG|RG|PG|EG|SD|HGUC|MGEX)\b|\b(HG|MG|RG|PG|EG|SD|HGUC|MGEX)\b.*\bgundam\b/i, 'Bandai'], [/gold ?line|\bcch-/i, 'Gold Line'],
];
export const marca = d => (MARCHE.find(([re]) => re.test(d)) || [, null])[1];

// Categorie usate dall'app per i materiali.
const CATEGORIE = [
  [/panel ?line ?(accent|color)|accent color|\bwash\b|lavagg/i, 'Panel liner'],
  [/marker|panel line pen|pen\b/i, 'Marker'],
  [/top ?coat|clear|trasparente|vernice protettiva/i, 'Top coat'],
  [/decal|mark (setter|softer|fit)|sticker/i, 'Decal'],
  [/glue|colla|cement/i, 'Colla'],
  [/thinner|diluente|solvent/i, 'Diluente'],
  [/pennell|brush/i, 'Pennelli'],
  [/sandpaper|abrasiv|\blim[ae]\b|sanding|levig|spugn|sponge/i, 'Levigatura'],
  [/tweezer|pinzett|pliers|tronches|nipper|\bsega\b|\bsaw\b|cutter|knife|scriber|tool|clip|free hands/i, 'Attrezzi'],
  [/swab|cotton|fioc|masking|tape|stuzzicadent/i, 'Consumabili'],
];
export const categoria = d => (CATEGORIE.find(([re]) => re.test(d)) || [, 'Consumabili'])[1];

// ---------- riconoscimento negozio ----------

const NEGOZI = [
  { id: 'dominiox', nome: 'Dominiox', re: /dominiox|dominio srl/i },
  { id: 'superhobby', nome: 'Super-Hobby', re: /super-hobby|pjb hobby/i },
  { id: '1001hobbies', nome: '1001Hobbies', re: /1001 ?hobbies/i },
  { id: 'zeonmarket', nome: 'Zeonmarket', re: /zeon ?market|d-tradingsource/i },
  { id: 'gundamaker', nome: 'Gundamaker', re: /gundamaker/i },
  { id: 'zenmarket', nome: 'Zenmarket', re: /zengroup|zenmarket/i },
  { id: 'japanworld', nome: 'Japanworld', re: /japan ?world/i, lettore: 'prestashop' },
  { id: 'metalife', nome: 'MetaLife', re: /metalife/i, lettore: 'ecommerce' },
];
export function riconosciNegozio(testo, nomeFile = '') {
  return NEGOZI.find(n => n.re.test(testo)) || NEGOZI.find(n => n.re.test(nomeFile)) || null;
}

// ---------- lettori per negozio ----------
// Ognuno riceve {righe (array di stringhe), testo, doc, nomeFile, oggi} e restituisce un ordine parziale.

const EURO = String.raw`€\s?(-?\d[\d.,]*)`;

function dominiox({ righe, testo }) {
  const out = { valuta: 'EUR', righe: [] };
  out.numero = (testo.match(/Numero:\s*(\d+)/) || [])[1] || null;
  out.data = trovaData((testo.match(/Data:\s*([\d/]+)/) || [])[1] || '').data;
  const re = new RegExp(String.raw`^(.+?)\s+(\d{1,3})\s+${EURO}\s+${EURO}\s*$`);
  for (const l of righe) {
    const m = l.match(re);
    if (!m) continue;
    let descr = m[1].trim(), codice = null;
    const c = descr.match(/^([A-Z0-9][A-Z0-9.\-]*\d[A-Z0-9.\-]*)\s+(.*)$/);
    if (c) { codice = c[1]; descr = c[2]; }
    out.righe.push({ codice, descrizione: descr.replace(/\s*\|\s*Europe Shipm\w*$/i, '').replace(/\s*\|\s*/g, ' · '), qta: +m[2], prezzo_unit: parseNum(m[3]), totale: parseNum(m[4]) });
  }
  out.spedizione = parseNum((testo.match(new RegExp(String.raw`SPESE E SPEDIZIONE\s+${EURO}`)) || [])[1]) || 0;
  out.sconti = parseNum((testo.match(new RegExp(String.raw`SCONTI\s+${EURO}`)) || [])[1]) || 0;
  out.totale = parseNum((testo.match(new RegExp(String.raw`TOTALE ORDINE\s+${EURO}`)) || [])[1]);
  return out;
}

function superhobby({ righe, testo }) {
  const out = { valuta: 'EUR', righe: [] };
  out.numero = (testo.match(/Invoice\s+(\d+\/[A-Z0-9/]+)/) || [])[1] || null;
  out.data = trovaData((testo.match(/Date of sale:\s*([\d.]+)/) || testo.match(/Date of issue:\s*([\d.]+)/) || [])[1] || '').data;
  const re = /^(\d{1,3})\s+(.*?)\s*(\d+)\s+pcs\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s*(\d+)%\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s*$/;
  const inizio = righe.findIndex(l => /goods\s*\/\s*services/i.test(l));
  const fine = righe.findIndex(l => /According to the VAT rate|^Total\b/i.test(l));
  const zona = righe.slice(inizio + 1, fine > 0 ? fine : undefined).filter(l => !/^w\/o disc/i.test(l));
  const voci = []; let sospese = [];
  const sembraCodice = l => /^[A-Za-z]*[-\w]*\d[-\w]*\b/.test(l) && /\d/.test(l.split(/\s/)[0]) || /^[A-Z]{2,}-[A-Z0-9-]+$/.test(l.split(/\s/)[0]);
  for (const l of zona) {
    const m = l.match(re);
    if (m) {
      const v = { m, prima: sospese, dopo: [] }; voci.push(v); sospese = [];
    } else if (voci.length && !sospese.length && !sembraCodice(l)) {
      voci[voci.length - 1].dopo.push(l);
    } else sospese.push(l);
  }
  if (sospese.length && voci.length) voci[voci.length - 1].dopo.push(...sospese);
  for (const v of voci) {
    const testoVoce = [...v.prima, v.m[2], ...v.dopo].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
      .replace(/\s*\/\s*Rozcie\S*.*$/i, '');
    const lordo = parseNum(v.m[10]), qta = +v.m[3];
    if (/^shipping|^spedizione|^delivery/i.test(testoVoce)) { out.spedizione = (out.spedizione || 0) + lordo; continue; }
    let codice = null, descr = testoVoce;
    const c = testoVoce.match(/^(\S*\d\S*|[A-Z]{2,}-[A-Z0-9-]+)\s+(.*)$/);
    if (c) { codice = c[1]; descr = c[2]; }
    out.righe.push({ codice, descrizione: descr, qta, prezzo_unit: r2(lordo / qta), totale: lordo });
  }
  out.spedizione = out.spedizione || 0;
  out.totale = parseNum((testo.match(/Total\s+[\d.,]+\s+[\d.,]+\s+([\d.,]+)\s*EUR/) || testo.match(/Paid:\s*([\d.,]+)\s*EUR/) || [])[1]);
  return out;
}

// 1001Hobbies: email stampata (OCR). Le righe della tabella vengono ricostruite usando le linee
// orizzontali della tabella e la colonna "Product" per separare il codice dal nome.
function hobbies1001({ doc, testo }) {
  const out = { valuta: 'EUR', righe: [] };
  out.numero = (testo.match(/Order:\s*([A-Z0-9]{6,})/) || [])[1] || null;
  out.data = trovaData((testo.match(/Placed on\s*([\d\-/.]+)/) || [])[1] || testo).data;
  const prezzo = /^\d[\d.,]*$/;
  for (const p of doc.pagine || []) {
    if (!p.parole) continue;
    const hdrProd = p.parole.find(w => w.t === 'Product'), hdrRef = p.parole.find(w => /^Reference$/i.test(w.t));
    if (!hdrProd || !hdrRef) continue;
    const hdrUnit = p.parole.find(w => /^Unit$/i.test(w.t) && w.x0 > hdrProd.x1);
    const xProd = hdrProd.x0 - (hdrProd.x0 - hdrRef.x1) * 0.6;
    const xPrezzi = hdrUnit ? hdrUnit.x0 - 40 : p.larghezza * 0.52;
    const yFineTab = (p.parole.find(w => w.t === 'Total' && w.y0 > hdrProd.y1 + 50 && w.x0 < xPrezzi) || {}).y0 || Infinity;
    const yInizio = Math.max(...p.parole.filter(w => w.y1 < hdrProd.y1 + 60 && /incl|tax|price|Quantity/i.test(w.t)).map(w => w.y1), hdrProd.y1) + 3;
    const confini = [yInizio, ...p.lineeY.filter(y => y > yInizio + 10 && y < yFineTab), yFineTab === Infinity ? p.parole.reduce((a, w) => Math.max(a, w.y1), 0) : yFineTab - 5];
    for (let i = 0; i < confini.length - 1; i++) {
      const fascia = p.parole.filter(w => (w.y0 + w.y1) / 2 > confini[i] && (w.y0 + w.y1) / 2 < confini[i + 1]);
      const ordina = a => a.sort((x, y) => Math.abs(x.y0 - y.y0) > 8 ? x.y0 - y.y0 : x.x0 - y.x0);
      const destra = ordina(fascia.filter(w => w.x0 >= xPrezzi)).map(w => w.t).filter(t => prezzo.test(t));
      if (destra.length < 3) continue;
      const codice = ordina(fascia.filter(w => w.x1 <= xProd)).map(w => w.t).join('').replace(/[|]/g, '');
      const nome = ordina(fascia.filter(w => w.x1 > xProd && w.x0 < xPrezzi)).map(w => w.t).join(' ').replace(/[\s|-]+$/, '').replace(/\s+-\s+/g, ' · ').replace(/\s*-\s*$/, '');
      const [pu, q, tot] = destra.slice(-3);
      out.righe.push({ codice: codice || null, descrizione: nome, qta: parseInt(q, 10) || 1, prezzo_unit: parseNum(pu, { centesimi: true }), totale: parseNum(tot, { centesimi: true }) });
    }
    if (out.righe.length) break;
  }
  out.spedizione = parseNum((testo.match(/Total shipping\s*([\d.,]+)\s*€/) || [])[1]) || 0;
  out.sconti = parseNum((testo.match(/(?:Total )?(?:discounts?|vouchers?)\s*-?\s*([\d.,]+)\s*€/i) || [])[1]) || 0;
  out.totale = parseNum((testo.match(/Total \(tax incl\.\)\s*([\d.,]+)\s*€/) || [])[1]);
  out.totale_prodotti = parseNum((testo.match(/Total products[^\d]*([\d.,]+)\s*€/) || [])[1]);
  return out;
}

function zeonmarket({ righe, testo }) {
  const out = { valuta: 'EUR', righe: [] };
  out.numero = (testo.match(/Order number:\s*(ORDER-[\d-]+)/) || [])[1] || null;
  out.data = trovaData((testo.match(/Date:\s*([\d\-/.]+)/) || [])[1] || '').data;
  // L'email è spesso stampata due volte (thread con 2 messaggi): prendiamo solo la prima tabella.
  const visti = new Set();
  for (let i = 0; i < righe.length; i++) {
    const m = righe[i].match(new RegExp(String.raw`^(\d{3,})\s+(.+?)\s+(\d{1,3})\s+(?:€\s?[\d.,]+\s+)?${EURO}\s+${EURO}\s*$`));
    if (!m || visti.has(m[1])) continue;
    visti.add(m[1]);
    let descr = m[2];
    const succ = righe[i + 1] || '';
    if (succ && !/[€]|https?:|^Product|^Total/i.test(succ) && succ.length < 40) descr += ' ' + succ.trim();
    out.righe.push({ codice: m[1], descrizione: descr.trim(), qta: +m[3], prezzo_unit: parseNum(m[4]), totale: parseNum(m[5]) });
  }
  const val = etichetta => parseNum((testo.match(new RegExp(etichetta + String.raw`[^€\n]*${EURO}`, 'i')) || [])[1]);
  out.spedizione = val('Shipping costs') || 0;
  const commissione = val('Costs of payment method');
  out.altri_costi = commissione || 0; // commissione del metodo di pagamento
  const extra = val('Extra options');
  if (extra) out.righe.push({ codice: null, descrizione: 'Opzioni extra spedizione', tipo: 'altro', qta: 1, prezzo_unit: extra, totale: extra });
  out.totale = val('Total price incl\\.? VAT') ?? val('Subtotal');
  return out;
}

// Ricevute dei negozi online (Shopify, Shop Pay, WooCommerce…): Gundamaker, MetaLife e tanti altri.
// Schema tipico: [foto] Nome articolo (anche su 2 righe) · variante · ×2 ......... €45,95
//                Subtotal / Shipping / Taxes / Discount / Total
const PREZZO = /([€$£¥])\s?(\d[\d.,]*)|(\d[\d.,]*)\s?([€$£¥]|EUR\b)/;
const prezzoFinale = l => { const m = l.match(/(?:[€$£¥]\s?(\d[\d.,]*\d|\d)|(\d[\d.,]*\d|\d)\s?(?:[€$£¥]|EUR))\s*$/); return m ? parseNum(m[1] || m[2]) : null; };
const RIGA_TOTALI = /^(sub-?total[e]?|totale parziale|subtotale|shipping|spedizione|delivery|taxes?|tasse|iva|vat|duties|dazi|discount|sconto|coupon|total[e]?|grand total|importo totale)\b/i;
const QTA = /^[x×]\s?(\d{1,3})$|^(?:qty|quantit[àa]|q\.?t[àa])\s*:?\s*(\d{1,3})$/i;

export function ecommerce({ righe, testo, doc, oggi }) {
  const out = { valuta: /€|EUR/.test(testo) ? 'EUR' : /¥|JPY/.test(testo) ? 'JPY' : /£|GBP/.test(testo) ? 'GBP' : /\$|USD/.test(testo) ? 'USD' : 'EUR', righe: [], avvisi: [] };
  out.numero = (testo.match(/(?:order|ordine|invoice|fattura|receipt)\s*(?:number|no\.?|n[°ºr]?\.?)?\s*[:#]?\s*#\s*([A-Z0-9][A-Z0-9-]{2,})/i)
    || testo.match(/(?:order|ordine)\s*(?:number|no\.?|n[°ºr]?\.?|nr\.?)\s*:?\s*([A-Z0-9][A-Z0-9-]{2,})/i) || [])[1] || null;
  const rigaOrdine = righe.find(l => /order|ordine|receipt|ricevuta|confirmed|placed/i.test(l) && /\d/.test(l)) || '';
  let d = trovaData(rigaOrdine, oggi);
  if (!d.data) d = trovaData((testo.match(/(?:confirmed|placed on|date|data)\s*:?\s*([^\n]{4,30})/i) || [])[1] || '', oggi);
  if (!d.data) d = trovaData(testo, oggi);
  out.data = d.data;
  if (d.annoIndovinato) out.avvisi.push("La ricevuta non scrive l'anno dell'ordine: ho messo " + d.data.slice(0, 4) + ', controlla.');
  const arr = testo.match(/(?:Arrives|Arriving|Estimated delivery|Consegna prevista|Arrivo previsto)\s*:?\s*([A-Za-z]{3,9}\.?\s+\d{1,2},?\s*20\d\d|\d{1,2}[\/.-]\d{1,2}[\/.-]20\d\d)/i);
  if (arr) { out.arrivo_previsto = trovaData(arr[1]).data; out.stato = 'in_arrivo'; }

  out.righe = (doc && doc.tipo === 'ocr' && doc.pagine.some(p => p.parole)) ? articoliDaPosizioni(doc) : [];
  if (!out.righe.length) out.righe = articoliDaTesto(righe);

  const importo = re => { for (const l of righe) if (re.test(l)) { const v = prezzoFinale(l); if (v != null) return v; } return null; };
  out.spedizione = importo(/^(shipping|spedizione|spese di spedizione|delivery)\b/i) || 0;
  out.sconti = Math.abs(importo(/^(discount|sconto|coupon|promo)/i) || 0);
  out.dazi_tasse = /including|incl\.|inclus/i.test(righe.find(l => /^(taxes?|tasse|iva|vat)\b/i.test(l)) || 'including') ? 0 : (importo(/^(taxes?|tasse|duties|dazi)\b/i) || 0);
  out.totale = importo(/^(total[e]?|grand total|importo totale|totale ordine)\b(?!\s*(products|prodotti|parziale|tasse|tax|iva|\(?[^)]*e(?:s|x)cl))/i);
  out.totale_prodotti = importo(/^(sub-?total[e]?|subtotale|totale parziale|totale prodotti|total products)\b/i);
  return out;
}

// Con l'OCR conosciamo la posizione di ogni parola: raggruppiamo le righe in "blocchi" separati da spazi
// verticali (un blocco = un articolo) e ignoriamo le scritte inventate dall'OCR sopra le foto dei prodotti.
function articoliDaPosizioni(doc) {
  const out = [];
  const conLettere = w => /[A-Za-z]{2,}/.test(w.t);
  const èPrezzo = t => /^[€$£¥]\s?\d|^\d[\d.,]*[.,]\d{2}\s?[€]?$|^[€$£¥]$/.test(t);
  for (const p of doc.pagine) {
    if (!p.parole || !p.parole.length) continue;
    const gruppi = new Map();
    for (const w of p.parole) { if (!gruppi.has(w.l)) gruppi.set(w.l, []); gruppi.get(w.l).push(w); }
    const linee0 = [...gruppi.values()].map(ws => ws.sort((a, c) => a.x0 - c.x0))
      .map(ws => ({ ws, testo: ws.map(w => w.t).join(' '), y: ws.reduce((a, w) => a + (w.y0 + w.y1) / 2, 0) / ws.length }))
      .sort((a, c) => a.y - c.y);
    const iFine = linee0.findIndex(l => /^(sub-?total[e]?|subtotale|totale parziale|total products|totale prodotti)\b/i.test(l.testo.replace(/^\W+/, '')));
    if (iFine < 0) continue;
    const xSinistra = Math.min(...linee0.slice(iFine, iFine + 3).map(l => l.ws[0].x0));
    // inizio zona articoli: dopo l'ultima riga di intestazione (numero ordine, data, "arriva il…")
    let iInizio = 0;
    for (let i = iFine - 1; i >= 0; i--) {
      const t = linee0[i].testo;
      if (/\b(order|ordine|receipt|ricevuta|arrives|confirmed|preparing|placed|items|articoli)\b/i.test(t) && prezzoFinale(t) == null) { iInizio = i + 1; break; }
    }
    const zona = linee0.slice(iInizio, iFine);
    if (!zona.length) continue;
    // colonna del nome: la x più frequente d'inizio parola, a destra del margine (dove stanno le foto)
    const xs = zona.map(l => l.ws.find(w => conLettere(w) && w.x0 > xSinistra + 25)).filter(Boolean).map(w => w.x0);
    const conta = new Map(); for (const x of xs) { const k = Math.round(x / 15); conta.set(k, (conta.get(k) || 0) + 1); }
    const kMax = [...conta.entries()].sort((a, c) => c[1] - a[1] || a[0] - c[0])[0];
    const xNome = kMax ? kMax[0] * 15 - 15 : xSinistra;
    // righe pulite: solo parole nella colonna nome/prezzo (via le scritte "inventate" sulle foto)
    const linee = zona.map(l => {
      const ws = l.ws.filter(w => w.x0 >= xNome - 8);
      if (!ws.length) return null;
      const alte = ws.filter(w => /[A-Za-z0-9]{2,}/.test(w.t) && !èPrezzo(w.t)).map(w => w.y1 - w.y0).sort((a, c) => a - c);
      const h = alte.length ? alte[(alte.length - 1) >> 1] : 0;
      const yc = ws.reduce((a, w) => a + (w.y0 + w.y1) / 2, 0) / ws.length;
      return { ws, testo: ws.map(w => w.t).join(' '), h, y0: yc - h / 2, y1: yc + h / 2 };
    }).filter(Boolean).sort((a, c) => a.y0 - c.y0);
    if (!linee.length) continue;
    const hMed = linee.map(l => l.h).filter(Boolean).sort((a, c) => a - c)[linee.length >> 1] || 20;
    let blocchi = []; let cur = [];
    for (const l of linee) { if (cur.length && l.y0 - cur[cur.length - 1].y1 > hMed * 0.95) { blocchi.push(cur); cur = []; } cur.push(l); }
    if (cur.length) blocchi.push(cur);
    // un blocco senza prezzo si unisce al successivo (nome su più righe); se è l'ultimo, al precedente
    const conPrezzo = b => b.some(l => prezzoFinale(l.testo) != null);
    const uniti = []; let attesa = [];
    for (const b of blocchi) { if (conPrezzo(b)) { uniti.push([...attesa, ...b]); attesa = []; } else attesa.push(...b); }
    if (attesa.length && uniti.length) uniti[uniti.length - 1].push(...attesa);
    for (const b of uniti) {
      // due prezzi nello stesso blocco = due articoli attaccati: divido
      const iPrezzi = b.map((l, i) => prezzoFinale(l.testo) != null ? i : -1).filter(i => i >= 0);
      const pezzi = iPrezzi.length <= 1 ? [b] : iPrezzi.map((ip, k) => b.slice(k === 0 ? 0 : iPrezzi[k - 1] + 1, k === iPrezzi.length - 1 ? b.length : ip + 1));
      for (const pz of pezzi) {
        let totale = null, qta = 1; const nomi = [];
        for (const l of pz) {
          const v = prezzoFinale(l.testo);
          if (v != null) totale = v;
          const t = l.ws.filter(w => !èPrezzo(w.t)).map(w => w.t).join(' ').replace(/\s+/g, ' ').trim();
          if (!t) continue;
          const q = t.match(QTA);
          if (q) { qta = +(q[1] || q[2]); continue; }
          nomi.push({ t, h: l.h });
        }
        if (totale == null || !nomi.length) continue;
        const hMax = Math.max(...nomi.map(n => n.h));
        nomi.forEach((n, k) => { n.variante = k > 0 && n.h > 0 && n.h < hMax * 0.87; });
        const nome = nomi.filter(n => !n.variante).map(n => n.t).join(' ')
          .replace(/^(?!(?:HG|MG|RG|PG|EG|SD)\b)(?:[A-Z]{1,2}|[^A-Za-z0-9\s]+)\s+(?=[A-Z0-9])/, '');
        const varianti = nomi.filter(n => n.variante).map(n => n.t);
        out.push({ codice: null, descrizione: [nome, ...varianti].join(' · '), qta, prezzo_unit: r2(totale / qta), totale });
      }
    }
    if (out.length) break;
  }
  return out;
}

// Senza posizioni (PDF con testo): ogni riga che finisce con un prezzo chiude un articolo,
// le righe senza prezzo subito prima ne sono il nome.
function articoliDaTesto(righe) {
  const out = [];
  const iFine = righe.findIndex(l => /^(sub-?total[e]?|subtotale|totale parziale|total products|totale prodotti)\b/i.test(l));
  if (iFine < 0) return out;
  let i0 = 0;
  for (let i = iFine - 1; i >= 0; i--) if (/(order|ordine|receipt|ricevuta|arrives|items|articoli)\b/i.test(righe[i]) && prezzoFinale(righe[i]) == null) { i0 = i + 1; break; }
  let nome = [];
  for (const l of righe.slice(i0, iFine)) {
    const v = prezzoFinale(l);
    const q = l.trim().match(QTA);
    if (q && out.length) { const u = out[out.length - 1]; u.qta = +(q[1] || q[2]); u.prezzo_unit = r2(u.totale / u.qta); continue; }
    if (v == null) { nome.push(l.replace(/^[^A-Za-z0-9]+/, '')); continue; }
    const testa = l.replace(/(?:[€$£¥]\s?\d[\d.,]*|\d[\d.,]*\s?(?:[€$£¥]|EUR))\s*$/, '').replace(/^\S{1,3}\s+(?=[A-Z])/, '').trim();
    out.push({ codice: null, descrizione: [...nome, testa].filter(Boolean).join(' ').trim(), qta: 1, prezzo_unit: v, totale: v });
    nome = [];
  }
  return out.filter(r => r.descrizione && !RIGA_TOTALI.test(r.descrizione));
}

// Fatture PrestaShop: Japanworld e moltissimi negozi italiani usano lo stesso modulo.
//   Riferimento | Prodotto | Aliquota tassa | Prezzo unitario (tasse escluse) | Quant. | Totale (tasse escluse)
// Nomi e codici vanno a capo dentro la cella, quindi si legge per posizione e non riga per riga.
// I prezzi sono senza IVA: li riporto a prezzi IVA inclusa, cioè quello che si è pagato davvero.
const IMPORTO = String.raw`(?:€\s?-?\d[\d.,]*|-?\d[\d.,]*\s?€)`;
function prestashop({ testo, doc }) {
  const out = { valuta: 'EUR', righe: [], avvisi: [] };
  const reVoce = new RegExp(String.raw`(\d{1,2}(?:[.,]\d+)?)\s?%\s+(${IMPORTO}(?:\s+${IMPORTO})*)\s+(\d{1,3})\s+(${IMPORTO})\s*$`);
  const voci = [];
  for (const p of doc.pagine || []) {
    const pezzi = p.pezzi || p.parole;
    if (!pezzi) continue;
    const linee = lineeDaPezzi(pezzi);
    const rif = pezzi.find(w => /^(riferimento|reference)$/i.test(w.t) && linee.some(l => l.ws.includes(w) && /prodotto|product/i.test(l.testo)));
    if (!rif) continue;
    const finoA = linee.find(l => l.y > rif.y1 && /dettaglio\s+(?:tasse|aliquota)|tax detail|totale prodotti|total products/i.test(l.testo))?.y ?? Infinity;
    const righeVoci = linee.filter(l => l.y > rif.y1 && l.y < finoA).map(l => ({ ...l, m: l.testo.match(reVoce) }));
    const ancore = righeVoci.filter(l => l.m);
    const xNome = p.pezzi ? 0 : inizioColonnaNome(righeVoci, rif.x1);
    ancore.forEach((a, i) => {
      const xIva = a.ws.find(w => w.x0 > rif.x1 && /^\d{1,2}(?:[.,]\d+)?\s?%?$/.test(w.t) && /^\s*%|^\d{1,2}(?:[.,]\d+)?\s?%/.test(a.ws.slice(a.ws.indexOf(w)).map(x => x.t).join(' ')))?.x0 ?? Infinity;
      const yFine = ancore[i + 1]?.y ?? finoA;
      const cella = righeVoci.filter(l => l.y >= a.y && l.y < yFine).flatMap(l => l.ws).filter(w => w.x1 <= xIva + 2 && /[A-Za-z0-9]/.test(w.t));
      const inCodice = w => (w.x0 + w.x1) / 2 <= rif.x1;
      const codice = cella.filter(inCodice).map(w => w.t).join('');
      const descrizione = cella.filter(w => !inCodice(w) && w.x0 >= xNome).map(w => w.t).join(' ');
      if (descrizione) voci.push({ codice: codice || null, descrizione, iva: parseNum(a.m[1]) || 0, qta: +a.m[3] || 1, importo: parseNum(a.m[4]) });
    });
  }
  if (!voci.length) return out;

  // i totali stanno a destra, a volte sulla stessa riga di altre tabelle: cerco l'etichetta ovunque nella riga
  const importo = etichetta => { const m = testo.match(new RegExp(String.raw`(?:^|\s)(?:${etichetta})\s*:?\s+-?\s*(${IMPORTO})\s*$`, 'im')); return m ? parseNum(m[1]) : null; };
  out.totale = importo('totale|total');
  const sconti = Math.abs(importo('totale sconti|sconti|total discounts?|discounts?|buoni sconto') || 0);
  const spedizione = importo('costi di spedizione|spese di spedizione|spedizione|shipping(?: costs?)?') || 0;
  const tasse = importo('totale tasse|totale iva|total tax(?:es)?') || 0;
  const nettoIva = tasse > 0 && /(?:tasse|iva)\s*\(?escl|\(tasse|tax excl/i.test(testo);

  const lordo = (v, iva) => nettoIva ? r2(v * (1 + iva / 100)) : v;
  out.righe = voci.map(v => { const totale = lordo(v.importo, v.iva); return { codice: v.codice, descrizione: v.descrizione, qta: v.qta, prezzo_unit: r2(totale / v.qta), totale }; });
  const ivaMax = Math.max(...voci.map(v => v.iva));
  out.spedizione = lordo(spedizione, ivaMax);
  out.sconti = lordo(sconti, ivaMax);
  // l'IVA arrotondata riga per riga può sballare di un centesimo: lo assorbe l'articolo più caro
  if (nettoIva && out.totale != null) {
    const diff = r2(out.totale - out.righe.reduce((a, r) => a + r.totale, 0) - out.spedizione + out.sconti);
    if (diff && Math.abs(diff) <= 0.01 * (voci.length + 2)) {
      const r = out.righe.reduce((a, b) => (b.totale > a.totale ? b : a));
      r.totale = r2(r.totale + diff); r.prezzo_unit = r2(r.totale / r.qta);
    }
  }

  // sotto l'intestazione "Numero fattura | Data fattura | Riferimento ordine | Data ordine" ci sono i valori
  const righeTesto = testo.split('\n');
  const iTestata = righeTesto.findIndex(l => /numero fattura.*(?:riferimento|data) ordine|invoice number.*order/i.test(l));
  const valori = iTestata >= 0 ? righeTesto[iTestata + 1] || '' : '';
  const fattura = (testo.match(/#\s?([A-Z]{1,4}\d{3,})/) || [])[1] || null;
  const ordine = (valori.match(/\b([A-Z]{9})\b/) || [])[1] || null;
  out.numero = ordine || fattura;
  out.data = trovaData((valori.match(/\d{1,2}[\/.-]\d{1,2}[\/.-]20\d\d/g) || []).pop() || testo).data;
  out.note = [fattura && ordine ? `Fattura #${fattura}.` : '', nettoIva ? 'Prezzi IVA inclusa.' : ''].filter(Boolean).join(' ');
  return out;
}

// Nelle foto l'OCR "legge" scritte finte sopra le miniature dei prodotti, a sinistra dei nomi. Le righe del nome
// iniziano tutte alla stessa x: è quella più ripetuta, e ciò che sta più a sinistra si scarta.
function inizioColonnaNome(linee, xDopoCodice) {
  const parole = linee.flatMap(l => l.ws).filter(w => (w.x0 + w.x1) / 2 > xDopoCodice && /[A-Za-z]{2,}/.test(w.t));
  const toll = w => (w.y1 - w.y0) * 0.35;
  let x = 0, voti = 1;
  for (const w of parole) { const n = parole.filter(v => Math.abs(v.x0 - w.x0) <= toll(w)).length; if (n > voti || (n === voti && n > 1 && w.x0 < x)) { voti = n; x = w.x0 - 2 * toll(w); } }
  return x;
}

// Raggruppa parole/pezzi in righe usando la posizione, dall'alto in basso e da sinistra a destra.
function lineeDaPezzi(pezzi) {
  const linee = [];
  for (const w of [...pezzi].sort((a, b) => (a.y0 + a.y1) - (b.y0 + b.y1))) {
    const y = (w.y0 + w.y1) / 2, u = linee[linee.length - 1];
    if (u && y - u.y <= Math.max(2, (w.y1 - w.y0) * 0.4)) u.ws.push(w); else linee.push({ y, ws: [w] });
  }
  for (const l of linee) { l.ws.sort((a, b) => a.x0 - b.x0); l.testo = l.ws.map(w => w.t).join(' '); }
  return linee;
}

// Nome del negozio quando non è tra quelli conosciuti: "Store: X", "Thank you for shopping at X", dominio del sito/email.
export function nomeNegozioSconosciuto(righe, testo, nomeFile = '') {
  const i = righe.findIndex(l => /^(store|negozio|venditore|seller|sold by|venduto da)\s*:?$/i.test(l.trim()));
  if (i >= 0 && righe[i + 1]) { const n = righe[i + 1].replace(/^[^A-Za-z0-9]+/, '').trim(); if (n) return n; }
  let m = testo.match(/(?:store|negozio|seller|sold by|venduto da)\s*:\s*([A-Z][\w&' .-]{2,30})/i)
    || testo.match(/(?:shopping (?:at|on|with)|acquistato su|grazie per aver acquistato (?:su|da))\s+([A-Za-z0-9][\w&' .-]{2,30}?)[!.,\n]/i);
  if (m) return m[1].trim();
  // piè di pagina delle fatture: "Nome negozio - Via Roma 1 - 00100 Roma"
  m = testo.match(/^([A-Z][\w&'. ]{2,30}?) - (?:Via|Viale|V\.le|Piazza|P\.zza|Corso|Largo|Strada)\b/m);
  if (m) return m[1].trim();
  const dom = (testo.match(/@([a-z0-9-]+)\.(?:com|it|eu|net|shop|store|de|fr|co\.uk|jp)/i) && !/gmail|yahoo|hotmail|outlook|icloud|libero/i.test(RegExp.$1) ? RegExp.$1 : null)
    || (testo.match(/(?:www\.)([a-z0-9-]+)\.(?:com|it|eu|net|shop|store)/i) || [])[1];
  if (dom) return dom.charAt(0).toUpperCase() + dom.slice(1);
  return null;
}

// Zenmarket: è la fattura doganale di ZenGroup, in yen, con la merce descritta come "Plastic figure".
function zenmarket({ righe, testo, nomeFile }) {
  const out = { valuta: 'JPY', righe: [], avvisi: [] };
  const inv = testo.match(/INVOICE\s+(\d+)\s*\((20\d\d\/\d\d\/\d\d)\)/);
  if (inv) { out.numero = inv[1]; out.data = trovaData(inv[2]).data; }
  const jpy = etichetta => { const m = testo.match(new RegExp(etichetta + String.raw`[^\n]*?J?[PJI|)l]{1,3}Y?\s*(\d[\d.,]*)\s*$`, 'mi')); return m ? parseNum(m[1]) : 0; };
  for (const l of righe) {
    const m = l.match(/^(.+?)\s*\|?\s*([A-Z0-9]{10,})?\s+(\d{10})\s+([A-Za-z]+)\s+(\d+)\s+\S*Y\s*(\d+)\S*\s+\S*Y\s*(\d+)/);
    if (!m) continue;
    const suggerito = nomeKitDaFile(nomeFile);
    out.righe.push({ codice: m[2] || null, descrizione: suggerito ? `${suggerito} (dal nome del file)` : 'Kit da Zenmarket (nome da completare)',
      descrizione_originale: m[1].trim(), tipo: 'kit', qta: +m[5], prezzo_unit: +m[6], totale: +m[7] });
  }
  out.spedizione = jpy('Freight & Insurance');
  const iva = jpy('VAT \\(EU-VAT'), dazi = jpy('Taxes and Duties'), dogana = jpy('Brokerage Fee');
  out.dazi_tasse = iva + dazi;          // IVA e dazi doganali
  out.altri_costi = dogana;             // pratica di sdoganamento del corriere
  out.dettaglio_dazi = { iva, dazi, sdoganamento: dogana };
  out.sconti = 0;
  out.totale = jpy('Total commercial value') + iva + dazi + dogana;
  out.avvisi.push('Zenmarket non scrive il nome del kit: controlla nome, grado e scala.');
  out.avvisi.push("Questa è la fattura doganale: non include la commissione Zenmarket. Se vuoi il costo vero, scrivi quanto hai pagato in euro.");
  return out;
}

function nomeKitDaFile(nomeFile = '') {
  const base = nomeFile.replace(/\.[a-z0-9]+$/i, '').replace(/fattura|invoice|ricevuta|zenmarket|zen market|gundamaker|zeon ?market|[_]/gi, ' ').replace(/\s*-\s*/g, ' ').replace(/\s+/g, ' ').trim();
  return base ? base.replace(/\b\w/g, c => c.toUpperCase()) : null;
}

// Lettore generico per negozi sconosciuti: cerca righe con quantità e prezzi e il totale.
function generico({ righe, testo }) {
  const out = { valuta: /¥|JPY|円/.test(testo) ? 'JPY' : /\$|USD/.test(testo) && !/€/.test(testo) ? 'USD' : 'EUR', righe: [], avvisi: [] };
  out.numero = (testo.match(/(?:order|ordine|invoice|fattura|ricevuta|numero|n\.)\s*(?:number|n\.?|nr\.?|#|:)?\s*#?\s*([A-Z0-9][A-Z0-9\-/]{3,})/i) || [])[1] || null;
  out.data = trovaData(testo).data;
  const num = String.raw`[€$¥]?\s?(\d[\d.,]*)\s?[€$¥]?`;
  const re = new RegExp(String.raw`^(.*?[A-Za-z].*?)\s+(\d{1,3})\s*[x×]?\s+${num}\s+${num}\s*$`);
  for (const l of righe) {
    if (/total|totale|subtotal|iva|vat|tax|spedizione|shipping/i.test(l)) continue;
    const m = l.match(re);
    if (!m) continue;
    const qta = +m[2], pu = parseNum(m[3]), tot = parseNum(m[4]);
    if (!pu || !tot || Math.abs(pu * qta - tot) > 0.05 * tot + 0.02) continue;
    out.righe.push({ codice: null, descrizione: m[1].trim(), qta, prezzo_unit: pu, totale: tot });
  }
  const cerca = re => { const m = testo.match(re); return m ? parseNum(m[1]) : null; };
  out.spedizione = cerca(/(?:shipping|spedizione|spese di spedizione|delivery)[^\d\n]*(\d[\d.,]*)/i) || 0;
  out.totale = cerca(/(?:totale ordine|grand total|total \(tax incl\.\)|totale|total)(?!\s*(?:prodotti|products|tasse|tax|iva)|[^\n]*e(?:s|x)cl)[^\d\n]*(\d[\d.,]*)\s*(?:€|EUR)?\s*$/im);
  return out;
}

// Scala e grado di un kit dalla descrizione (es. "XunXin 1/100 MGEX Strike Freedom" → 1/100, MGEX).
export function datiKit(d) {
  const grado = ((d.match(/\b(MGEX|MGSD|HGUC|HGIBO|HG|RG|MG|PG|EG|SD|RMD|FM|RE\/100)\b/i) || [])[1] || '').toUpperCase() || null;
  // scala scritta, altrimenti quella standard del grado Bandai (HG/RG/EG 1/144, MG 1/100, PG 1/60)
  const scala = (d.match(/\b1\/(144|100|72|60|48|35)\b/) || [])[0] || { HG: '1/144', HGUC: '1/144', HGIBO: '1/144', RG: '1/144', EG: '1/144', MG: '1/100', MGEX: '1/100', 'RE/100': '1/100', PG: '1/60' }[grado] || null;
  return { scala, grado };
}

const pulisci = d => String(d || '').replace(/\s*\|\s*/g, ' ').replace(/(\s*,)+/g, ',').replace(/,\s*$/, '').replace(/\s{2,}/g, ' ').trim();

const LETTORI = { dominiox, superhobby, '1001hobbies': hobbies1001, zeonmarket, gundamaker: ecommerce, metalife: ecommerce, japanworld: prestashop, zenmarket };

// Quanto è credibile una lettura: articoli trovati e conti che tornano.
function votoLettura(p) {
  if (!p.righe || !p.righe.length) return 0;
  const somma = p.righe.reduce((a, r) => a + (r.totale || 0), 0);
  let v = 1 + Math.min(p.righe.length, 10) / 10;
  if (p.totale_prodotti != null && Math.abs(somma - p.totale_prodotti) < 0.02) v += 3;
  const atteso = somma + (p.spedizione || 0) + (p.dazi_tasse || 0) + (p.altri_costi || 0) - (p.sconti || 0);
  if (p.totale != null && Math.abs(atteso - p.totale) < 0.02) v += 2;
  return v;
}

// ---------- funzione principale ----------

// doc: {tipo:'pdf-testo'|'ocr', pagine:[{righe:[...], parole?, lineeY?, larghezza?, confidenza?}]}
export function leggiFattura(doc, { nomeFile = '', oggi = new Date() } = {}) {
  const righe = doc.pagine.flatMap(p => p.righe).map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const testo = righe.join('\n');
  const negozio = riconosciNegozio(testo, nomeFile);
  const prova = f => { try { return f({ righe, testo, doc, nomeFile, oggi }); } catch (e) { return { righe: [], avvisi: ['Errore nella lettura: ' + e.message] }; } };
  let parz = negozio ? prova(LETTORI[negozio.id]) : null;
  let nomeNegozio = negozio ? negozio.nome : nomeNegozioSconosciuto(righe, testo, nomeFile);
  // Negozio sconosciuto (o lettore specifico fallito): provo la lettura "ricevuta online" e quella "tabella", tengo la migliore.
  if (!parz || !parz.righe.length) {
    // il modulo PrestaShop ha un'intestazione inconfondibile: se trova articoli, è lui
    const presta = prova(prestashop);
    const candidati = [prova(ecommerce), prova(generico)].map(c => ({ c, voto: votoLettura(c) }));
    candidati.sort((a, b) => b.voto - a.voto);
    parz = presta.righe.length ? presta : candidati[0].c;
    parz.avvisi = (parz.avvisi || []).filter(a => !/Negozio non riconosciuto/.test(a));
    if (!negozio) parz.avvisi.unshift(nomeNegozio
      ? `Negozio nuovo: "${nomeNegozio}". L'ho letto con il metodo generico, controlla le righe.`
      : 'Non trovo il nome del negozio nella fattura: scrivilo tu. Il resto l\'ho letto con il metodo generico.');
  }
  const avvisi = [...(parz.avvisi || [])];

  const ordine = {
    file: nomeFile,
    negozio: nomeNegozio || null,
    numero: parz.numero || null,
    data: parz.data || null,
    valuta: parz.valuta || 'EUR',
    cambio_eur: (parz.valuta || 'EUR') === 'EUR' ? 1 : null,
    righe: parz.righe.map(r => ({
      codice: r.codice || null,
      descrizione: pulisci(r.descrizione),
      ...(r.descrizione_originale ? { descrizione_originale: r.descrizione_originale } : {}),
      marca: marca(`${r.codice || ''} ${r.descrizione} ${r.descrizione_originale || ''}`),
      tipo: r.tipo || classifica(`${r.descrizione} ${r.descrizione_originale || ''}`),
      categoria: null,
      qta: r.qta, prezzo_unit: r.prezzo_unit, totale: r.totale,
    })),
    spedizione: parz.spedizione || 0,
    dazi_tasse: parz.dazi_tasse || 0,
    altri_costi: parz.altri_costi || 0,
    sconti: parz.sconti || 0,
    totale: parz.totale ?? null,
    totale_eur: null,
    stato: parz.stato || 'consegnato',
    arrivo_previsto: parz.arrivo_previsto || null,
    lettura: doc.tipo === 'ocr' ? 'ocr' : 'testo-pdf',
    note: parz.note || '',
    avvisi,
  };
  if (parz.dettaglio_dazi) ordine.dettaglio_dazi = parz.dettaglio_dazi;
  for (const r of ordine.righe) {
    r.categoria = r.tipo === 'materiale' ? categoria(r.descrizione) : null;
    if (r.tipo === 'kit') Object.assign(r, datiKit(r.descrizione));
  }
  // Stato: ordini recenti probabilmente non ancora arrivati.
  if (!parz.stato && ordine.data && (oggi - new Date(ordine.data)) / 864e5 < 10) ordine.stato = 'in_arrivo';

  // Controlli: ogni riga qta × prezzo = totale; somma righe + spedizione + dazi − sconti = totale.
  let punti = 1;
  if (!negozio) punti -= nomeNegozio ? 0.1 : 0.3;
  if (!ordine.righe.length) { avvisi.push(ordine.totale ? `È uno scontrino senza l'elenco degli articoli. Aggiungi cosa hai comprato con "+ Aggiungi riga": basta il nome, kit e materiali li riconosco da solo. Se non sai i prezzi, al salvataggio divido il totale.` : 'Non ho trovato nessun articolo: aggiungili a mano.'); punti -= 0.5; }
  for (const r of ordine.righe) {
    if (r.prezzo_unit == null || r.totale == null) { r.da_controllare = true; punti -= 0.1; continue; }
    if (Math.abs(r.prezzo_unit * r.qta - r.totale) > 0.011 * Math.max(1, r.qta)) { r.da_controllare = true; punti -= 0.1; avvisi.push(`Riga "${r.descrizione}": quantità × prezzo non torna, controlla.`); }
  }
  if (parz.totale_prodotti != null) {
    const s = r2(ordine.righe.reduce((a, r) => a + (r.totale || 0), 0));
    if (Math.abs(s - parz.totale_prodotti) > 0.01) { avvisi.push(`La somma degli articoli (${s}) non corrisponde al "totale prodotti" della fattura (${parz.totale_prodotti}).`); punti -= 0.2; }
  }
  const atteso = r2(ordine.righe.reduce((a, r) => a + (r.totale || 0), 0) + ordine.spedizione + ordine.dazi_tasse + ordine.altri_costi - ordine.sconti);
  ordine.totale_calcolato = atteso;
  if (ordine.totale == null) { avvisi.push('Non ho trovato il totale: ho usato la somma delle righe.'); ordine.totale = atteso; punti -= 0.2; }
  else if (Math.abs(atteso - ordine.totale) > (ordine.valuta === 'JPY' ? 1 : 0.02)) { avvisi.push(`I conti non tornano: righe + spedizione + dazi + altri costi − sconti = ${atteso}, ma il totale in fattura è ${ordine.totale}.`); punti -= 0.3; }
  if (!ordine.numero) { avvisi.push('Numero ordine non trovato.'); punti -= 0.1; }
  if (!ordine.data) { avvisi.push('Data non trovata.'); punti -= 0.1; }
  if (doc.tipo === 'ocr') {
    const conf = Math.min(...doc.pagine.map(p => p.confidenza ?? 100)) / 100;
    if (conf < 0.75) { punti -= 0.2; avvisi.push('Immagine poco leggibile: controlla bene i numeri.'); }
  }
  if (ordine.valuta === 'EUR') ordine.totale_eur = ordine.totale;
  ordine.confidenza = Math.max(0, Math.round(punti * 100) / 100);
  return ordine;
}

// Converte gli importi in euro. cambio = quante unità della valuta valgono 1 € (es. 1 € = 163,5 JPY),
// la stessa convenzione dell'archivio dell'app. Se pagatoEur è indicato (quanto hai pagato davvero),
// le righe vengono ripartite in proporzione su quel totale.
export function applicaCambio(ordine, cambio, pagatoEur = null) {
  ordine.cambio_eur = cambio;
  for (const r of ordine.righe) r.totale_eur = r.totale == null ? null : r2(r.totale / cambio);
  ordine.totale_eur = ordine.totale == null ? null : r2(ordine.totale / cambio);
  if (pagatoEur && ordine.totale_eur) {
    const k = pagatoEur / ordine.totale_eur;
    for (const r of ordine.righe) if (r.totale_eur != null) r.totale_eur = r2(r.totale_eur * k);
    ordine.totale_eur = r2(pagatoEur);
  }
  return ordine;
}
