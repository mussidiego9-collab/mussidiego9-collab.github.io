// Barbatos Atelier — pagina Fatture: cartella → lettura → conferma → salvataggio.
import '../cloud.js';            // versione online (telefono): login e dati nel cloud; sul PC non fa nulla
import { estraiDocumento } from './estrai.mjs';
import { leggiFattura, applicaCambio, categoria, marca, classifica, datiKit } from './parser.mjs';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r2 = n => Math.round(n * 100) / 100;
const CATEGORIE = ['Panel liner', 'Marker', 'Top coat', 'Colla', 'Decal', 'Attrezzi', 'Pennelli', 'Diluente', 'Levigatura', 'Consumabili'];
const TIPI = { kit: 'Kit', materiale: 'Materiale', altro: 'Altro' };

let stato = { cartella: '', esiste: false, files: [] };
const letture = new Map(); // nome file → ordine letto (per non rileggere)
let coda = [];             // file da rivedere uno dopo l'altro ("Leggi le nuove")

function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), ms);
}
const fmt = (n, valuta = 'EUR') => n == null || isNaN(n) ? '—'
  : new Intl.NumberFormat('it-IT', { style: 'currency', currency: valuta, maximumFractionDigits: valuta === 'JPY' ? 0 : 2 }).format(n);
const quando = iso => new Date(iso).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' });

async function api(url, opt = {}) {
  const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opt, body: opt.body && typeof opt.body !== 'string' && !(opt.body instanceof Blob) ? JSON.stringify(opt.body) : opt.body });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.errore || `Errore ${r.status}`); e.status = r.status; throw e; }
  return j;
}

// ---------- elenco ----------

async function carica() {
  try { stato = await api('/api/inbox'); }
  catch (e) { $('#lista').innerHTML = `<div class="empty">Non riesco a leggere la cartella: ${esc(e.message)}</div>`; return; }
  disegnaCartella(); disegnaLista();
}

function disegnaCartella() {
  if (stato.online) { // versione online: niente cartella, le fatture si caricano col pulsante (anche foto dal telefono)
    $('#cartella').innerHTML = `<div class="k">Fatture caricate nell'app</div><div class="muted small">Dal telefono premi "scegli un file": puoi anche fotografare la ricevuta.</div>`;
    return;
  }
  $('#cartella').innerHTML = `
    <div class="row between">
      <div><div class="k">Cartella fatture</div><div class="mono path">${esc(stato.cartella)}</div></div>
      <button class="btn small" id="cambia">Cambia cartella</button>
    </div>
    ${stato.esiste ? '' : `<div class="note ipotesi">Non trovo questa cartella. Crea sul Desktop una cartella chiamata <b>FATTURE GUNPLA</b>, oppure indica dove tieni le fatture con "Cambia cartella".</div>`}
    <form id="form-cartella" class="row" hidden>
      <input class="inl wide" name="c" placeholder="Es. C:\\Users\\tuonome\\Desktop\\FATTURE GUNPLA" value="${esc(stato.cartella)}">
      <button class="btn small pri">Usa questa</button>
      <span class="muted small">Suggerimento: in Esplora file clicca sulla barra in alto, copia il percorso e incollalo qui.</span>
    </form>`;
  $('#cambia').onclick = () => { $('#form-cartella').hidden = false; $('#form-cartella input').select(); };
  $('#form-cartella').onsubmit = async ev => {
    ev.preventDefault();
    try { await api('/api/inbox/cartella', { method: 'POST', body: { cartella: ev.target.c.value } }); toast('Cartella aggiornata'); carica(); }
    catch (e) { toast(e.message, 4000); }
  };
}

function etichetta(f) {
  const i = f.importato;
  if (!i) return letture.has(f.nome) ? '<span class="pill">Letta, da salvare</span>' : '<span class="pill nuova">Nuova</span>';
  if (i.esito === 'importato') return '<span class="pill ok">Salvata</span>';
  if (i.esito === 'gia_presente') return '<span class="pill ok">Già nell\'archivio</span>';
  return '<span class="pill">Ignorata</span>';
}

