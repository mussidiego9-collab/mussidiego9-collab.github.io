// Barbatos Atelier — l'app online (telefono e PC, anche senza internet).
// Fa quattro cose:
//   1. accesso con email e password;
//   2. tiene una copia dei dati sul dispositivo, così l'app si apre anche offline;
//   3. sincronizza con il cloud: ogni modifica è un'"operazione" che, se nel frattempo un altro
//      dispositivo ha cambiato qualcosa, viene riapplicata sopra i dati più nuovi (niente sovrascritture);
//   4. risponde alle chiamate /api/... al posto del server, così il resto dell'app resta uguale.
// Sul PC con il vecchio avvia.bat (config.js vuoto) non fa nulla.

import { pulisci as pulisciImp } from './impostazioni.js';
const CFG = window.ATELIER_CLOUD;
export const CLOUD = !!(CFG && CFG.url && CFG.key);
const K = { cache: 'atelier-doc-v1', coda: 'atelier-coda-v2', base: 'atelier-base-v2', foto: 'atelier-foto-tentativi', vecchioPend: 'atelier-pending-v1' };
let sb = null, user = null, doc = null;
let coda = [], base = null;              // operazioni da inviare; versione del cloud su cui si basa la copia locale
let ultimoErrore = null, ultimaSync = null, inCorso = false, ancora = false, timer = null;
let ID_RIPETI = null;                     // durante il "riapplica" riusa gli id già creati

const r2 = n => Math.round((+n || 0) * 100) / 100;
const slug = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
const clona = o => JSON.parse(JSON.stringify(o));
function uid(prefix, base) {
  const all = new Set([...doc.ordini, ...doc.kit, ...doc.prodotti, ...doc.negozi, ...doc.righe].map(x => x.id));
  if (ID_RIPETI?.length) { const id = ID_RIPETI.shift(); if (!all.has(id)) return id; }
  let id = `${prefix}-${slug(base)}`.slice(0, 60), n = 2;
  while (all.has(id)) id = `${prefix}-${slug(base)}-${n++}`.slice(0, 64);
  return id;
}
const vuoto = () => ({ versione: 1, negozi: [], ordini: [], righe: [], prodotti: [], kit: [], lista: [], desideri: [], home: {}, impostazioni: {}, consigli: {}, inbox: {}, meta: { creato: new Date().toISOString() } });
const leggi = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const scrivi = (k, v) => localStorage.setItem(k, JSON.stringify(v));

function caricaScript(src) {
  return new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error('Non riesco a caricare ' + src)); document.head.append(s); });
}

// ---------- Accesso ----------
function schermataAccesso(msg = '') {
  return new Promise(resolve => {
    const d = document.createElement('div'); d.className = 'login';
    d.innerHTML = `<form class="login-box">
      <img src="/logo-grande.svg" alt="Barbatos Atelier" class="login-logo">
      <p class="muted">Accedi per vedere i tuoi kit. I dati sono gli stessi su telefono e PC.</p>
      ${msg ? `<div class="note ipotesi">${msg}</div>` : ''}
      <label>Email<input name="email" type="email" autocomplete="email" required></label>
      <label>Password<input name="password" type="password" autocomplete="current-password" minlength="6" required></label>
      <div class="row"><button class="btn pri" name="azione" value="entra">Accedi</button><button class="btn" name="azione" value="nuovo">Crea account</button></div>
      <p class="err muted small"></p></form>`;
    document.body.append(d);
    const f = d.querySelector('form');
    f.onsubmit = async e => {
      e.preventDefault();
      const azione = e.submitter?.value || 'entra', email = f.email.value.trim(), password = f.password.value;
      const err = f.querySelector('.err'); err.textContent = 'Un attimo…';
      const { data, error } = azione === 'nuovo'
        ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin } })
        : await sb.auth.signInWithPassword({ email, password });
      if (error) { err.textContent = traduci(error.message); return; }
      if (!data.session) { err.textContent = 'Ti ho mandato una email: apri il link per confermare, poi torna qui e premi Accedi.'; return; }
      d.remove(); resolve(data.session.user);
    };
  });
}
const traduci = m => /invalid login/i.test(m) ? 'Email o password sbagliate.' : /already registered/i.test(m) ? 'Questa email ha già un account: premi Accedi.'
  : /email not confirmed/i.test(m) ? 'Devi prima confermare l\'email: apri il link che ti ho mandato.' : /fetch|network/i.test(m) ? 'Niente connessione: riprova quando sei online.' : m;

