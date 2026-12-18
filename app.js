// Barbatos Atelier — interfaccia. JavaScript semplice, nessuna libreria.
import { CLOUD, esci, statoRete } from './cloud.js';
import { COLORI, PRODOTTI, CASA, METODI, FASI, ANTIPANICO, FIGURE, consiglia, passi, giaMontato } from './guida.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = n => (+n || 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
const money = (n, v) => v === 'EUR' ? eur(n) : `${(+n).toLocaleString('it-IT')} ${v === 'JPY' ? '¥' : esc(v)}`;
const dataIt = d => d ? new Date(d + 'T12:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const APP_VER = '0.5.0';
const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const STATI = [
  { id: 'in_arrivo', nome: 'In arrivo', desc: 'Ordinato, non ancora a casa.' },
  { id: 'da_montare', nome: 'Da montare', desc: 'È a casa, scatola ancora chiusa.' },
  { id: 'in_montaggio', nome: 'In montaggio', desc: 'Stai tagliando e assemblando i pezzi.' },
  { id: 'montato', nome: 'Montato', desc: 'Tutto assemblato, senza dettagli extra.' },
  { id: 'panel_lining', nome: 'Panel lining', desc: 'Hai ripassato le linee incise con marker o liquido.' },
  { id: 'decal', nome: 'Decal', desc: 'Hai applicato gli adesivi/decalcomanie.' },
  { id: 'top_coat', nome: 'Top coat · Finito', desc: 'Spruzzata la vernice protettiva finale.' },
];
const statoIdx = id => STATI.findIndex(s => s.id === id);
const nomeStato = k => k.tipo === 'figure' ? (k.stato === 'in_arrivo' ? 'In arrivo' : 'In collezione') : STATI[statoIdx(k.stato)]?.nome;
const LIVELLI = [['pieno', 'Pieno'], ['meta', 'Metà'], ['basso', 'Quasi finito'], ['finito', 'Finito']];

let DB = null;
async function api(path, opts = {}) {
  const r = await fetch('/api/' + path, { headers: { 'Content-Type': 'application/json' }, ...opts, body: opts.body && JSON.stringify(opts.body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.errore || 'Errore ' + r.status);
  return j;
}
async function reload() { DB = await api('stato'); }
function toast(msg, big = false) {
  const t = $('#toast'); t.innerHTML = big ? `<small>SISTEMA</small>${esc(msg)}` : esc(msg); t.className = 'toast' + (big ? ' big' : ''); t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, big ? 3200 : 2200);
}
const negozio = id => DB.negozi.find(n => n.id === id) || { nome: id || '—' };
const ordineDi = k => DB.ordini.find(o => o.id === k.ordine_id);
const prezzoKit = k => { const r = DB.righe.find(r => r.kit_id === k.id); return r ? r.totale_eur / (r.qta || 1) : null; };
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const prodotto = cod => DB.prodotti.find(p => norm(p.codice) === norm(cod)) || DB.prodotti.find(p => p.id === 'p-' + String(cod).toLowerCase().replace(/[^a-z0-9]+/g, '-'));
function possesso(chiave) {
  const P = PRODOTTI[chiave]; if (!P) return { nome: chiave, ok: false };
  const p = P.dentro && prodotto(P.dentro);
  const finito = p && p.livello === 'finito';
  return { nome: P.nome, ok: !!p && !finito, finito, compra: P.compra || (finito ? 'Segnato come finito: da ricomprare.' : ''), arrivo: p && inArrivo(p) };
}
const inArrivo = p => { const rr = DB.righe.filter(r => r.prodotto_id === p.id); return rr.length > 0 && rr.every(r => DB.ordini.find(o => o.id === r.ordine_id)?.stato === 'in_arrivo'); };
const casaChip = c => `<span class="chip casa">⌂ ${esc(CASA[c] || c)}</span>`;
const chip = chiave => { const s = possesso(chiave);
  return `<span class="chip ${s.ok ? (s.arrivo ? 'wait' : 'ok') : 'no'}" title="${esc(s.compra || (s.arrivo ? 'Ce l\'hai, ma è ancora in arrivo' : 'Ce l\'hai'))}">${s.ok ? (s.arrivo ? '◷' : '✓') : '✕'} ${esc(s.nome)}</span>`; };

// Silhouette generica di un mecha (quando manca la foto)
const mechaSvg = () => `<svg class="mecha" viewBox="0 0 120 150" fill="none" stroke="#9a9a96" stroke-width="1.6" stroke-linejoin="round">
  <path d="M60 14 L44 4 L54 20 M60 14 L76 4 L66 20" stroke="#d8d8d4"/>
  <path d="M50 20 h20 l3 12 -13 6 -13 -6 z" fill="#2a2a2d"/><path d="M53 27 h14" stroke="#d8d8d4"/>
  <path d="M38 40 h44 l6 26 -14 8 h-28 l-14 -8 z" fill="#2a2a2d"/><path d="M52 48 h16 v12 h-16 z"/>
  <path d="M30 40 l-10 4 -4 30 8 26 8 -2 -4 -24 6 -26 z" fill="#2a2a2d"/><path d="M90 40 l10 4 4 30 -8 26 -8 -2 4 -24 -6 -26 z" fill="#2a2a2d"/>
  <path d="M48 76 h24 l2 10 h-28 z" fill="#2a2a2d"/>
  <path d="M46 86 l-6 30 4 26 h12 l2 -28 2 -28 z M74 86 l6 30 -4 26 h-12 l-2 -28 -2 -28 z" fill="#2a2a2d"/></svg>`;
const kitImg = k => k.immagine ? `<img src="${esc(k.immagine)}" alt="${esc(k.nome)}" loading="lazy">` : mechaSvg();
const titolo = (codice, a, b, sub) => `<div class="head"><div><div class="code">${codice}</div><h1><b>${a}</b>${b ? ' ' + b : ''}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div></div>`;
const tile = (k, v, small = '', fmt = '') => `<div class="tile brk"><div class="k">${k}</div><div class="v"><span class="count" data-to="${v}" data-fmt="${fmt}">${fmt === 'eur' ? eur(v) : v}</span>${small ? `<small>${small}</small>` : ''}</div></div>`;

// Avanzamento della guida di un kit (0-1)
function progresso(k) {
  if (k.tipo === 'figure') return null;
  const metodo = k.guida?.metodo || consiglia(k)?.metodo || 'marker';
  const tutti = passi(k, metodo); const fatti = new Set(k.guida?.fatti || []);
  return { fatti: tutti.filter(p => fatti.has(p.id)).length, totale: tutti.length };
}

// ---------- HANGAR ----------
function viewHangar() {
  const kits = [...DB.kit].sort((a, b) => (a.tipo === 'figure') - (b.tipo === 'figure') || statoIdx(b.stato) - statoIdx(a.stato));
  const veri = DB.kit.filter(k => k.tipo !== 'figure');
  const montati = veri.filter(k => statoIdx(k.stato) >= statoIdx('montato')).length;
  const arrivo = DB.kit.filter(k => k.stato === 'in_arrivo').length;
  const spesaKit = DB.righe.filter(r => r.tipo === 'kit').reduce((a, r) => a + r.totale_eur, 0);
  return `${titolo('SYS·01 / HANGAR', 'HANGAR', '', 'I tuoi kit e a che punto sei con ognuno. Clicca un kit per aprire la scheda, oppure la guida per montarlo.')}
  <div class="tiles">${tile('Unità nell\'hangar', DB.kit.length)}${tile('Kit montati', montati, `su ${veri.length}`)}${tile('In arrivo', arrivo)}${tile('Speso in kit e figure', spesaKit, '', 'eur')}</div>
  <h2>Unità registrate</h2>
  <div class="grid">${kits.map((k, n) => {
    const i = statoIdx(k.stato), o = ordineDi(k), pr = progresso(k);
    const badge = k.stato === 'in_arrivo'
      ? `<span class="badge arrivo">In arrivo${o?.arrivo_previsto ? ' · ' + dataIt(o.arrivo_previsto) : ''}</span>`
      : `<span class="badge">${esc(nomeStato(k))}</span>`;
    return `<article class="kit brk" data-kit="${esc(k.id)}" style="--i:${n}">
      <div class="img">${kitImg(k)}<span class="sweep"></span>${badge}${/^1\/\d+$/.test(k.scala || '') ? `<span class="badge r">${esc(k.scala)}</span>` : k.tipo === 'figure' ? '<span class="badge r">Figure</span>' : ''}
        <span class="unit">UNIT-${String(n + 1).padStart(2, '0')}</span></div>
      <div class="body"><div><div class="name">${esc(k.nome)}</div>
        <div class="meta">${esc([k.marca, k.linea].filter(Boolean).join(' · '))}</div></div>
        ${k.tipo === 'figure' ? `<div class="track-label"><span>Action figure già finita</span><span>◆</span></div>` : `
        <div class="track">${STATI.slice(2).map((s, j) => `<i class="${j + 2 <= i ? 'on' : ''}" style="--j:${j}" title="${esc(s.nome)}"></i>`).join('')}</div>
        <div class="track-label"><span>${esc(STATI[i]?.nome)}</span><span>${pr ? `step ${pr.fatti}/${pr.totale}` : ''}</span></div>`}
        <a class="btn small go" href="#/guida/${esc(k.id)}" data-stop>${k.tipo === 'figure' ? 'Consigli di cura' : 'Apri la guida'} →</a>
      </div></article>`;
  }).join('')}
  <article class="kit add brk" data-add="1"><div>＋ Aggiungi un kit a mano</div></article></div>`;
}

function openKit(id) {
  const k = DB.kit.find(x => x.id === id); if (!k) return;
  const o = ordineDi(k), i = statoIdx(k.stato), prezzo = prezzoKit(k);
  const f = (key, label, type = 'text', w = '') => `<label class="${w}">${label}<input name="${key}" type="${type}" value="${esc(k[key] ?? '')}"></label>`;
  const cerca = encodeURIComponent(`${k.marca || ''} ${k.nome} ${k.scala || ''}`.replace(/\(.*?\)/g, ''));
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button>
    <div class="code">SCHEDA UNITÀ</div><h1><b>${esc(k.nome)}</b></h1><div class="muted">${esc([k.marca, k.linea, k.scala].filter(Boolean).join(' · '))}</div>
    <div class="hero brk">${kitImg(k)}</div>
    <div class="row">
      <a class="btn pri" href="#/guida/${esc(k.id)}">${k.tipo === 'figure' ? 'Consigli di cura' : 'Apri la guida di montaggio'} →</a>
      ${o ? `<span class="muted">Da <b>${esc(negozio(o.negozio_id).nome)}</b> il ${dataIt(o.data)}${prezzo != null ? ' · ' + eur(prezzo) : ''}</span>` : ''}</div>
    <h2>Foto</h2>
    <div class="row"><label class="btn small">📷 Carica una tua foto<input type="file" accept="image/*" hidden data-foto="${esc(k.id)}"></label>
      <a class="btn small" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${cerca}">🔍 Cerca online</a></div>
    <form class="row" id="imgform" style="margin-top:8px"><input class="inl wide" name="url" placeholder="…oppure incolla il link di un'immagine o della pagina del negozio" value=""><button class="btn small">Scarica</button></form>
    ${k.tipo === 'figure' ? '' : `<h2>Stato</h2>
    <div class="steps">${STATI.map((s, j) => `<button class="step ${j < i ? 'done' : ''} ${j === i ? 'cur' : ''}" data-stato="${s.id}">
      <span class="dot">${j < i ? '✓' : j + 1}</span><span>${esc(s.nome)}<small>${esc(s.desc)}</small></span></button>`).join('')}</div>`}
    <h2>Scheda tecnica</h2>
    <form class="form" id="kitform">
      ${f('nome', 'Nome', 'text', 'w')}${f('marca', 'Marca')}${f('linea', 'Linea / grado')}${f('scala', 'Scala')}${f('serie', 'Serie')}
      ${f('materiale', 'Plastica / materiali', 'text', 'w')}${f('pezzi', 'Numero pezzi', 'number')}${f('runner', 'Numero runner', 'number')}
      ${f('colori', 'Colori principali', 'text', 'w')}
      <label>Tipo<select name="tipo"><option value="kit" ${k.tipo !== 'figure' ? 'selected' : ''}>Kit da montare</option><option value="figure" ${k.tipo === 'figure' ? 'selected' : ''}>Action figure già finita</option></select></label>
      <label class="w">Note<textarea name="note">${esc(k.note)}</textarea></label>
      <div class="row w"><button class="btn pri">Salva scheda</button><span style="flex:1"></span><button type="button" class="btn small danger" data-delkit>Elimina</button></div>
    </form>`);
  const d = $('#drawer');
  $$('[data-stato]', d).forEach(b => b.onclick = async () => {
    await api('kit/' + k.id, { method: 'PATCH', body: { stato: b.dataset.stato } }); await reload(); render(false); openKit(k.id); toast('Stato aggiornato');
  });
  $('#kitform', d).onsubmit = async e => {
    e.preventDefault(); const body = Object.fromEntries(new FormData(e.target));
    ['pezzi', 'runner'].forEach(n => body[n] = body[n] === '' ? null : +body[n]);
    await api('kit/' + k.id, { method: 'PATCH', body }); await reload(); render(false); openKit(k.id); toast('Scheda salvata');
  };
  $('#imgform', d).onsubmit = async e => {
    e.preventDefault(); const url = e.target.url.value.trim(); if (!url) return;
    toast('Scarico la foto…');
    try { await api(`kit/${k.id}/immagine-url`, { method: 'POST', body: { url } }); await reload(); render(false); openKit(k.id); toast('Foto salvata'); }
    catch (err) { toast(err.message); }
  };
  $('[data-delkit]', d).onclick = async () => {
    if (!confirm(`Eliminare "${k.nome}" dall'hangar? L'ordine resta nelle spese.`)) return;
    await api('kit/' + k.id, { method: 'DELETE' }); await reload(); closeDrawer(); render(); toast('Kit eliminato');
  };
  $('[data-foto]', d).onchange = e => uploadFoto(k.id, e.target.files[0]);
}

async function uploadFoto(id, file) {
  if (!file) return;
  const img = await createImageBitmap(file); const s = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * s), height: Math.round(img.height * s) });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  await api(`kit/${id}/immagine`, { method: 'POST', body: { dataUrl: c.toDataURL('image/jpeg', .88) } });
  await reload(); render(false); openKit(id); toast('Foto salvata');
}

function openNuovoKit() {
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">NUOVA UNITÀ</div><h1><b>Nuovo kit</b></h1>
    <p class="sub">Per kit regalati o comprati senza fattura. Quelli con fattura arrivano da soli quando la importi.</p>
    <form class="form" id="newkit">
      <label class="w">Nome *<input name="nome" required placeholder="Es. Gundam Aerial"></label>
      <label>Marca<input name="marca" placeholder="Bandai, In Era+, ..."></label><label>Linea / grado<input name="linea" placeholder="HG, MG, RG, ..."></label>
      <label>Scala<input name="scala" placeholder="1/144"></label>
      <label>Stato<select name="stato">${STATI.map(s => `<option value="${s.id}" ${s.id === 'da_montare' ? 'selected' : ''}>${s.nome}</option>`).join('')}</select></label>
      <label class="w">Plastica<input name="materiale" placeholder="PS (polistirene), ABS…"></label>
      <div class="row w"><button class="btn pri">Aggiungi all'hangar</button></div></form>`);
  $('#newkit').onsubmit = async e => {
    e.preventDefault(); const k = await api('kit', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
    await reload(); render(false); openKit(k.id); toast('Kit aggiunto');
  };
}

function openNuovoProdotto() {
  const cats = [...new Set(DB.prodotti.map(p => p.categoria).concat(['Attrezzi', 'Marker', 'Panel liner', 'Top coat', 'Colla', 'Decal', 'Pennelli', 'Diluente', 'Levigatura', 'Consumabili']))].filter(c => c !== 'Set').sort();
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">ARSENALE</div><h1><b>Nuovo materiale</b></h1>
    <p class="sub">Per materiali o attrezzi che hai già ma senza fattura. Non entrano nelle spese.</p>
    <form class="form" id="newprod">
      <label class="w">Nome *<input name="nome" required placeholder="Es. Tronchesina God Hand"></label>
      <label>Codice<input name="codice" placeholder="Se c'è sulla confezione"></label><label>Marca<input name="marca"></label>
      <label>Categoria<select name="categoria">${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
      <label>Quantità<input name="qta_totale" type="number" min="1" value="1"></label>
      <label class="w">Note<input name="note" placeholder="Es. contenuto della confezione"></label>
      <div class="row w"><button class="btn pri">Aggiungi</button></div></form>`);
  $('#newprod').onsubmit = async e => {
    e.preventDefault(); const b = Object.fromEntries(new FormData(e.target)); b.qta_totale = +b.qta_totale || 1;
    await api('prodotti', { method: 'POST', body: b }); await reload(); closeDrawer(); render(false); toast('Materiale aggiunto');
  };
}

async function openTelefono() {
  if (CLOUD) {
    const st = statoRete();
    openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">APP</div><h1><b>Installa e account</b></h1>
      <h2>Installa sul telefono (Android)</h2>
      ${installa ? `<button class="btn pri" data-installa>📲 Installa Barbatos Atelier</button>` : `<ol class="howto"><li>Apri questa pagina con <b>Chrome</b>.</li><li>Tocca i tre puntini in alto a destra.</li><li>Scegli <b>"Installa app"</b> (o "Aggiungi a schermata Home").</li></ol>`}
      <div class="note">Una volta installata si apre come un'app e funziona anche senza internet: le modifiche si salvano sul telefono e vanno nel cloud appena torni online.</div>
      <h2>Account</h2><p class="lead">Collegato come <b>${esc(st.utente || '—')}</b>.</p>
      <div class="row"><label class="btn small">⬆ Importa i dati dal PC (atelier.json)<input type="file" accept=".json,application/json" hidden data-archivio></label>
        <a class="btn small" href="#" data-esporta>⬇ Scarica una copia dei dati</a><button class="btn small danger" data-esci>Esci</button></div>
      <div class="note">"Importa" sostituisce i dati di questa app con quelli del file <b>data\\atelier.json</b> che trovi nella cartella Barbatos Atelier sul Desktop.</div>`);
    return;
  }
  const r = await api('rete').catch(() => ({ telefono: false, indirizzi: [] }));
  const qui = !['localhost', '127.0.0.1'].includes(location.hostname);
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">COLLEGAMENTO</div><h1><b>Dal telefono</b></h1>
    ${qui ? '<p class="lead">Sei già collegato dal telefono. 👍</p>' : ''}
    <h2>App online (consigliata)</h2>
    <p class="lead">L'app online si installa sul telefono e funziona ovunque. Per portarci i tuoi dati scarica questo file e poi importalo nell'app online (menu 📱 → Importa).</p>
    <p>Indirizzo dell'app online: <a href="https://mussidiego9-collab.github.io" target="_blank" rel="noopener"><b>mussidiego9-collab.github.io</b></a></p>
    <a class="btn pri" href="/api/stato" download="atelier.json">⬇ Scarica i miei dati (atelier.json)</a>
    <h2>Solo Wi-Fi di casa</h2>
    ${r.telefono ? `<p class="lead">Apri questo indirizzo sul telefono (stesso Wi-Fi, PC acceso):</p>${r.indirizzi.map(a => `<div class="addr mono">${esc(a)}</div>`).join('')}`
    : `<ol class="howto"><li>Chiudi la finestra nera dell'app.</li><li>Fai doppio clic su <b>avvia-telefono.bat</b>.</li><li>Se Windows chiede il permesso del firewall: <b>"Reti private"</b> → <b>Consenti</b>.</li><li>Riapri questa finestra per vedere l'indirizzo.</li></ol>`}`);
}

// ---------- GUIDA ----------
function viewGuidaIndice() {
  return `${titolo('SYS·02 / GUIDA', 'GUIDA', 'DI MONTAGGIO', 'Scegli un kit: ti accompagno dal taglio dei pezzi al top coat, con i colori giusti per ogni parte.')}
  <div class="grid">${DB.kit.map((k, n) => { const pr = progresso(k);
    return `<a class="kit brk" href="#/guida/${esc(k.id)}" style="--i:${n}"><div class="img">${kitImg(k)}<span class="sweep"></span><span class="badge">${esc(nomeStato(k))}</span></div>
      <div class="body"><div class="name">${esc(k.nome)}</div>
      ${pr ? `<div class="bigbar"><i style="width:${pr.fatti / pr.totale * 100}%"></i></div><div class="track-label"><span>${pr.fatti} step fatti su ${pr.totale}</span><span>${Math.round(pr.fatti / pr.totale * 100)}%</span></div>` : '<div class="meta">Action figure: solo consigli di cura</div>'}</div></a>`; }).join('')}</div>`;
}

let TAB = 'metodo';
function viewGuida(id) {
  const k = DB.kit.find(x => x.id === id);
  if (!k) return `<div class="empty">Kit non trovato. <a href="#/guida">Torna alla guida</a></div>`;
  const head = (extra = '') => `<a class="back" href="#/guida">← Tutti i kit</a>
    <section class="gh brk"><div class="gh-img">${kitImg(k)}<span class="sweep"></span></div>
      <div class="gh-info"><div class="code">GUIDA · ${esc((k.linea || k.tipo || '').toUpperCase())}</div><h1><b>${esc(k.nome)}</b></h1>
      <div class="specs">${[['Scala', k.scala], ['Plastica', k.materiale], ['Pezzi', k.pezzi && `${k.pezzi} su ${k.runner || '?'} runner`], ['Stato', nomeStato(k)]].filter(x => x[1]).map(([a, b]) => `<div><span>${a}</span>${esc(b)}</div>`).join('')}</div>${extra}</div></section>`;

  if (k.tipo === 'figure') return head() + `<h2>Consigli di cura</h2><div class="cards">${FIGURE.map((c, n) => `<div class="card brk" style="--i:${n}"><b>${esc(c.titolo)}</b><p>${esc(c.testo)}</p></div>`).join('')}</div>`;

  const cons = consiglia(k), metodo = k.guida?.metodo || cons.metodo, tutti = passi(k, metodo), fatti = new Set(k.guida?.fatti || []);
  const nf = tutti.filter(p => fatti.has(p.id)).length, pct = Math.round(nf / tutti.length * 100);
  const ring = `<div class="ring" style="--p:${pct}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" pathLength="100"/></svg><div><b>${pct}%</b><span>${nf}/${tutti.length} step</span></div></div>`;
  const tabs = [['metodo', '01', 'Metodo'], ['colori', '02', 'Colori'], ['step', '03', 'Step'], ['panico', '04', 'Anti-panico']];
  let body = '';
  if (TAB === 'metodo') {
    body = `<p class="lead">${giaMontato(k) ? 'Il kit è <b>già montato</b>.' : 'Il kit è <b>ancora da montare</b>.'} Come vuoi ripassare le linee incise (il "panel lining")?</p>
    <div class="metodi">${Object.entries(METODI).map(([id, m]) => `<button class="metodo brk ${metodo === id ? 'on' : ''}" data-metodo="${id}">
      ${cons.metodo === id ? '<span class="rec">CONSIGLIATO</span>' : ''}<div class="ico">${m.icona}</div><b>${m.nome}</b><span class="muted">${m.sigla}</span>
      <p>${esc(m.breve)}</p><ul class="pro">${m.pro.map(x => `<li>${esc(x)}</li>`).join('')}</ul><ul class="contro">${m.contro.map(x => `<li>${esc(x)}</li>`).join('')}</ul></button>`).join('')}</div>
    <div class="note ${cons.metodo === 'marker' ? 'ipotesi' : ''}"><b>Perché te lo consiglio:</b> ${esc(cons.motivo)}</div>
    <h2>Cosa ti serve per questo metodo</h2><div class="chips">${[...new Set(tutti.filter(p => p.fase === 'panel').flatMap(p => p.attrezzi).concat(metodo === 'marker' ? ['GM302', 'GM303', 'GM300'] : ['87133', '87131', 'X-20', 'ST-01']))].map(chip).join('')}</div>
    <div class="row" style="margin-top:22px"><button class="btn pri" data-tab="colori">Avanti: i colori →</button></div>`;
  } else if (TAB === 'colori') {
    const parti = partiDi(k);
    body = `<p class="lead">Per ogni parte dell'armatura, il colore con cui ripassare le linee usando <b>${esc(METODI[metodo].nome.toLowerCase())}</b>. ${k.parti?.length ? '' : 'Mappa generata dai colori principali: aggiungili nella scheda del kit per averla più precisa.'}</p>
    <div class="ctab">${parti.map((p, n) => { const c = COLORI[p.colore] || COLORI.grigio; const cod = metodo === 'marker' ? c.marker : c.tamiya;
      const lineHex = cod ? { '87131': '#151515', '87133': '#5b5d61', '87140': '#4a2c1c', '87209': '#8a4b1f', GM301: '#151515', GM302: '#5b5d61', GM303: '#4a2c1c', GM311: '#1d2f6b', GM312: '#b35a17', GM313: '#4f4a30' }[cod] : null;
      return `<div class="crow brk" style="--i:${n}">
        <div class="sw" style="--c:${c.hex}"><svg viewBox="0 0 60 40"><rect x="1" y="1" width="58" height="38" rx="4" fill="var(--c)"/>${lineHex ? `<path d="M8 14 H34 V30 M34 22 H52" stroke="${lineHex}" stroke-width="1.6" fill="none" class="pl"/>` : ''}</svg></div>
        <div><b>${esc(p.parte)}</b><div class="muted small">${esc(c.nome)} · ${esc(p.nota || c.perche)}</div></div>
        <div class="arrow">→</div>
        <div>${cod ? chip(cod) : `<span class="chip skip">— Salta, nessun panel lining</span>`}
          ${metodo === 'marker' && !c.marker && c.tamiya ? `<div class="muted small">Alternativa: Tamiya ${esc(PRODOTTI[c.tamiya].nome.replace('Tamiya Panel Line ', ''))} con la penna DSPIAE, solo su pezzi staccati.</div>` : ''}</div></div>`; }).join('')}</div>
    <div class="note">Legenda: <span class="chip ok">✓</span> ce l'hai, <span class="chip wait">◷</span> ce l'hai ma è in arrivo, <span class="chip no">✕</span> ti manca (passa sopra col mouse per il consiglio), <span class="chip casa">⌂</span> cosa di casa.</div>
    <div class="row" style="margin-top:22px"><button class="btn pri" data-tab="step">Avanti: gli step →</button></div>`;
  } else if (TAB === 'step') {
    const fasi = FASI.filter(f => tutti.some(p => p.fase === f.id));
    body = `<div class="note">Legenda: <span class="chip ok">✓</span> ce l'hai, <span class="chip wait">◷</span> in arrivo, <span class="chip no">✕</span> ti manca, <span class="chip casa">⌂</span> cosa che hai in casa.</div><p class="lead">Spunta ogni step quando lo finisci. Quando completi una fase, aggiorno da solo lo stato del kit nell'Hangar.</p>
    ${fasi.map((f, fi) => { const ps = tutti.filter(p => p.fase === f.id), d = ps.filter(p => fatti.has(p.id)).length, open = d < ps.length;
      return `<details class="fase brk ${d === ps.length ? 'compl' : ''}" ${open && fasi.slice(0, fi).every(ff => tutti.filter(p => p.fase === ff.id).every(p => fatti.has(p.id))) ? 'open' : ''}>
      <summary><span class="fn">${String(fi + 1).padStart(2, '0')}</span><b>${esc(f.nome)}</b><span class="fb"><i style="width:${d / ps.length * 100}%"></i></span><span class="muted">${d}/${ps.length}</span></summary>
      <div class="occorrente"><span class="k">Per questa fase prepara</span><div class="chips">${[...new Set(ps.flatMap(p => p.attrezzi))].map(chip).join('')}${[...new Set(ps.flatMap(p => p.casa))].map(casaChip).join('')}</div></div>
      <ol>${ps.map(p => `<li class="pstep ${fatti.has(p.id) ? 'done' : ''}"><button class="chk" data-passo="${p.id}" aria-label="Segna come fatto">${fatti.has(p.id) ? '✓' : ''}</button>
        <div><b>${esc(p.titolo)}</b>${p.tempo ? `<span class="tempo">⏱ ${esc(p.tempo)}</span>` : ''}<p>${esc(p.testo)}</p>${p.attrezzi.length || p.casa.length ? `<div class="chips">${p.attrezzi.map(chip).join('')}${p.casa.map(casaChip).join('')}</div>` : ''}</div></li>`).join('')}</ol></details>`; }).join('')}`;
  } else {
    const lista = ANTIPANICO.filter(a => a.per.includes(metodo));
    body = `<p class="lead">Qualcosa è andato storto? Respira: quasi tutto si sistema. Clicca il problema.</p>
    <div class="panico">${lista.map((a, n) => `<details class="pan brk" style="--i:${n}"><summary><span class="warn">!</span>${esc(a.titolo)}</summary><p>${esc(a.soluzione)}</p>${a.attrezzi.length ? `<div class="chips">${a.attrezzi.map(chip).join('')}</div>` : ''}</details>`).join('')}</div>`;
  }
  return head(ring) + `<nav class="tabs">${tabs.map(([id, n, l]) => `<button class="${TAB === id ? 'on' : ''}" data-tab="${id}"><span>${n}</span>${l}</button>`).join('')}</nav><div class="tabbody">${body}</div>`;
}

async function salvaGuida(k, guida) {
  const prima = k.stato;
  const metodo = guida.metodo, tutti = passi(k, metodo), fatti = new Set(guida.fatti);
  // Stato automatico: decide l'ultima fase completata, in ordine (solo se hai spuntato almeno uno step)
  let stato = k.stato;
  if (k.stato !== 'in_arrivo' && fatti.size) {
    let ultimo = tutti.some(p => p.fase === 'montaggio') ? 'in_montaggio' : 'montato';
    for (const f of FASI) { const ps = tutti.filter(p => p.fase === f.id); if (!ps.length) continue; if (ps.every(p => fatti.has(p.id))) ultimo = f.stato; else break; }
    stato = ultimo;
  }
  await api('kit/' + k.id, { method: 'PATCH', body: { guida, ...(stato !== prima ? { stato } : {}) } });
  await reload();
  if (stato !== prima && statoIdx(stato) > statoIdx(prima)) toast(`Fase completata · ${STATI[statoIdx(stato)].nome}`, true);
}

const partiDi = k => k.parti?.length ? k.parti : (k.colori || '').toLowerCase().split(/[,;]+/).map(c => c.trim()).filter(Boolean)
  .map(c => ({ parte: c, colore: Object.keys(COLORI).find(key => c.includes(key)) || 'grigio' }));

// ---------- LISTA DELLA SPESA ----------
const NEGOZI_LINK = [
  ['Dominiox', q => `https://www.google.com/search?q=${q}+site%3Adominiox.com`],
  ['1001hobbies', q => `https://www.google.com/search?q=${q}+site%3A1001hobbies.it`],
  ['Super-Hobby', q => `https://www.google.com/search?q=${q}+site%3Asuper-hobby.it`],
  ['Amazon', q => `https://www.amazon.it/s?k=${q}`],
];
const linkNegozi = testo => { const q = encodeURIComponent(testo); return `<span class="shops">${NEGOZI_LINK.map(([n, f]) => `<a class="btn small" target="_blank" rel="noopener" href="${f(q)}">${n} ↗</a>`).join('')}</span>`; };
let SPESA_KIT = 'tutti';

function fabbisogno(kits) {
  // Per ogni attrezzo/prodotto citato negli step non ancora fatti: chi lo usa e se ce l'hai
  const mappa = new Map();
  for (const k of kits) {
    const metodo = k.guida?.metodo || consiglia(k).metodo, fatti = new Set(k.guida?.fatti || []);
    for (const p of passi(k, metodo).filter(p => !fatti.has(p.id))) for (const a of p.attrezzi) {
      if (!mappa.has(a)) mappa.set(a, { chiave: a, usi: [] });
      mappa.get(a).usi.push({ kit: k.nome, kid: k.id, step: p.titolo, fase: FASI.find(f => f.id === p.fase)?.nome });
    }
    // i colori della tabella servono finché il panel lining non è finito
    if (passi(k, metodo).some(p => p.fase === 'panel' && !fatti.has(p.id)))
      for (const parte of partiDi(k)) { const c = COLORI[parte.colore] || COLORI.grigio, cod = metodo === 'marker' ? c.marker : c.tamiya; if (!cod) continue;
        if (!mappa.has(cod)) mappa.set(cod, { chiave: cod, usi: [] });
        mappa.get(cod).usi.push({ kit: k.nome, kid: k.id, step: parte.parte, fase: 'Panel lining (' + parte.parte.toLowerCase() + ')' }); }
  }
  return [...mappa.values()].map(x => ({ ...x, ...possesso(x.chiave) }));
}

function viewSpesa() {
  const attivi = DB.kit.filter(k => k.tipo !== 'figure' && k.stato !== 'top_coat');
  const kits = SPESA_KIT === 'tutti' ? attivi : attivi.filter(k => k.id === SPESA_KIT);
  const f = fabbisogno(kits);
  const manca = f.filter(x => !x.ok), arrivo = f.filter(x => x.ok && x.arrivo);
  const usati = new Set(f.map(x => PRODOTTI[x.chiave]?.dentro).filter(Boolean).map(norm));
  const finendo = DB.prodotti.filter(p => ['basso', 'finito'].includes(p.livello) && !manca.some(m => norm(PRODOTTI[m.chiave]?.dentro) === norm(p.codice)));
  const voci = DB.lista || [];
  const usiTxt = x => { const perKit = {}; x.usi.forEach(u => (perKit[u.kit] ||= new Set()).add(u.fase)); return Object.entries(perKit).map(([k, fs]) => `${k}: ${[...fs].join(', ')}`).join(' · '); };
  const riga = (x, extra = '') => `<div class="sitem brk"><div><b>${esc(x.nome)}</b><div class="muted small">${extra}</div></div>
      <div class="sact">${linkNegozi(PRODOTTI[x.chiave]?.cerca || x.nome.replace(/\(.*?\)/g, '').trim())}<button class="btn small pri" data-comprato="${esc(x.chiave)}">✓ Comprato</button></div></div>`;
  return `${titolo('SYS·03 / RIFORNIMENTI', 'LISTA', 'DELLA SPESA', 'Quello che ti manca per finire gli step dei tuoi kit. Scegli il kit su cui vuoi andare avanti.')}
  <div class="seg">${[['tutti', 'Tutti i kit in corso'], ...attivi.map(k => [k.id, k.nome])].map(([id, n]) => `<button class="${SPESA_KIT === id ? 'on' : ''}" data-spesakit="${esc(id)}">${esc(n)}</button>`).join('')}</div>
  <div class="tiles">${tile('Da comprare', manca.length)}${tile('In arrivo', arrivo.length)}${tile('Quasi finiti', finendo.length)}</div>
  <h2>Da comprare</h2>
  ${manca.length ? manca.map(x => riga(x, `${esc(x.compra || '')} Serve per → ${esc(usiTxt(x))}`)).join('') : '<div class="empty">Per gli step che ti restano hai già tutto. 👌</div>'}
  ${finendo.length ? `<h2>Quasi finiti o finiti</h2>${finendo.map(p => `<div class="sitem brk"><div><b>${esc(p.nome)}</b><div class="muted small">${p.livello === 'finito' ? 'Finito' : 'Quasi finito'} · segnato nel Magazzino</div></div>
      <div class="sact">${linkNegozi(`${p.marca || ''} ${p.codice || p.nome}`.trim())}<button class="btn small pri" data-ricomprato="${esc(p.id)}">✓ Ricomprato</button></div></div>`).join('')}` : ''}
  ${arrivo.length ? `<h2>Già ordinati, in arrivo</h2>${arrivo.map(x => `<div class="sitem dim"><div><b>${esc(x.nome)}</b><div class="muted small">Serve per → ${esc(usiTxt(x))}</div></div><span class="pill arrivo">In arrivo</span></div>`).join('')}` : ''}
  <h2>Note mie</h2>
  <div class="panel lista">${voci.map((v, i) => `<label class="lv ${v.fatto ? 'fatto' : ''}"><input type="checkbox" data-voce="${i}" ${v.fatto ? 'checked' : ''}><span>${esc(v.testo)}</span><button class="btn small" data-delvoce="${i}">✕</button></label>`).join('')}
    <form class="row" id="nuovavoce" style="padding:10px 0"><input class="inl wide" name="t" placeholder="Aggiungi qualcosa alla lista (es. kit che vuoi comprare)"><button class="btn small">Aggiungi</button></form></div>`;
}
async function salvaLista(voci) { await api('lista', { method: 'PUT', body: { voci } }); await reload(); render(false); }

const sottoAcquisti = cur => `<nav class="tabs sub">${[['ordini', '#/ordini', 'Ordini'], ['spese', '#/spese', 'Quanto ho speso'], ['fatture', '/fatture/fatture.html', 'Leggi nuove fatture']].map(([id, h, l]) => `<a class="${cur === id ? 'on' : ''}" href="${h}">${l}</a>`).join('')}</nav>`;

// ---------- ORDINI ----------
function viewOrdini() {
  const ordini = [...DB.ordini].sort((a, b) => b.data.localeCompare(a.data));
  return `${titolo('SYS·05 / ACQUISTI', 'ACQUISTI', '', 'Tutto quello che hai comprato, fattura per fattura. Clicca un ordine per vedere i dettagli.')}${sottoAcquisti('ordini')}
  ${ordini.map((o, n) => {
    const righe = DB.righe.filter(r => r.ordine_id === o.id);
    const note = (o.note || '').split(/(?<=\.)\s+/).filter(Boolean);
    return `<details class="order brk" data-oid="${esc(o.id)}" style="--i:${n}"><summary>
      <span class="muted">${dataIt(o.data)}</span>
      <span><span class="shop">${esc(negozio(o.negozio_id).nome)}</span> <span class="muted mono">#${esc(o.numero)}</span><br>
        <span class="muted clamp" style="font-size:13px">${righe.length} ${righe.length === 1 ? 'articolo' : 'articoli'}: ${esc(righe.map(r => r.descrizione).join(', '))}</span></span>
      <span class="pill ${o.stato === 'consegnato' ? 'ok' : 'arrivo'}">${o.stato === 'consegnato' ? 'Consegnato' : 'In arrivo' + (o.arrivo_previsto ? ' · ' + dataIt(o.arrivo_previsto) : '')}</span>
      <span class="tot">${eur(o.totale_eur)}</span></summary>
      <div class="inner">
        <table class="table"><thead><tr><th>Codice</th><th>Articolo</th><th class="n">Q.tà</th><th class="n">Prezzo</th><th class="n">Totale</th></tr></thead><tbody>
        ${righe.map(r => `<tr><td class="mono muted">${esc(r.codice)}</td><td>${esc(r.descrizione)} ${r.tipo === 'kit' ? '<span class="pill">kit</span>' : ''}</td>
          <td class="n">${r.qta}</td><td class="n">${money(r.prezzo_unit, o.valuta)}</td><td class="n">${money(r.totale, o.valuta)}</td></tr>`).join('')}
        ${o.spedizione ? `<tr><td></td><td class="muted">Spedizione</td><td></td><td></td><td class="n">${money(o.spedizione, o.valuta)}</td></tr>` : ''}
        ${o.dazi_tasse ? `<tr><td></td><td class="muted">IVA, dazi e tasse d'importazione</td><td></td><td></td><td class="n">${money(o.dazi_tasse, o.valuta)}</td></tr>` : ''}
        ${o.altri_costi ? `<tr><td></td><td class="muted">Altri costi (commissioni)</td><td></td><td></td><td class="n">${money(o.altri_costi, o.valuta)}</td></tr>` : ''}
        ${o.sconti ? `<tr><td></td><td class="muted">Sconti</td><td></td><td></td><td class="n">−${money(o.sconti, o.valuta)}</td></tr>` : ''}
        <tr><td></td><td><b>Totale</b></td><td></td><td></td><td class="n"><b>${money(o.totale, o.valuta)}</b>${o.valuta !== 'EUR' ? `<br><span class="muted">≈ ${eur(o.totale_eur)}</span>` : ''}</td></tr>
        </tbody></table>
        ${note.map(n => `<div class="note ${/IPOTESI/.test(n) ? 'ipotesi' : ''}">${esc(n)}</div>`).join('')}
        <div class="row" style="margin-top:12px">
          ${o.stato !== 'consegnato' ? `<button class="btn small" data-consegnato="${esc(o.id)}">✓ Segna come consegnato</button>` : `<button class="btn small" data-inarrivo="${esc(o.id)}">Rimetti "in arrivo"</button>`}
          ${o.valuta !== 'EUR' ? `<span class="muted">Cambio: 1 € =</span><input class="inl" type="number" step="0.01" value="${o.cambio_eur}" data-cambio="${esc(o.id)}"><span class="muted">${esc(o.valuta)}</span>
            <span class="muted" style="font-size:12px">oppure quanto hai pagato in €:</span><input class="inl" type="number" step="0.01" placeholder="€" data-pagato="${esc(o.id)}">` : ''}
          <span style="flex:1"></span><span class="muted mono" style="font-size:12px">${esc(o.file_fattura)}</span>
        </div></div></details>`;
  }).join('') || '<div class="empty">Nessun ordine ancora.</div>'}`;
}

// ---------- MATERIALI ----------
function viewMateriali() {
  const cats = {};
  DB.prodotti.forEach(p => (cats[p.categoria] ||= []).push(p));
  const daRicomprare = DB.prodotti.filter(p => p.livello === 'basso' || p.livello === 'finito');
  const mancanti = Object.entries(PRODOTTI).filter(([, v]) => !v.dentro);
  return `${titolo('SYS·04 / MAGAZZINO', 'MAGAZZINO', '', 'Colle, marker, liquidi, attrezzi. Quando un prodotto sta finendo segnalo qui: finisce nella lista "da ricomprare".')}
  <div class="tiles">${tile('Prodotti diversi', DB.prodotti.length)}${tile('Pezzi totali', DB.prodotti.reduce((a, p) => a + p.qta_totale, 0))}${tile('Da ricomprare', daRicomprare.length)}</div>
  <div class="row"><button class="btn" data-addprod>＋ Aggiungi un materiale a mano</button><span class="muted small">Per cose comprate senza fattura o regalate.</span></div>
  <h2>Da comprare o ricomprare</h2><div class="panel"><table class="table"><tbody>
    ${daRicomprare.map(p => `<tr><td>${esc(p.nome)}</td><td class="mono muted">${esc(p.codice)}</td><td class="n">${p.livello === 'finito' ? 'Finito' : 'Quasi finito'}</td></tr>`).join('')}
    ${mancanti.map(([, v]) => `<tr><td>${esc(v.nome)}</td><td class="muted" colspan="2">${esc(v.compra)}</td></tr>`).join('')}
  </tbody></table></div>
  ${Object.keys(cats).sort().map(c => `<h2>${esc(c)}</h2><div class="panel"><table class="table mat"><thead><tr><th>Prodotto</th><th>Codice</th><th class="n">Q.tà</th><th>Quanto ne resta</th></tr></thead><tbody>
    ${cats[c].map(p => `<tr><td>${esc(p.nome)}<br><span class="muted" style="font-size:12px">${esc(p.marca)}${p.note ? ' · ' + esc(p.note) : ''}${inArrivo(p) ? ' · <span class="warnt">in arrivo</span>' : ''}</span></td><td class="mono muted">${esc(p.codice)}</td><td class="n">${p.qta_totale}</td>
      <td>${p.categoria === 'Set' ? '<span class="muted">Confezione: i pezzi sono elencati uno per uno</span>' : ['Attrezzi', 'Pennelli'].includes(p.categoria) ? '<span class="muted">Attrezzo: non si consuma</span>' : `<span class="lev">${LIVELLI.map(([v, l]) => `<button class="${p.livello === v ? 'on ' + v : ''}" data-liv="${v}" data-p="${esc(p.id)}">${l}</button>`).join('')}</span>`}</td></tr>`).join('')}
  </tbody></table></div>`).join('')}`;
}

// ---------- SPESE ----------
function viewSpese() {
  const tot = DB.ordini.reduce((a, o) => a + o.totale_eur, 0) || 1;
  const kit = DB.righe.filter(r => r.tipo === 'kit').reduce((a, r) => a + r.totale_eur, 0);
  const mat = DB.righe.filter(r => r.tipo === 'materiale').reduce((a, r) => a + r.totale_eur, 0);
  const extra = tot - kit - mat;
  const perNeg = {}; DB.ordini.forEach(o => perNeg[o.negozio_id] = (perNeg[o.negozio_id] || 0) + o.totale_eur);
  const perMese = {}; DB.ordini.forEach(o => { const m = o.data.slice(0, 7); perMese[m] = (perMese[m] || 0) + o.totale_eur; });
  const perCat = {}; DB.righe.filter(r => r.tipo === 'materiale').forEach(r => { const c = DB.prodotti.find(p => p.id === r.prodotto_id)?.categoria || 'Altro'; perCat[c] = (perCat[c] || 0) + r.totale_eur; });
  const bars = (obj, label) => { const e = Object.entries(obj).sort((a, b) => b[1] - a[1]); const max = Math.max(...e.map(x => x[1]), 1);
    return `<div class="bars">${e.map(([k, v], n) => `<div class="bar" title="${esc(label(k))}: ${eur(v)} (${Math.round(v / tot * 100)}% del totale)"><span>${esc(label(k))}</span><div class="track2"><div class="fill" style="--w:${v / max * 100}%;--i:${n}"></div></div><span class="val">${eur(v)}</span></div>`).join('')}</div>`; };
  const mesi = Object.entries(perMese).sort();
  const hasStime = DB.ordini.some(o => o.valuta !== 'EUR');
  return `${titolo('SYS·05 / ACQUISTI', 'ACQUISTI', '', 'Quanto hai speso finora, e dove. Tutto in euro.')}${sottoAcquisti('spese')}
  <div class="tiles">${tile('Totale speso', tot, '', 'eur')}${tile('Kit e figure', kit, Math.round(kit / tot * 100) + '%', 'eur')}${tile('Materiali e attrezzi', mat, Math.round(mat / tot * 100) + '%', 'eur')}${tile('Spedizioni, tasse, commissioni', extra, Math.round(extra / tot * 100) + '%', 'eur')}</div>
  ${hasStime ? `<div class="note ipotesi">Gli ordini in yen sono convertiti con un cambio stimato. Puoi correggerlo nella pagina Ordini.</div>` : ''}
  <div class="cols"><div><h2>Per negozio</h2>${bars(perNeg, id => negozio(id).nome)}</div>
  <div><h2>Materiali per categoria</h2>${bars(perCat, c => c)}</div></div>
  <h2>Per mese</h2><div class="panel"><table class="table"><thead><tr><th>Mese</th><th class="n">Ordini</th><th class="n">Speso</th></tr></thead><tbody>
  ${mesi.map(([m, v]) => `<tr><td>${new Date(m + '-15').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}</td><td class="n">${DB.ordini.filter(o => o.data.startsWith(m)).length}</td><td class="n">${eur(v)}</td></tr>`).join('')}
  </tbody></table></div>`;
}

// ---------- Navigazione e animazioni ----------
function openDrawer(html) { const d = $('#drawer'); d.innerHTML = `<div class="sheet">${html}</div>`; d.hidden = false; }
function closeDrawer() { $('#drawer').hidden = true; if (/^#\/hangar\/./.test(location.hash)) history.replaceState(null, '', '#/hangar'); }

function countUp() {
  if (RIDOTTO) return;
  $$('.count').forEach(el => {
    const to = +el.dataset.to, isEur = el.dataset.fmt === 'eur', t0 = performance.now(), dur = 900;
    const step = now => { const p = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 3), v = to * e;
      el.textContent = isEur ? eur(v) : Math.round(v); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

function render(anim = true) {
  const parts = (location.hash.slice(2) || 'hangar').split('/');
  const v = parts[0];
  if (v === 'guida' && parts[2]) TAB = parts[2];
  const views = { hangar: viewHangar, spesa: viewSpesa, ordini: viewOrdini, materiali: viewMateriali, spese: viewSpese, guida: () => parts[1] ? viewGuida(decodeURIComponent(parts[1])) : viewGuidaIndice() };
  const openOrders = $$('details.order[open]').map(d => d.dataset.oid);
  const app = $('#app');
  app.innerHTML = (views[v] || viewHangar)();
  app.classList.toggle('enter', anim && !RIDOTTO);
  if (anim && !RIDOTTO) { void app.offsetWidth; countUp(); }
  $$('details.order').forEach(d => { if (openOrders.includes(d.dataset.oid)) d.open = true; });
  const gruppo = { ordini: 'acquisti', spese: 'acquisti' }[v] || v;
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === gruppo));
  if (v === 'hangar' && parts[1] && $('#drawer').hidden) openKit(decodeURIComponent(parts[1]));
}

document.addEventListener('click', async e => {
  if (e.target.id === 'drawer') return closeDrawer();
  const t = e.target.closest('[data-installa],[data-esci],[data-esporta],[data-spesakit],[data-comprato],[data-ricomprato],[data-delvoce],[data-telefono],[data-addprod],[data-kit],[data-add],[data-close],[data-liv],[data-consegnato],[data-inarrivo],[data-tab],[data-metodo],[data-passo],[data-stop]');
  if (!t) return;
  if ('stop' in t.dataset) return; // link dentro una card
  try {
    if ('installa' in t.dataset) { e.preventDefault(); installa?.prompt(); }
    else if ('esci' in t.dataset) { if (confirm('Uscire dall\'account su questo dispositivo?')) await esci(); }
    else if ('esporta' in t.dataset) { e.preventDefault(); const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' })), download: 'atelier.json' }); a.click(); }
    else if (t.dataset.spesakit) { SPESA_KIT = t.dataset.spesakit; render(false); }
    else if (t.dataset.comprato) {
      const P = PRODOTTI[t.dataset.comprato], esiste = P.dentro && prodotto(P.dentro);
      if (esiste) await api('prodotti/' + esiste.id, { method: 'PATCH', body: { livello: 'pieno' } });
      else await api('prodotti', { method: 'POST', body: { nome: P.nome, codice: P.dentro || '', categoria: /marker/i.test(P.nome) ? 'Panel liner' : 'Altro', note: 'Comprato dalla lista della spesa' } });
      await reload(); render(false); toast('Aggiunto al magazzino');
    }
    else if (t.dataset.ricomprato) { await api('prodotti/' + t.dataset.ricomprato, { method: 'PATCH', body: { livello: 'pieno' } }); await reload(); render(false); toast('Segnato come pieno'); }
    else if (t.dataset.delvoce) { const v = [...(DB.lista || [])]; v.splice(+t.dataset.delvoce, 1); await salvaLista(v); }
    else if ('telefono' in t.dataset) openTelefono();
    else if ('addprod' in t.dataset) openNuovoProdotto();
    else if (t.dataset.kit) openKit(t.dataset.kit);
    else if (t.dataset.add) openNuovoKit();
    else if ('close' in t.dataset) closeDrawer();
    else if (t.dataset.tab) { TAB = t.dataset.tab; history.replaceState(null, '', `#/guida/${location.hash.split('/')[2]}/${TAB}`); render(false); $('.tabs')?.scrollIntoView({ behavior: RIDOTTO ? 'auto' : 'smooth', block: 'start' }); }
    else if (t.dataset.metodo || t.dataset.passo) {
      const id = decodeURIComponent(location.hash.split('/')[2]); const k = DB.kit.find(x => x.id === id);
      const g = { metodo: k.guida?.metodo || consiglia(k).metodo, fatti: [...(k.guida?.fatti || [])] };
      if (t.dataset.metodo) { if (g.metodo === t.dataset.metodo) return; g.metodo = t.dataset.metodo; toast('Metodo scelto: ' + METODI[g.metodo].nome); }
      else { const i = g.fatti.indexOf(t.dataset.passo); i >= 0 ? g.fatti.splice(i, 1) : g.fatti.push(t.dataset.passo); }
      const y = scrollY; await salvaGuida(k, g); render(false); scrollTo(0, y);
      if (t.dataset.passo) $(`[data-passo="${t.dataset.passo}"]`)?.closest('.pstep')?.classList.add('flash');
    }
    else if (t.dataset.liv) { await api('prodotti/' + t.dataset.p, { method: 'PATCH', body: { livello: t.dataset.liv } }); await reload(); render(false); }
    else if (t.dataset.consegnato) { await api('ordini/' + t.dataset.consegnato, { method: 'PATCH', body: { stato: 'consegnato' } }); await reload(); render(false); toast('Consegnato: i kit sono ora "da montare"'); }
    else if (t.dataset.inarrivo) { await api('ordini/' + t.dataset.inarrivo, { method: 'PATCH', body: { stato: 'in_arrivo' } }); await reload(); render(false); }
  } catch (err) { toast(err.message); }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'nuovavoce') return; e.preventDefault();
  const t = e.target.t.value.trim(); if (t) await salvaLista([...(DB.lista || []), { testo: t, fatto: false }]);
});
document.addEventListener('change', async e => {
  if ('archivio' in e.target.dataset) {
    const f = e.target.files[0]; if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!confirm(`Importare ${j.kit?.length || 0} kit e ${j.ordini?.length || 0} ordini? I dati attuali dell'app online verranno sostituiti.`)) return;
      await api('archivio', { method: 'PUT', body: j }); await reload(); closeDrawer(); render(); toast('Dati importati'); }
    catch (err) { toast(err.message || 'File non valido'); }
    return;
  }
  if (e.target.dataset.voce) { const v = [...(DB.lista || [])]; v[+e.target.dataset.voce].fatto = e.target.checked; return salvaLista(v); }
  const t = e.target; if (!t.dataset.cambio && !t.dataset.pagato) return;
  const id = t.dataset.cambio || t.dataset.pagato, o = DB.ordini.find(x => x.id === id);
  const cambio = t.dataset.cambio ? +t.value : o.totale / +t.value;
  if (!(cambio > 0)) return;
  await api('ordini/' + id, { method: 'PATCH', body: { cambio_eur: +cambio.toFixed(4) } }); await reload(); render(false); toast('Cambio aggiornato');
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
window.addEventListener('hashchange', () => { $('#drawer').hidden = true; if (!location.hash.startsWith('#/guida/')) TAB = 'metodo'; render(); scrollTo(0, 0); });

// Indicatore in alto: online / offline / modifiche da sincronizzare
function aggiornaSync(st) {
  const l = $('.live'); if (!l) return;
  l.className = 'live ' + (!st.online ? 'off' : st.pendente ? 'wait' : '');
  l.innerHTML = `<i></i>${!st.online ? 'OFFLINE' : st.pendente ? 'SINCRONIZZO' : 'SALVATO'}`;
  l.title = st.errore ? 'Errore di salvataggio: ' + st.errore : !st.online ? 'Senza internet: le modifiche si salvano sul telefono e vanno nel cloud appena torni online.' : '';
}
let installa = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installa = e; });

function avvisoRiavvio() {
  if ($('.riavvio')) return;
  const b = document.createElement('div'); b.className = 'riavvio';
  b.innerHTML = '<b>Aggiornamento pronto.</b> Chiudi la finestra nera dell\'app e riapri avvia.bat per attivarlo.';
  document.body.prepend(b);
}

// Sequenza di avvio in stile cockpit (una volta per sessione, si salta con un clic)
function boot() {
  if (RIDOTTO || sessionStorage.getItem('boot')) return Promise.resolve();
  sessionStorage.setItem('boot', '1');
  const b = document.createElement('div'); b.className = 'boot';
  const righe = ['ATELIER SYSTEM v2 ........ ONLINE', 'COLLEGAMENTO ARCHIVIO ..... OK', 'HANGAR ...................... SCANSIONE', 'GUIDA DI MONTAGGIO ........ PRONTA', 'ALL SYSTEMS NOMINAL'];
  b.innerHTML = `<div class="boot-in"><img src="/logo-grande.svg" alt="Barbatos Atelier" class="boot-logo"><div class="boot-lines">${righe.map((r, i) => `<div style="--d:${.25 + i * .22}s">${r}</div>`).join('')}</div><div class="boot-bar"><i></i></div></div>`;
  document.body.append(b);
  return new Promise(res => { const fine = () => { b.classList.add('out'); setTimeout(() => b.remove(), 500); res(); }; const t = setTimeout(fine, 2100); b.onclick = () => { clearTimeout(t); fine(); }; });
}

(async () => {
  const caricamento = reload().catch(() => null);
  await boot();
  await caricamento;
  if (!DB) { $('#app').innerHTML = '<div class="empty">Non riesco a parlare con il server. È aperta la finestra nera di avvia.bat?</div>'; return; }
  render();
  if (!CLOUD) api('versione').then(v => { if (v.versione !== APP_VER) avvisoRiavvio(); }).catch(avvisoRiavvio);
  else { aggiornaSync(statoRete()); window.addEventListener('atelier-sync', e => aggiornaSync(e.detail)); }
})();