function disegnaLista() {
  const L = $('#lista');
  if (!stato.esiste) { L.innerHTML = ''; return; }
  if (!stato.files.length) { L.innerHTML = '<div class="empty">La cartella è vuota. Mettici dentro PDF o immagini delle tue ricevute.</div>'; return; }
  L.innerHTML = `<div class="panel"><table class="table files">
    <thead><tr><th>File</th><th>Aggiunto</th><th>Stato</th><th></th></tr></thead><tbody>
    ${stato.files.map((f, i) => `<tr>
      <td><span class="ico">${/\.pdf$/i.test(f.nome) ? 'PDF' : 'IMG'}</span> ${esc(f.nome)}</td>
      <td class="muted">${quando(f.modificato)}</td>
      <td>${etichetta(f)}</td>
      <td class="n"><button class="btn small" data-i="${i}">${f.importato ? 'Rileggi' : 'Leggi e controlla'}</button></td>
    </tr>`).join('')}</tbody></table></div>`;
  L.querySelectorAll('button[data-i]').forEach(b => b.onclick = () => { coda = []; apri(stato.files[+b.dataset.i]); });
}

// ---------- lettura ----------

async function leggi(f, avanz) {
  if (letture.has(f.nome)) return letture.get(f.nome);
  const blob = f.blob || await fetch(`/api/inbox/file?nome=${encodeURIComponent(f.nome)}`).then(r => { if (!r.ok) throw new Error('File non trovato'); return r.blob(); });
  f.blob = blob;
  const doc = await estraiDocumento(blob, f.nome, avanz);
  const ordine = leggiFattura(doc, { nomeFile: f.nome.split('/').pop(), oggi: new Date() });
  // Già nell'archivio?
  if (ordine.negozio && ordine.numero) {
    try {
      const esistenti = await api(`/api/ordini?negozio=${encodeURIComponent(ordine.negozio)}&numero=${encodeURIComponent(ordine.numero)}`);
      if (esistenti.length) ordine.gia_presente = esistenti[0].id;
    } catch { /* l'archivio risponderà comunque con un doppione al salvataggio */ }
  }
  if (ordine.valuta !== 'EUR' && ordine.data) {
    const c = await cambioDelGiorno(ordine.valuta, ordine.data);
    if (c) { applicaCambio(ordine, c.valore); ordine.cambio_fonte = c.fonte; }
  }
  letture.set(f.nome, ordine);
  return ordine;
}

// Cambio ufficiale BCE del giorno (servizio gratuito Frankfurter). Restituisce quante unità valgono 1 €.
async function cambioDelGiorno(valuta, data) {
  const urls = [`https://api.frankfurter.dev/v1/${data}?base=EUR&symbols=${valuta}`, `https://api.frankfurter.app/${data}?from=EUR&to=${valuta}`];
  for (const u of urls) {
    try {
      const j = await fetch(u).then(r => r.ok ? r.json() : null);
      if (j?.rates?.[valuta]) return { valore: j.rates[valuta], fonte: `cambio BCE del ${new Date(j.date).toLocaleDateString('it-IT')}` };
    } catch { /* offline: il cambio si inserisce a mano */ }
  }
  return null;
}

// ---------- revisione ----------

async function apri(f) {
  const R = $('#revisione');
  R.hidden = false;
  R.innerHTML = `<div class="sheet wide"><div class="rev-top"><h2 style="margin:0">${esc(f.nome)}</h2><button class="btn small" id="chiudi">Chiudi ✕</button></div><div class="leggendo"><div class="spin"></div><span id="avanz">Apro il file…</span></div></div>`;
  $('#chiudi').onclick = chiudi;
  try {
    const ordine = await leggi(f, msg => { const a = $('#avanz'); if (a) a.textContent = msg; });
    disegnaRevisione(f, ordine);
  } catch (e) {
    R.querySelector('.leggendo').innerHTML = `<div class="note ipotesi">Non sono riuscito a leggere il file: ${esc(e.message)}</div>`;
  }
}