// ---------- Copia locale ----------
function salvaCache() { scrivi(K.cache, doc); scrivi(K.coda, coda); scrivi(K.base, base); }
export function statoRete() {
  return { online: navigator.onLine, pendente: coda.length > 0, inCorso, utente: user?.email, errore: ultimoErrore, ultimaSync, aggiornatoCloud: base?.aggiornato };
}
function segnala() { window.dispatchEvent(new CustomEvent('atelier-sync', { detail: statoRete() })); }
function datiCambiati() { window.dispatchEvent(new CustomEvent('atelier-dati')); }

function registra(op, risultato) {
  coda.push(op); salvaCache(); segnala();
  clearTimeout(timer); timer = setTimeout(sincronizza, 700);
  return risultato;
}

// ---------- Sincronizzazione ----------
async function sincronizza() {
  if (!user || !sb) return;
  if (!navigator.onLine) { segnala(); return; }
  if (inCorso) { ancora = true; return; }
  inCorso = true; segnala();
  try {
    for (let tentativo = 0; tentativo < 5; tentativo++) {
      const { data: testa, error: e1 } = await sb.from('atelier').select('aggiornato').eq('user_id', user.id).maybeSingle();
      if (e1) throw e1;
      const remoto = testa?.aggiornato || null;
      if (remoto && remoto !== base?.aggiornato) {
        // qualcun altro (es. il PC) ha salvato: prendo i suoi dati e ci rimetto sopra le mie modifiche
        const { data, error } = await sb.from('atelier').select('doc, aggiornato').eq('user_id', user.id).maybeSingle();
        if (error) throw error;
        if (!data) continue;
        doc = data.doc; await migraDoc();
        for (const op of coda) { try { applica(op, true); } catch (e) { console.warn('Operazione saltata', op, e); } }
        base = { aggiornato: data.aggiornato };
        salvaCache(); datiCambiati();
        if (!coda.length) break;
        if (data.aggiornato !== remoto) continue;
      }
      if (!coda.length) break;
      // invio: solo se il cloud è ancora quello che conosco (altrimenti ripeto il giro)
      const n = coda.length, ora = new Date().toISOString();
      doc.meta = { ...(doc.meta || {}), aggiornato: ora };
      const corpo = clona(doc);
      const r = remoto
        ? await sb.from('atelier').update({ doc: corpo, aggiornato: ora }).eq('user_id', user.id).eq('aggiornato', remoto).select('aggiornato')
        : await sb.from('atelier').insert({ user_id: user.id, doc: corpo, aggiornato: ora }).select('aggiornato');
      if (r.error) { if (!remoto && /duplicate|conflict/i.test(r.error.message)) continue; throw r.error; }
      if (!r.data?.length) continue;
      coda = coda.slice(n); base = { aggiornato: r.data[0].aggiornato }; salvaCache();
      if (!coda.length) break;
    }
    ultimoErrore = null; ultimaSync = new Date().toISOString();
  } catch (e) {
    ultimoErrore = traduci(e.message || String(e)); console.warn('Sincronizzazione', e);
  } finally {
    inCorso = false; segnala();
    if (ancora) { ancora = false; setTimeout(sincronizza, 50); }
  }
}
export const sincronizzaOra = () => sincronizza();

async function migraDoc() {
  try { const { migra } = await import('./migrazioni.js'); migra(doc); } catch (e) { console.warn(e); }
}

// ---------- Avvio ----------
async function avvia() {
  await caricaScript('/vendor/supabase.js');
  sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true } });
  const { data: { session } } = await sb.auth.getSession();
  user = session?.user || null;
  doc = leggi(K.cache, null); coda = leggi(K.coda, []); base = leggi(K.base, null);
  // versione precedente: vince sempre il cloud (la copia locale verrà sostituita alla prima sincronizzazione)
  localStorage.removeItem(K.vecchioPend);
  if (!user) {
    if (!navigator.onLine && doc) { /* offline: mostra l'ultima copia */ }
    else user = await schermataAccesso();
  }
  if (user && navigator.onLine) {
    if (!doc) {
      try {
        const { data } = await sb.from('atelier').select('doc, aggiornato').eq('user_id', user.id).maybeSingle();
        if (data) { doc = data.doc; base = { aggiornato: data.aggiornato }; }
      } catch (e) { console.warn('Cloud non raggiungibile', e); }
    }
  }
  if (!doc) { doc = vuoto(); await migraDoc(); if (user) coda.push({ m: 'PUT', p: ['archivio'], b: clona(doc) }); }
  else await migraDoc();
  salvaCache();
  installaShim();
  // sincronizzazione: subito, quando torni sull'app, quando torni online, ogni 45 s e appena un altro dispositivo salva
  sincronizza().then(() => riparaFoto());
  window.addEventListener('online', sincronizza);
  window.addEventListener('offline', segnala);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sincronizza(); });
  setInterval(() => { if (!document.hidden) sincronizza(); }, 45000);
  if (user) {
    try {
      sb.channel('atelier-' + user.id)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'atelier', filter: `user_id=eq.${user.id}` },
          p => { if (p.new?.aggiornato && p.new.aggiornato !== base?.aggiornato) sincronizza(); })
        .subscribe();
    } catch (e) { console.warn('Realtime', e); }
  }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').then(r => {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
  }).catch(e => console.warn('SW', e));
}

function installaShim() {
  const fetchVero = window.fetch.bind(window);
  window.__fetchVero = fetchVero;
  window.fetch = (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if (url.origin === location.origin && url.pathname.startsWith('/api/')) return router(url, init);
    return fetchVero(input, init);
  };
}

// ---------- Foto: tutte salvate nel cloud, ridotte per consumare poco ----------
const IN_CLOUD = u => typeof u === 'string' && u.startsWith(`${CFG?.url}/storage/v1/object/public/foto/`);
async function chiamaFunzione(corpo) {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) throw fail(401, 'Serve il login');
  const r = await window.__fetchVero(`${CFG.url}/functions/v1/foto`, {
    method: 'POST', headers: { Authorization: `Bearer ${session.access_token}`, apikey: CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo),
  });
  if (!r.ok) { const j = await r.json().catch(() => ({})); throw fail(r.status === 401 ? 401 : 422, j.errore || 'Non ci riesco, riprova'); }
  return r;
}
async function riduci(blob, lato = 1400) {
  const img = await createImageBitmap(blob);
  const s = Math.min(1, lato / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * s), height: Math.round(img.height * s) });
  const g = c.getContext('2d'); g.fillStyle = '#1c1c1e'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.84));
}
async function salvaFoto(kitId, blob) {
  const piccola = await riduci(blob);
  const nome = `${user.id}/${slug(kitId)}-${Date.now()}.jpg`;
  const { error } = await sb.storage.from('foto').upload(nome, piccola, { contentType: 'image/jpeg', cacheControl: '31536000' });
  if (error) throw fail(502, 'Foto non salvata: ' + error.message);
  return sb.storage.from('foto').getPublicUrl(nome).data.publicUrl;
}
async function fotoDaLink(link) {
  if (location.hostname === 'localhost' && link.startsWith('/immagini/')) { const r = await window.__fetchVero(link); if (r.ok) return r.blob(); }
  const r = await chiamaFunzione({ url: link });
  return r.blob();
}
// Foto che puntano al vecchio PC o a siti esterni: le porto nel cloud da sola (una volta al giorno al massimo)
async function riparaFoto() {
  if (!user || !navigator.onLine) return;
  const tentativi = leggi(K.foto, {}), oggi = new Date().toISOString().slice(0, 10);
  for (const k of [...doc.kit]) {
    if (IN_CLOUD(k.immagine)) continue;
    const fonte = /^https?:/.test(k.immagine_url || '') ? k.immagine_url : (/^https?:/.test(k.immagine || '') ? k.immagine : null);
    if (!fonte || tentativi[k.id] === oggi) continue;
    tentativi[k.id] = oggi; scrivi(K.foto, tentativi);
    try {
      const url = await salvaFoto(k.id, await fotoDaLink(fonte));
      applicaERegistra({ m: 'PATCH', p: ['kit', k.id], b: { immagine: url, immagine_url: fonte } });
      datiCambiati();
    } catch (e) { console.warn('Foto non riparata', k.nome, e.message); }
  }
}