function chiudi() { $('#revisione').hidden = true; $('#revisione').innerHTML = ''; disegnaLista(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#revisione').hidden) chiudi(); });

function anteprima(f) {
  const url = f.blob ? URL.createObjectURL(f.blob) : `/api/inbox/file?nome=${encodeURIComponent(f.nome)}`;
  return /\.pdf$/i.test(f.nome) ? `<iframe src="${url}#view=FitH" title="Anteprima"></iframe>` : `<img src="${url}" alt="Anteprima fattura">`;
}

function disegnaRevisione(f, o) {
  const R = $('#revisione');
  const val = o.valuta;
  const conf = o.confidenza >= 0.9 ? ['ok', 'Lettura sicura'] : o.confidenza >= 0.6 ? ['', 'Controlla i punti segnati'] : ['arrivo', 'Lettura incerta: controlla tutto'];
  R.innerHTML = `<div class="sheet wide">
    <div class="rev-top"><div class="row"><span class="pill ${conf[0]}">${conf[1]}</span><span class="muted small">${o.lettura === 'ocr' ? 'letta dall\'immagine (OCR)' : 'letta dal testo del PDF'}</span>${coda.length ? `<span class="muted small">· ancora ${coda.length} in coda</span>` : ''}</div>
    <button class="btn small" id="chiudi">Chiudi ✕</button></div>
    <h2 style="margin-top:10px">Controlla e salva</h2>
    ${o.gia_presente ? `<div class="note">Questo ordine <b>è già nell'archivio</b>. Puoi segnarlo come già presente, così non te lo ripropongo.</div>` : ''}
    ${o.avvisi.length ? `<div class="note ipotesi"><b>Da controllare</b><ul>${o.avvisi.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>` : ''}
    <div class="rev-grid">
      <div class="anteprima">${anteprima(f)}</div>
      <div>
        <div class="form">
          <label>Negozio<input name="negozio" list="negozi" value="${esc(o.negozio || '')}" placeholder="Nome del negozio"></label>
          <label>Numero ordine<input name="numero" value="${esc(o.numero || '')}"></label>
          <label>Data<input name="data" type="date" value="${esc(o.data || '')}"></label>
          <label>Stato<select name="stato"><option value="consegnato">Arrivato</option><option value="in_arrivo">In arrivo</option></select></label>
          <label class="arrivo">Arrivo previsto<input name="arrivo_previsto" type="date" value="${esc(o.arrivo_previsto || '')}"></label>
          <label>Valuta<select name="valuta">${['EUR', 'JPY', 'USD', 'GBP', 'CNY', 'HKD', 'PLN'].map(v => `<option ${v === val ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        </div>
        <div class="cambio panel" ${val === 'EUR' ? 'hidden' : ''}>
          <div class="row"><span>1 € =</span><input class="inl" name="cambio" type="number" step="0.0001" value="${o.cambio_eur ?? ''}"><b class="cod-val">${esc(val)}</b>
          <span class="muted small" id="fonte-cambio">${esc(o.cambio_fonte || 'scrivi il cambio (es. per lo yen circa 160–185)')}</span></div>
          <div class="row"><span>Hai pagato in tutto</span><input class="inl" name="pagato" type="number" step="0.01" placeholder="€"><span class="muted small">€ (facoltativo: dall'estratto conto, include commissioni e cambio della carta)</span></div>
        </div>
      </div>
    </div>

    <h2>Articoli</h2>
    <div class="righe-wrap"><table class="table righe">
      <thead><tr><th>Tipo</th><th>Codice</th><th>Descrizione</th><th>Marca</th><th>Categoria</th><th class="n">Q.tà</th><th class="n">Prezzo</th><th class="n">Totale</th><th></th></tr></thead>
      <tbody></tbody></table></div>
    <button class="btn small" id="aggiungi">+ Aggiungi riga</button>

    <h2>Costi extra e totale</h2>
    <div class="costi">
      <label>Spedizione<input name="spedizione" type="number" step="0.01" value="${o.spedizione}"></label>
      <label>Dazi e IVA import<input name="dazi_tasse" type="number" step="0.01" value="${o.dazi_tasse}"></label>
      <label>Altri costi <small>(commissioni, sdoganamento)</small><input name="altri_costi" type="number" step="0.01" value="${o.altri_costi}"></label>
      <label>Sconti<input name="sconti" type="number" step="0.01" value="${o.sconti}"></label>
      <label class="tot">Totale fattura<input name="totale" type="number" step="0.01" value="${o.totale ?? ''}"></label>
    </div>
    <label class="note-lbl">Note<textarea name="note" rows="2" placeholder="Es. kit regalo, ordine diviso in due pacchi…">${esc(o.note || '')}</textarea></label>

    <div class="barra">
      <div id="conti"></div>
      <div class="row">
        ${o.gia_presente ? '<button class="btn" id="gia">Segna come già presente</button>' : ''}
        <button class="btn" id="salta">${coda.length ? 'Salta' : 'Annulla'}</button>
        <button class="btn pri" id="salva">Salva nell'Atelier</button>
      </div>
    </div>
    <datalist id="negozi">${['1001hobbies', 'Dominiox', 'Super-Hobby', 'Zeonmarket', 'Gundamaker', 'ZenMarket'].map(n => `<option>${n}</option>`).join('')}</datalist>
  </div>`;

  const F = n => R.querySelector(`[name="${n}"]`);
  F('stato').value = o.stato || 'consegnato';
  const aggiornaArrivo = () => { R.querySelector('label.arrivo').style.visibility = F('stato').value === 'in_arrivo' ? 'visible' : 'hidden'; };
  F('stato').onchange = aggiornaArrivo; aggiornaArrivo();

  const tbody = R.querySelector('table.righe tbody');
  const rigaHtml = (r, i) => `<tr data-i="${i}" class="${r.da_controllare ? 'dubbio' : ''}">
    <td><select data-k="tipo">${Object.entries(TIPI).map(([k, v]) => `<option value="${k}" ${r.tipo === k ? 'selected' : ''}>${v}</option>`).join('')}</select></td>
    <td><input data-k="codice" value="${esc(r.codice || '')}" class="cod"></td>
    <td><input data-k="descrizione" value="${esc(r.descrizione)}" class="desc">${r.descrizione_originale ? `<div class="muted small">In fattura: ${esc(r.descrizione_originale)}</div>` : ''}</td>
    <td><input data-k="marca" value="${esc(r.marca || '')}" class="marca"></td>
    <td><select data-k="categoria" ${r.tipo !== 'materiale' ? 'disabled' : ''}><option value="">—</option>${CATEGORIE.map(c => `<option ${r.categoria === c ? 'selected' : ''}>${c}</option>`).join('')}</select></td>
    <td class="n"><input data-k="qta" type="number" min="1" step="1" value="${r.qta}" class="num q"></td>
    <td class="n"><input data-k="prezzo_unit" type="number" step="0.01" value="${r.prezzo_unit ?? ''}" class="num"></td>
    <td class="n"><input data-k="totale" type="number" step="0.01" value="${r.totale ?? ''}" class="num"></td>
    <td><button class="btn small danger" data-del title="Togli riga">✕</button></td></tr>`;
  const disegnaRighe = () => { tbody.innerHTML = o.righe.map(rigaHtml).join(''); };
  disegnaRighe();

  tbody.addEventListener('input', e => {
    const tr = e.target.closest('tr'), r = o.righe[+tr.dataset.i], k = e.target.dataset.k;
    if (!k) return;
    r[k] = e.target.type === 'number' ? (e.target.value === '' ? null : +e.target.value) : e.target.value;
    if (k === 'qta' || k === 'prezzo_unit') { r.totale = r2((r.qta || 0) * (r.prezzo_unit || 0)); tr.querySelector('[data-k="totale"]').value = r.totale; }
    if (k === 'descrizione' && !r.marca_toccata) { const m = marca(`${r.codice || ''} ${r.descrizione}`); if (m) { r.marca = m; tr.querySelector('[data-k="marca"]').value = m; } }
    if (k === 'marca') r.marca_toccata = true;
    // riga scritta a mano: capisco da solo se è un kit o un materiale (e di che tipo), finché non lo scegli tu
    if (k === 'descrizione' && !r.tipo_toccato) {
      const t = classifica(`${r.codice || ''} ${r.descrizione}`), sel = tr.querySelector('[data-k="tipo"]'), cs = tr.querySelector('[data-k="categoria"]');
      r.tipo = t; if (sel) sel.value = t;
      if (t === 'kit') { Object.assign(r, datiKit(r.descrizione)); r.categoria = null; } else r.categoria = categoria(r.descrizione) || 'Consumabili';
      if (cs) { cs.disabled = t !== 'materiale'; cs.value = r.categoria || ''; }
    }
    if (k === 'categoria') r.categoria_toccata = true;
    tr.classList.remove('dubbio');
    conti();
  });
  tbody.addEventListener('change', e => {
    const tr = e.target.closest('tr'), r = o.righe[+tr.dataset.i];
    if (e.target.dataset.k === 'tipo') {
      r.tipo_toccato = true; if (r.tipo === 'kit') Object.assign(r, datiKit(r.descrizione || ''));
      r.categoria = r.tipo === 'materiale' ? (r.categoria || categoria(r.descrizione)) : null;
      disegnaRighe(); conti();
    }
  });
  tbody.addEventListener('click', e => {
    if (!e.target.closest('[data-del]')) return;
    o.righe.splice(+e.target.closest('tr').dataset.i, 1); disegnaRighe(); conti();
  });
  $('#aggiungi').onclick = () => {
    o.righe.push({ codice: '', descrizione: '', marca: '', tipo: 'materiale', categoria: 'Consumabili', qta: 1, prezzo_unit: 0, totale: 0 });
    disegnaRighe(); tbody.lastElementChild.querySelector('.desc').focus();
  };

  // Controllo dei conti in tempo reale
  const numero = n => +F(n).value || 0;
  function conti() {
    const valuta = F('valuta').value;
    const articoli = r2(o.righe.reduce((a, r) => a + (+r.totale || 0), 0));
    const calcolato = r2(articoli + numero('spedizione') + numero('dazi_tasse') + numero('altri_costi') - numero('sconti'));
    const tot = F('totale').value === '' ? null : +F('totale').value;
    const diff = tot == null ? 0 : r2(tot - calcolato);
    const toll = valuta === 'JPY' ? 1 : 0.02;
    const cambio = valuta === 'EUR' ? 1 : +F('cambio').value;
    const pagato = valuta === 'EUR' ? null : +F('pagato').value || null;
    const inEuro = pagato || (cambio && tot != null ? r2(tot / cambio) : null);
    $('#conti').innerHTML = `
      <span>Articoli <b>${fmt(articoli, valuta)}</b></span>
      <span>+ extra <b>${fmt(calcolato - articoli, valuta)}</b></span>
      <span>= <b>${fmt(calcolato, valuta)}</b></span>
      ${Math.abs(diff) <= toll ? '<span class="ok">✓ i conti tornano</span>' : senzaPrezzo().length && diff > 0
        ? `<span class="warn">Mancano i prezzi di ${senzaPrezzo().length === 1 ? '1 articolo' : senzaPrezzo().length + ' articoli'} (${fmt(diff, valuta)})</span><button type="button" class="btn small pri" id="dividi">Dividi il totale</button>`
        : `<span class="warn">⚠ differenza di ${fmt(diff, valuta)} col totale in fattura</span>`}
      ${valuta !== 'EUR' ? `<span>≈ <b>${inEuro ? fmt(inEuro) : '— scrivi il cambio'}</b>${pagato ? ' (pagato)' : ''}</span>` : ''}`;
    return { diff, toll, cambio, pagato };
  }
  // Scontrino del negozio (o ricevuta del POS) senza prezzi per articolo: divido quello che manca tra le righe senza prezzo,
  // pesando i kit più dei materiali (un HG costa molto più di un pennarello). Restano stime che puoi correggere.
  function senzaPrezzo() { return o.righe.filter(r => !(+r.totale > 0)); }
  const PESO_KIT = { HG: 6, HGUC: 6, HGIBO: 6, EG: 3, SD: 3, RG: 8, MG: 12, MGSD: 10, MGEX: 25, PG: 30, 'RE/100': 12 };
  function dividiTotale() {
    const vuote = senzaPrezzo(); if (!vuote.length) return 0;
    const tot = +F('totale').value || 0, gia = o.righe.reduce((a, r) => a + (+r.totale || 0), 0);
    const resto = r2(tot - gia - numero('spedizione') - numero('dazi_tasse') - numero('altri_costi') + numero('sconti')); if (!(resto > 0)) return 0;
    const peso = r => (r.qta || 1) * (r.tipo === 'kit' ? (PESO_KIT[r.grado || datiKit(r.descrizione || '').grado] || 6) : 1);
    const somma = vuote.reduce((a, r) => a + peso(r), 0); let usato = 0;
    vuote.forEach((r, i) => { r.totale = i === vuote.length - 1 ? r2(resto - usato) : r2(resto * peso(r) / somma); usato = r2(usato + r.totale); r.prezzo_unit = r2(r.totale / (r.qta || 1)); });
    disegnaRighe(); conti(); return vuote.length;
  }
  $('#conti').addEventListener('click', e => { if (e.target.id === 'dividi' && dividiTotale()) toast('Totale diviso tra gli articoli (stima): correggi i prezzi se li sai', 4000); });
  R.querySelector('.costi').addEventListener('input', conti);
  F('cambio').addEventListener('input', conti); F('pagato').addEventListener('input', conti);
  F('valuta').addEventListener('change', async () => {
    const v = F('valuta').value;
    R.querySelector('.cambio').hidden = v === 'EUR';
    R.querySelector('.cod-val').textContent = v;
    if (v !== 'EUR' && !F('cambio').value && F('data').value) {
      const c = await cambioDelGiorno(v, F('data').value);
      if (c) { F('cambio').value = c.valore; $('#fonte-cambio').textContent = c.fonte; }
    }
    conti();
  });
  conti();

  $('#chiudi').onclick = chiudi;
  $('#salta').onclick = () => prossimo();
  if ($('#gia')) $('#gia').onclick = async () => { await segna(f, 'gia_presente', o.gia_presente); toast('Segnata come già presente'); prossimo(); };

  $('#salva').onclick = async () => {
    if (senzaPrezzo().length && conti().diff > conti().toll && dividiTotale()) toast('Ho diviso il totale tra gli articoli senza prezzo (stima)', 3500);
    const { diff, toll, cambio, pagato } = conti();
    const valuta = F('valuta').value;
    if (!F('negozio').value.trim()) return toast('Scrivi il nome del negozio', 3500);
    if (!o.righe.length) return toast('Serve almeno un articolo', 3500);
    if (o.righe.some(r => !String(r.descrizione).trim())) return toast('C\'è una riga senza descrizione', 3500);
    if (valuta !== 'EUR' && !cambio) return toast('Scrivi il cambio della valuta', 3500);
    if (Math.abs(diff) > toll && !confirm('I conti non tornano col totale in fattura. Salvo lo stesso?')) return;
    const fin = {
      ...o,
      file: f.nome, negozio: F('negozio').value.trim(), numero: F('numero').value.trim() || null, data: F('data').value || null,
      stato: F('stato').value, arrivo_previsto: F('stato').value === 'in_arrivo' ? (F('arrivo_previsto').value || null) : null,
      valuta, spedizione: numero('spedizione'), dazi_tasse: numero('dazi_tasse'), altri_costi: numero('altri_costi'), sconti: numero('sconti'),
      totale: F('totale').value === '' ? null : +F('totale').value, note: F('note').value.trim(),
      righe: o.righe.map(({ da_controllare, marca_toccata, tipo_toccato, categoria_toccata, ...r }) => ({ ...r, categoria: r.tipo === 'materiale' ? (r.categoria || 'Consumabili') : null })),
    };
    if (fin.totale == null) fin.totale = r2(fin.righe.reduce((a, r) => a + (+r.totale || 0), 0) + fin.spedizione + fin.dazi_tasse + fin.altri_costi - fin.sconti);
    applicaCambio(fin, valuta === 'EUR' ? 1 : cambio, pagato);
    if (pagato) fin.note = [fin.note, `Pagato in tutto ${fmt(pagato)} (fattura ${fmt(fin.totale, valuta)}).`].filter(Boolean).join(' ');
    delete fin.avvisi; delete fin.gia_presente; delete fin.totale_calcolato; delete fin.cambio_fonte;
    const btn = $('#salva'); btn.disabled = true; btn.textContent = 'Salvo…';
    try {
      const res = await api('/api/import', { method: 'POST', body: fin });
      await segna(f, 'importato', res.ordine?.id);
      const k = res.creati?.kit?.length || 0, p = res.creati?.prodotti?.length || 0;
      toast(`Salvato! ${k ? `${k} kit nell'Hangar` : ''}${k && p ? ', ' : ''}${p ? `${p} materiali nuovi` : ''}`.replace(/! $/, '!'), 3500);
      prossimo();
    } catch (e) {
      btn.disabled = false; btn.textContent = 'Salva nell\'Atelier';
      if (e.status === 409) {
        if (confirm(`${e.message}\nVuoi segnare questo file come già presente?`)) { await segna(f, 'gia_presente', null); prossimo(); }
      } else toast(e.message, 4500);
    }
  };
}

async function segna(f, esito, ordine_id) {
  if (f.locale) return;
  try { await api('/api/inbox/segna', { method: 'POST', body: { nome: f.nome, esito, ordine_id } }); } catch { /* non bloccante */ }
  f.importato = { esito, ordine_id };
}

async function prossimo() {
  const f = coda.shift();
  if (f) return apri(f);
  chiudi(); carica();
}

// ---------- pulsanti, trascinamento ----------

$('#aggiorna').onclick = () => { carica(); toast('Cartella ricontrollata'); };
$('#leggi-tutte').onclick = () => {
  coda = stato.files.filter(f => !f.importato);
  if (!coda.length) return toast('Nessuna fattura nuova: sono tutte già salvate.');
  prossimo();
};

async function caricaFile(files) {
  let ultimo = null;
  for (const file of files) {
    try {
      const r = await fetch(`/api/inbox/carica?nome=${encodeURIComponent(file.name)}`, { method: 'POST', body: file });
      const j = await r.json(); if (!r.ok) throw new Error(j.errore);
      ultimo = { nome: j.nome, blob: file, modificato: new Date().toISOString(), importato: null };
    } catch (e) {
      // Se non si può copiare nella cartella, la leggiamo lo stesso.
      ultimo = { nome: file.name, blob: file, locale: true, modificato: new Date().toISOString(), importato: null };
      toast(`Non ho potuto copiarla nella cartella (${e.message}), ma la leggo lo stesso.`, 4000);
    }
    coda.push(ultimo);
  }
  await carica();
  // ricollega il blob già in memoria al file elencato
  coda = coda.map(c => Object.assign(stato.files.find(f => f.nome === c.nome) || c, { blob: c.blob }));
  prossimo();
}
const drop = $('#drop');
['dragenter', 'dragover'].forEach(t => document.addEventListener(t, e => { e.preventDefault(); drop.classList.add('on'); }));
['dragleave', 'drop'].forEach(t => document.addEventListener(t, e => { e.preventDefault(); if (t === 'drop' || !e.relatedTarget) drop.classList.remove('on'); }));
document.addEventListener('drop', e => { const fs = [...e.dataTransfer.files]; if (fs.length) { coda = []; caricaFile(fs); } });
$('#scegli').onchange = e => { coda = []; caricaFile([...e.target.files]); e.target.value = ''; };

// Ricontrolla da sola la cartella quando torni sulla pagina.
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('#revisione').hidden) carica(); });
carica();

// Arrivo dal pulsante "+ → Carica una fattura": evidenzio dove toccare.
if (location.hash === '#carica') {
  const d = $('#drop'); d.scrollIntoView({ block: 'center' }); d.classList.add('on');
  setTimeout(() => d.classList.remove('on'), 2500);
}
// Indicatore di salvataggio in alto (versione online)
window.addEventListener('atelier-sync', e => {
  const l = document.querySelector('.top .live'), st = e.detail; if (!l) return;
  const s = !st.online ? 'off' : st.errore ? 'err' : st.pendente || st.inCorso ? 'wait' : '';
  l.className = 'live ' + s; l.innerHTML = `<i></i><span>${{ off: 'OFFLINE', err: 'ERRORE', wait: 'SINCRONIZZO' }[s] || 'SALVATO'}</span>`;
});