// ---------- Router: le stesse API del server locale ----------
const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
function fail(status, msg) { return Object.assign(new Error(msg), { status }); }
const pick = (src, keys) => Object.fromEntries(keys.filter(k => k in src).map(k => [k, src[k]]));
const STATI_KIT = ['in_arrivo', 'da_montare', 'in_montaggio', 'montato', 'panel_lining', 'decal', 'top_coat'];
const PATCH_KIT = ['tipo', 'immagine_url', 'parti', 'guida', 'nome', 'marca', 'linea', 'scala', 'serie', 'materiale', 'pezzi', 'runner', 'altezza_cm', 'stato', 'colori', 'note', 'immagine', 'foto'];
const PATCH_PROD = ['nome', 'marca', 'categoria', 'livello', 'note', 'qta_totale', 'codice'];
const PATCH_ORD = ['stato', 'arrivo_previsto', 'note', 'cambio_eur', 'data'];
const corpo = async init => { const b = init.body; if (!b) return {}; if (typeof b === 'string') return JSON.parse(b); return b; };

function trovaNegozio(nome) {
  const s = slug(nome).replace(/-?(it|com|jp|eu)$/, '').replace(/-/g, '');
  return doc.negozi.find(n => [n.id, n.nome, n.sito].some(v => slug(v).replace(/-?(it|com|jp|eu)$/, '').replace(/-/g, '') === s));
}
function ricalcolaOrdine(o) {
  o.totale_eur = r2(o.totale / (o.cambio_eur || 1));
  doc.righe.filter(r => r.ordine_id === o.id).forEach(r => { r.totale_eur = r2(r.totale / (o.cambio_eur || 1)); });
}
function importa(f) {
  if (!f || !f.negozio || !Array.isArray(f.righe)) throw fail(400, 'Servono almeno "negozio" e "righe".');
  let neg = trovaNegozio(f.negozio);
  if (!neg) { neg = { id: slug(f.negozio), nome: f.negozio, sito: '', paese: '' }; doc.negozi.push(neg); }
  if (f.numero && doc.ordini.some(o => o.negozio_id === neg.id && String(o.numero) === String(f.numero))) throw fail(409, `L'ordine ${f.numero} di ${neg.nome} è già nell'archivio.`);
  const cambio = +f.cambio_eur || 1;
  const ordine = { id: uid('ord', `${neg.id}-${f.numero || Date.now()}`), negozio_id: neg.id, numero: String(f.numero || ''), data: f.data || new Date().toISOString().slice(0, 10),
    valuta: f.valuta || 'EUR', cambio_eur: cambio, spedizione: +f.spedizione || 0, dazi_tasse: +f.dazi_tasse || 0, altri_costi: +f.altri_costi || 0, sconti: +f.sconti || 0,
    totale: +f.totale || 0, totale_eur: +f.totale_eur || r2((+f.totale || 0) / cambio), file_fattura: f.file || '', stato: f.stato || 'in_arrivo',
    arrivo_previsto: f.arrivo_previsto || null, note: f.note || '', confidenza: f.confidenza ?? null, importato: new Date().toISOString() };
  doc.ordini.push(ordine);
  const creati = { kit: [], prodotti: [] };
  f.righe.forEach((rg, i) => {
    const qta = +rg.qta || 1;
    const riga = { id: `${ordine.id}-r${i + 1}`, ordine_id: ordine.id, codice: rg.codice || '', descrizione: rg.descrizione || '',
      tipo: ['kit', 'materiale', 'spedizione', 'altro'].includes(rg.tipo) ? rg.tipo : 'altro', qta, prezzo_unit: +rg.prezzo_unit || 0, totale: +rg.totale || r2(qta * (+rg.prezzo_unit || 0)) };
    riga.totale_eur = +rg.totale_eur || r2(riga.totale / cambio);
    if (riga.tipo === 'materiale') {
      let p = riga.codice && doc.prodotti.find(x => slug(x.codice) === slug(riga.codice));
      if (!p) { p = { id: uid('p', riga.codice || riga.descrizione), codice: riga.codice, nome: riga.descrizione, marca: rg.marca || '', categoria: rg.categoria || 'Altro', qta_totale: 0, livello: 'pieno', note: '' }; doc.prodotti.push(p); creati.prodotti.push(p.id); }
      p.qta_totale += qta; if (p.livello === 'finito' || p.livello === 'basso') p.livello = 'pieno'; riga.prodotto_id = p.id;
    } else if (riga.tipo === 'kit') {
      for (let k = 0; k < qta; k++) {
        const kit = { id: uid('kit', riga.descrizione), tipo: rg.tipo_kit === 'figure' ? 'figure' : 'kit', nome: riga.descrizione, marca: rg.marca || '', linea: rg.grado || rg.linea || '', scala: rg.scala || '',
          serie: '', materiale: '', pezzi: null, runner: null, stato: ordine.stato === 'consegnato' ? 'da_montare' : 'in_arrivo', ordine_id: ordine.id, colori: '', note: '' };
        doc.kit.push(kit); creati.kit.push(kit.id); riga.kit_id = kit.id;
      }
    }
    doc.righe.push(riga);
  });
  return { ordine, creati, ids: [ordine.id, ...creati.kit, ...creati.prodotti] };
}

// Operazioni sui dati: si possono riapplicare (servono alla sincronizzazione)
function applica(op, ripeti = false) {
  const { m, p, b } = op;
  ID_RIPETI = ripeti && op.ids ? [...op.ids] : null;
  try {
    if (m === 'POST' && p[0] === 'import') return importa(clona(b));
    if (p[0] === 'ordini' && p[1]) {
      const o = doc.ordini.find(x => x.id === p[1]); if (!o) throw fail(404, 'Ordine non trovato');
      if (m === 'PATCH') {
        Object.assign(o, pick(b, PATCH_ORD)); if (o.cambio_eur) o.cambio_eur = +o.cambio_eur; ricalcolaOrdine(o);
        if (o.stato === 'consegnato') doc.kit.filter(k => k.ordine_id === o.id && k.stato === 'in_arrivo').forEach(k => { k.stato = 'da_montare'; });
        return o;
      }
      if (m === 'DELETE') {
        doc.righe.filter(r => r.ordine_id === o.id).forEach(r => { const pr = r.prodotto_id && doc.prodotti.find(x => x.id === r.prodotto_id); if (pr) pr.qta_totale -= r.qta; });
        doc.prodotti = doc.prodotti.filter(x => x.qta_totale > 0 || x.senza_fattura); doc.righe = doc.righe.filter(r => r.ordine_id !== o.id);
        doc.kit.forEach(k => { if (k.ordine_id === o.id) k.ordine_id = null; }); doc.ordini = doc.ordini.filter(x => x.id !== o.id);
        return { ok: true };
      }
    }
    if (p[0] === 'kit') {
      if (m === 'POST' && !p[1]) {
        if (!b.nome) throw fail(400, 'Serve il nome del kit');
        const k = { id: uid('kit', b.nome), tipo: 'kit', stato: 'da_montare', pezzi: null, runner: null, ordine_id: null, colori: '', note: '', ...pick(b, PATCH_KIT) };
        doc.kit.push(k); return { ...k, ids: [k.id] };
      }
      const k = doc.kit.find(x => x.id === p[1]); if (!k) throw fail(404, 'Kit non trovato');
      if (m === 'PATCH') {
        const c = pick(b, PATCH_KIT);
        if (c.stato && !STATI_KIT.includes(c.stato)) throw fail(400, 'Stato non valido');
        if (c.stato && c.stato !== k.stato) (k.storico ||= []).push({ stato: c.stato, data: new Date().toISOString().slice(0, 10) });
        Object.assign(k, c); return k;
      }
      if (m === 'DELETE') { doc.kit = doc.kit.filter(x => x !== k); return { ok: true }; }
    }
    if (p[0] === 'prodotti' && !p[1] && m === 'POST') {
      if (!b.nome) throw fail(400, 'Serve il nome');
      const pr = { id: uid('p', b.codice || b.nome), codice: b.codice || '', nome: b.nome, marca: b.marca || '', categoria: b.categoria || 'Altro', qta_totale: +b.qta_totale || 1, livello: 'pieno', note: b.note || '', senza_fattura: true };
      doc.prodotti.push(pr); return { ...pr, ids: [pr.id] };
    }
    if (p[0] === 'prodotti' && p[1]) {
      const pr = doc.prodotti.find(x => x.id === p[1]); if (!pr) throw fail(404, 'Prodotto non trovato');
      if (m === 'PATCH') {
        const c = pick(b, PATCH_PROD);
        if ('qta_totale' in c) c.qta_totale = Math.max(0, +c.qta_totale || 0);
        if ('delta' in b) pr.qta_totale = Math.max(0, (+pr.qta_totale || 0) + (+b.delta || 0));
        Object.assign(pr, c); return pr;
      }
      if (m === 'DELETE') { doc.prodotti = doc.prodotti.filter(x => x !== pr); doc.righe.forEach(r => { if (r.prodotto_id === pr.id) r.prodotto_id = null; }); return { ok: true }; }
    }
    if (p[0] === 'lista' && m === 'PUT') {
      doc.lista = (Array.isArray(b.voci) ? b.voci : []).slice(0, 200).map(v => ({ testo: String(v.testo || '').slice(0, 200), fatto: !!v.fatto })).filter(v => v.testo);
      return doc.lista;
    }
    if (p[0] === 'impostazioni' && m === 'PUT' && !p[1]) {
      // galleria: tengo anche i disegni aggiunti nel frattempo da un altro dispositivo (tranne quelli tolti da questo)
      const prima = doc.impostazioni?.home?.galleria || [], via = new Set(b.rimossi || []), ci = new Set((b.home?.galleria || []).map(g => g.id));
      const extra = prima.filter(g => g.id && !ci.has(g.id) && !via.has(g.id));
      doc.impostazioni = pulisciImp(extra.length && b.home ? { ...b, home: { ...b.home, galleria: [...(b.home.galleria || []), ...extra] } } : b);
      return doc.impostazioni;
    }
    if (p[0] === 'consigli' && m === 'PUT') {
      doc.consigli = Object.fromEntries(Object.entries(b.stato || {}).filter(([k, v]) => /^[a-z0-9-]{1,40}$/.test(k) && ['ce_l_ho', 'nascosto', 'desideri'].includes(v)).slice(0, 100));
      return doc.consigli;
    }
    if (p[0] === 'home' && m === 'PUT') { doc.home = { kit: b.kit ? String(b.kit) : null }; return doc.home; }
    if (p[0] === 'desideri') {
      doc.desideri ||= [];
      if (m === 'POST' && !p[1]) {
        const nome = String(b.nome || '').trim().slice(0, 160); if (!nome) throw fail(400, 'Scrivi cosa desideri');
        const d = { id: uid('des', nome), nome, tipo: b.tipo === 'attrezzo' ? 'attrezzo' : 'kit', note: String(b.note || '').slice(0, 300), offerte: [], creato: new Date().toISOString().slice(0, 10) };
        doc.desideri.push(d); return { ...d, ids: [d.id] };
      }
      const d = doc.desideri.find(x => x.id === p[1]); if (!d) throw fail(404, 'Desiderio non trovato');
      if (m === 'PATCH') {
        const c = pick(b, ['nome', 'tipo', 'note', 'offerte', 'preso']);
        if ('offerte' in c) c.offerte = (Array.isArray(c.offerte) ? c.offerte : []).slice(0, 30).map(o => pick(o, ['id', 'url', 'negozio', 'prezzo', 'valuta', 'spedizione', 'disponibile', 'titolo', 'aggiornato']));
        Object.assign(d, c); return d;
      }
      if (m === 'DELETE') { doc.desideri = doc.desideri.filter(x => x !== d); return { ok: true }; }
    }
    if (p[0] === 'archivio' && m === 'PUT') {
      if (!b || !Array.isArray(b.kit) || !Array.isArray(b.ordini)) throw fail(400, 'Questo non sembra il file atelier.json dell\'app.');
      if ((b.versione || 1) < 3) throw fail(400, 'Questo file è di una versione vecchia: sul PC chiudi la finestra nera, riapri avvia.bat e scarica di nuovo i dati.');
      doc = clona(b); return { ok: true };
    }
    if (p[0] === 'inbox' && p[1] === 'segna' && m === 'POST') {
      doc.inbox ||= {};
      const { nome, ordine_id = null, esito = 'importato' } = b;
      if (esito === 'nuovo') delete doc.inbox[nome]; else doc.inbox[nome] = { esito, ordine_id, quando: new Date().toISOString() };
      return { ok: true };
    }
    throw fail(404, 'Indirizzo API sconosciuto');
  } finally { ID_RIPETI = null; }
}
function applicaERegistra(op) {
  const r = applica(op);
  if (r?.ids) { op.ids = r.ids; }
  return registra(op, r);
}
const DATI = (m, p) => (m === 'POST' && ['import', 'kit', 'prodotti', 'desideri'].includes(p[0]) && !p[1]) || (['PATCH', 'DELETE'].includes(m) && ['ordini', 'kit', 'prodotti', 'desideri'].includes(p[0]) && p[1] && !p[2])
  || (m === 'PUT' && ['lista', 'archivio', 'home', 'impostazioni', 'consigli'].includes(p[0]) && !p[1]) || (m === 'POST' && p[0] === 'inbox' && p[1] === 'segna');

// Per lo schermo: le foto vecchie (sul PC) si mostrano dal link originale finché non sono nel cloud
function perSchermo() {
  const d = clona(doc);
  d.kit.forEach(k => { if (k.immagine && !/^https?:/.test(k.immagine) && location.hostname !== 'localhost') k.immagine = /^https?:/.test(k.immagine_url || '') && /\.(jpe?g|png|webp|gif|avif)(\?|$)|images\?q=/i.test(k.immagine_url) ? k.immagine_url : null; });
  return d;
}

async function router(url, init) {
  const m = (init.method || 'GET').toUpperCase();
  const p = url.pathname.slice(5).split('/').filter(Boolean).map(decodeURIComponent);
  try {
    if (m === 'GET' && p[0] === 'stato') return json(200, perSchermo());
    if (m === 'GET' && p[0] === 'versione') return json(200, { versione: window.ATELIER_VER, su_disco: window.ATELIER_VER });
    if (m === 'GET' && p[0] === 'rete') return json(200, { telefono: true, cloud: true, indirizzi: [location.origin] });
    if (m === 'GET' && p[0] === 'ordini' && !p[1]) {
      const neg = url.searchParams.get('negozio'), num = url.searchParams.get('numero');
      let list = doc.ordini;
      if (neg) { const n = trovaNegozio(neg); list = n ? list.filter(o => o.negozio_id === n.id) : []; }
      if (num) list = list.filter(o => String(o.numero) === num);
      return json(200, list);
    }
    if (DATI(m, p)) {
      const b = await corpo(init);
      const r = applicaERegistra({ m, p, b });
      if (r && typeof r === 'object' && 'ids' in r && !Array.isArray(r)) { const { ids, ...resto } = r; return json(m === 'POST' ? 201 : 200, resto); }
      return json(m === 'POST' ? 201 : 200, r);
    }
    // ---- Foto ----
    if (p[0] === 'foto-cerca' && m === 'GET') {
      if (!navigator.onLine) throw fail(503, 'Per cercare le foto serve internet.');
      const r = await chiamaFunzione({ cerca: url.searchParams.get('q') || '' });
      return json(200, await r.json());
    }
    // ---- Immagini tue: disegni della Home (già trasformati in linee sul dispositivo) e immagine del pulsante Account ----
    if (p[0] === 'impostazioni' && (p[1] === 'immagine' || p[1] === 'sfondo') && m === 'POST') {
      if (!navigator.onLine) throw fail(503, 'Per salvare l\'immagine serve internet.');
      const b = await corpo(init);
      const tipo = b.tipo === 'account' ? 'account' : 'home', ct = tipo === 'account' ? 'image/png' : 'image/webp';
      const nome = `${user.id}/${tipo}-${Date.now()}.${tipo === 'account' ? 'png' : 'webp'}`;
      const blob = b.blob || await (await window.__fetchVero(b.dataUrl)).blob();
      const { error } = await sb.storage.from('foto').upload(nome, blob, { contentType: ct, cacheControl: '31536000' });
      if (error) throw fail(502, 'Immagine non salvata: ' + error.message);
      return json(200, { url: sb.storage.from('foto').getPublicUrl(nome).data.publicUrl });
    }
    // ---- Bacheca Pinterest: elenco dei pin (dal feed RSS della bacheca) e scarico di un'immagine ----
    if (p[0] === 'pinterest' && m === 'POST') {
      if (!navigator.onLine) throw fail(503, 'Per leggere la bacheca serve internet.');
      const b = await corpo(init);
      const r = await chiamaFunzione({ pinterest: String(b.url || '').trim() });
      return json(200, await r.json());
    }
    if (p[0] === 'pinterest-immagine' && m === 'POST') {
      const b = await corpo(init);
      const r = await chiamaFunzione({ url: String(b.url || '').trim() });
      return new Response(await r.blob(), { status: 200, headers: { 'Content-Type': r.headers.get('X-Tipo') || 'image/jpeg' } });
    }
    // ---- Lista desideri: legge prezzo e disponibilità dalla pagina di un negozio ----
    if (p[0] === 'desideri-prezzo' && m === 'POST') {
      if (!navigator.onLine) throw fail(503, 'Per leggere il prezzo serve internet.');
      const b = await corpo(init);
      const link = String(b.url || '').trim();
      if (!/^https?:\/\//i.test(link)) throw fail(400, 'Serve un link che inizia con https://');
      const r = await chiamaFunzione({ prezzo: link });
      return json(200, await r.json());
    }
    if (p[0] === 'kit' && p[1] && m === 'POST' && (p[2] === 'immagine' || p[2] === 'immagine-url')) {
      if (!navigator.onLine) throw fail(503, 'Per salvare una foto serve internet.');
      const k = doc.kit.find(x => x.id === p[1]); if (!k) throw fail(404, 'Kit non trovato');
      const b = await corpo(init);
      let blob, fonte = k.immagine_url || '';
      if (p[2] === 'immagine') blob = b.blob || await (await window.__fetchVero(b.dataUrl)).blob();
      else {
        const link = String(b.url || '').trim();
        if (!/^https?:\/\//i.test(link)) throw fail(400, 'Serve un link che inizia con https://');
        blob = await fotoDaLink(link); fonte = link;
      }
      const urlFoto = await salvaFoto(k.id, blob);
      const r = applicaERegistra({ m: 'PATCH', p: ['kit', k.id], b: { immagine: urlFoto, immagine_url: fonte, foto: { x: 50, y: 50, z: 1 } } });
      return json(200, r);
    }
    // ---- Fatture: online si caricano come file (niente cartella sul Desktop) ----
    if (p[0] === 'inbox') {
      doc.inbox ||= {};
      if (m === 'GET' && !p[1]) {
        let files = [];
        if (navigator.onLine) {
          const { data, error } = await sb.storage.from('fatture').list(user.id, { limit: 500, sortBy: { column: 'created_at', order: 'desc' } });
          if (error) throw fail(502, error.message);
          files = data.filter(f => f.id).map(f => ({ nome: f.name, dimensione: f.metadata?.size, modificato: f.created_at }));
        }
        const perFile = new Map(doc.ordini.filter(o => o.file_fattura).map(o => [o.file_fattura, o.id]));
        files = files.map(f => ({ ...f, importato: doc.inbox[f.nome] || (perFile.has(f.nome) ? { esito: 'gia_presente', ordine_id: perFile.get(f.nome) } : null) }));
        return json(200, { cartella: 'Fatture caricate nell\'app (online)', esiste: true, online: true, files });
      }
      if (m === 'GET' && p[1] === 'file') {
        const { data, error } = await sb.storage.from('fatture').download(`${user.id}/${url.searchParams.get('nome')}`);
        if (error) return json(404, { errore: 'File non trovato' });
        return new Response(data, { status: 200, headers: { 'Content-Type': data.type } });
      }
      if (m === 'POST' && p[1] === 'carica') {
        if (!navigator.onLine) throw fail(503, 'Per caricare una fattura serve internet.');
        const nome = (url.searchParams.get('nome') || 'fattura').replace(/[^\w.\- ()]/g, '_');
        const { error } = await sb.storage.from('fatture').upload(`${user.id}/${nome}`, init.body, { upsert: false, contentType: init.body?.type });
        if (error && !/exists|duplicate/i.test(error.message)) throw fail(502, error.message);
        return json(201, { nome });
      }
      if (m === 'POST' && p[1] === 'cartella') throw fail(400, 'Online non serve una cartella: carica le fatture con il pulsante o trascinandole.');
    }
    throw fail(404, 'Indirizzo API sconosciuto');
  } catch (e) {
    if (!e.status) console.error(e);
    return json(e.status || 500, { errore: e.message });
  }
}

export async function esci() {
  if (coda.length && !confirm('Ci sono modifiche non ancora salvate nel cloud: se esci ora le perdi. Uscire lo stesso?')) return;
  await sb.auth.signOut(); [K.cache, K.coda, K.base].forEach(k => localStorage.removeItem(k)); location.reload();
}

if (CLOUD) await avvia();
