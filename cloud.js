// Barbatos Atelier — modalità "app online" (telefono e PC, anche offline).
// Sul PC con avvia.bat questo file non fa nulla: i dati li gestisce il server locale.
// Online (config.js con l'indirizzo Supabase) fa tre cose:
//   1. accesso con email e password;
//   2. tiene una copia dei dati sul dispositivo (funziona anche senza internet) e la sincronizza col cloud;
//   3. risponde alle chiamate /api/... al posto del server, così il resto dell'app resta uguale.

const CFG = window.ATELIER_CLOUD;
export const CLOUD = !!(CFG && CFG.url && CFG.key);
const CACHE = 'atelier-doc-v1', PEND = 'atelier-pending-v1';
let sb = null, user = null, doc = null, salvataggio = null;

const r2 = n => Math.round((+n || 0) * 100) / 100;
const slug = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
const uid = (prefix, base) => {
  const all = new Set([...doc.ordini, ...doc.kit, ...doc.prodotti, ...doc.negozi, ...doc.righe].map(x => x.id));
  let id = `${prefix}-${slug(base)}`.slice(0, 60), n = 2;
  while (all.has(id)) id = `${prefix}-${slug(base)}-${n++}`.slice(0, 64);
  return id;
};
const vuoto = () => ({ versione: 1, negozi: [], ordini: [], righe: [], prodotti: [], kit: [], lista: [], inbox: {}, meta: { creato: new Date().toISOString() } });

function caricaScript(src) {
  return new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error('Non riesco a caricare ' + src)); document.head.append(s); });
}

// ---------- Accesso ----------
function schermataAccesso(msg = '') {
  return new Promise(resolve => {
    const d = document.createElement('div'); d.className = 'login';
    d.innerHTML = `<form class="login-box">
      <img src="/logo-grande.svg" alt="Barbatos Atelier" class="login-logo">
      <p class="muted">Accedi per vedere i tuoi kit su questo dispositivo.</p>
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

// ---------- Sincronizzazione ----------
function salvaLocale(pendente = true) {
  localStorage.setItem(CACHE, JSON.stringify(doc));
  if (pendente) localStorage.setItem(PEND, '1');
  clearTimeout(salvataggio); salvataggio = setTimeout(sincronizza, 800);
}
export function statoRete() { return { online: navigator.onLine, pendente: !!localStorage.getItem(PEND), utente: user?.email } }
async function sincronizza() {
  if (!user || !navigator.onLine || !localStorage.getItem(PEND)) return segnala();
  doc.meta = { ...(doc.meta || {}), aggiornato: new Date().toISOString() };
  const { error } = await sb.from('atelier').upsert({ user_id: user.id, doc, aggiornato: doc.meta.aggiornato });
  if (!error) { localStorage.removeItem(PEND); localStorage.setItem(CACHE, JSON.stringify(doc)); }
  segnala(error);
}
function segnala(error) { window.dispatchEvent(new CustomEvent('atelier-sync', { detail: { ...statoRete(), errore: error?.message } })); }

async function scaricaDalCloud() {
  const { data, error } = await sb.from('atelier').select('doc, aggiornato').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  return data;
}

// ---------- Avvio ----------
async function avvia() {
  await caricaScript('/vendor/supabase.js');
  sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true } });
  const { data: { session } } = await sb.auth.getSession();
  user = session?.user || null;
  const cache = localStorage.getItem(CACHE);
  if (!user) {
    if (!navigator.onLine && cache) { doc = JSON.parse(cache); } // offline: mostra l'ultima copia
    else user = await schermataAccesso();
  }
  if (!doc) doc = cache ? JSON.parse(cache) : null;
  if (user && navigator.onLine) {
    try {
      const remoto = await scaricaDalCloud();
      if (remoto && !(localStorage.getItem(PEND) && doc)) doc = remoto.doc;   // il cloud vince, salvo modifiche fatte offline
      else if (!remoto && !doc) { doc = vuoto(); localStorage.setItem(PEND, '1'); }
    } catch (e) { console.warn('Cloud non raggiungibile, uso la copia locale', e); }
  }
  if (!doc) doc = vuoto();
  try { const { migra } = await import('./migrazioni.js'); if (migra(doc)) localStorage.setItem(PEND, '1'); } catch (e) { console.warn(e); }
  localStorage.setItem(CACHE, JSON.stringify(doc));
  sincronizza();
  window.addEventListener('online', sincronizza);
  window.addEventListener('offline', () => segnala());
  // Il service worker rende l'app installabile e utilizzabile offline
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(e => console.warn('SW', e));
  // Sostituisce le chiamate /api/ con il router locale
  const fetchVero = window.fetch.bind(window);
  window.fetch = (input, init = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if (url.origin === location.origin && url.pathname.startsWith('/api/')) return router(url, init);
    return fetchVero(input, init);
  };
}

// ---------- Router: le stesse API del server locale ----------
const json = (status, data) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const fail = (status, msg) => Object.assign(new Error(msg), { status });
const pick = (src, keys) => Object.fromEntries(keys.filter(k => k in src).map(k => [k, src[k]]));
const STATI_KIT = ['in_arrivo', 'da_montare', 'in_montaggio', 'montato', 'panel_lining', 'decal', 'top_coat'];
const PATCH_KIT = ['tipo', 'immagine_url', 'parti', 'guida', 'nome', 'marca', 'linea', 'scala', 'serie', 'materiale', 'pezzi', 'runner', 'altezza_cm', 'stato', 'colori', 'note', 'immagine'];
const PATCH_PROD = ['nome', 'marca', 'categoria', 'livello', 'note', 'qta_totale'];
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
      p.qta_totale += qta; riga.prodotto_id = p.id;
    } else if (riga.tipo === 'kit') {
      for (let k = 0; k < qta; k++) {
        const kit = { id: uid('kit', riga.descrizione), tipo: rg.tipo_kit === 'figure' ? 'figure' : 'kit', nome: riga.descrizione, marca: rg.marca || '', linea: rg.grado || rg.linea || '', scala: rg.scala || '',
          serie: '', materiale: '', pezzi: null, runner: null, stato: ordine.stato === 'consegnato' ? 'da_montare' : 'in_arrivo', ordine_id: ordine.id, colori: '', note: '' };
        doc.kit.push(kit); creati.kit.push(kit.id); riga.kit_id = kit.id;
      }
    }
    doc.righe.push(riga);
  });
  return { ordine, creati };
}

async function caricaFoto(k, blob, ext) {
  const nome = `${user.id}/${k.id}-${Date.now()}.${ext}`;
  const { error } = await sb.storage.from('foto').upload(nome, blob, { contentType: blob.type || 'image/jpeg' });
  if (error) throw fail(502, 'Foto non salvata: ' + error.message);
  return sb.storage.from('foto').getPublicUrl(nome).data.publicUrl;
}

async function router(url, init) {
  const m = (init.method || 'GET').toUpperCase();
  const p = url.pathname.slice(5).split('/').filter(Boolean).map(decodeURIComponent);
  try {
    if (m === 'GET' && p[0] === 'stato') {
      // foto con link ma non ancora salvate: online si usano direttamente dal sito
      doc.kit.forEach(k => { if (!k.immagine && k.immagine_url) k.immagine = k.immagine_url; });
      return json(200, doc);
    }
    if (m === 'GET' && p[0] === 'versione') return json(200, { versione: window.ATELIER_VER, su_disco: window.ATELIER_VER });
    if (m === 'GET' && p[0] === 'rete') return json(200, { telefono: true, cloud: true, indirizzi: [location.origin] });
    if (m === 'GET' && p[0] === 'ordini' && !p[1]) {
      const neg = url.searchParams.get('negozio'), num = url.searchParams.get('numero');
      let list = doc.ordini;
      if (neg) { const n = trovaNegozio(neg); list = n ? list.filter(o => o.negozio_id === n.id) : []; }
      if (num) list = list.filter(o => String(o.numero) === num);
      return json(200, list);
    }
    if (m === 'POST' && p[0] === 'import') { const r = importa(await corpo(init)); salvaLocale(); return json(201, r); }
    if (p[0] === 'ordini' && p[1]) {
      const o = doc.ordini.find(x => x.id === p[1]); if (!o) throw fail(404, 'Ordine non trovato');
      if (m === 'PATCH') {
        Object.assign(o, pick(await corpo(init), PATCH_ORD)); if (o.cambio_eur) o.cambio_eur = +o.cambio_eur; ricalcolaOrdine(o);
        if (o.stato === 'consegnato') doc.kit.filter(k => k.ordine_id === o.id && k.stato === 'in_arrivo').forEach(k => { k.stato = 'da_montare'; });
        salvaLocale(); return json(200, o);
      }
      if (m === 'DELETE') {
        doc.righe.filter(r => r.ordine_id === o.id).forEach(r => { const pr = r.prodotto_id && doc.prodotti.find(x => x.id === r.prodotto_id); if (pr) pr.qta_totale -= r.qta; });
        doc.prodotti = doc.prodotti.filter(x => x.qta_totale > 0); doc.righe = doc.righe.filter(r => r.ordine_id !== o.id);
        doc.kit.forEach(k => { if (k.ordine_id === o.id) k.ordine_id = null; }); doc.ordini = doc.ordini.filter(x => x.id !== o.id);
        salvaLocale(); return json(200, { ok: true });
      }
    }
    if (p[0] === 'kit') {
      if (m === 'POST' && !p[1]) {
        const b = await corpo(init); if (!b.nome) throw fail(400, 'Serve il nome del kit');
        const k = { id: uid('kit', b.nome), tipo: 'kit', stato: 'da_montare', pezzi: null, runner: null, ordine_id: null, colori: '', note: '', ...pick(b, PATCH_KIT) };
        doc.kit.push(k); salvaLocale(); return json(201, k);
      }
      const k = doc.kit.find(x => x.id === p[1]); if (!k) throw fail(404, 'Kit non trovato');
      if (m === 'PATCH' && !p[2]) {
        const b = pick(await corpo(init), PATCH_KIT);
        if (b.stato && !STATI_KIT.includes(b.stato)) throw fail(400, 'Stato non valido');
        if (b.stato && b.stato !== k.stato) (k.storico ||= []).push({ stato: b.stato, data: new Date().toISOString().slice(0, 10) });
        Object.assign(k, b); salvaLocale(); return json(200, k);
      }
      if (m === 'POST' && p[2] === 'immagine') {
        if (!navigator.onLine) throw fail(503, 'Per caricare una foto serve internet.');
        const { dataUrl } = await corpo(init);
        const blob = await (await fetch(dataUrl)).blob();
        k.immagine = await caricaFoto(k, blob, 'jpg'); salvaLocale(); return json(200, k);
      }
      if (m === 'POST' && p[2] === 'immagine-url') {
        const { url: link } = await corpo(init);
        if (!/^https:\/\//i.test(link || '')) throw fail(400, 'Serve un link che inizia con https://');
        if (!/\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(link) && !/\/(cdn|images?|files)\//i.test(link))
          throw fail(422, 'Dal telefono serve il link diretto della foto: tieni premuto sulla foto → "Copia indirizzo immagine".');
        k.immagine = link; k.immagine_url = link; salvaLocale(); return json(200, k);
      }
      if (m === 'DELETE') { doc.kit = doc.kit.filter(x => x !== k); salvaLocale(); return json(200, { ok: true }); }
    }
    if (p[0] === 'prodotti' && !p[1] && m === 'POST') {
      const b = await corpo(init); if (!b.nome) throw fail(400, 'Serve il nome');
      const pr = { id: uid('p', b.codice || b.nome), codice: b.codice || '', nome: b.nome, marca: b.marca || '', categoria: b.categoria || 'Altro', qta_totale: +b.qta_totale || 1, livello: 'pieno', note: b.note || '', senza_fattura: true };
      doc.prodotti.push(pr); salvaLocale(); return json(201, pr);
    }
    if (p[0] === 'prodotti' && p[1] && m === 'PATCH') {
      const pr = doc.prodotti.find(x => x.id === p[1]); if (!pr) throw fail(404, 'Prodotto non trovato');
      Object.assign(pr, pick(await corpo(init), PATCH_PROD)); salvaLocale(); return json(200, pr);
    }
    if (p[0] === 'lista' && m === 'PUT') {
      const b = await corpo(init);
      doc.lista = (Array.isArray(b.voci) ? b.voci : []).slice(0, 200).map(v => ({ testo: String(v.testo || '').slice(0, 200), fatto: !!v.fatto })).filter(v => v.testo);
      salvaLocale(); return json(200, doc.lista);
    }
    // Importa l'archivio del PC (file data/atelier.json)
    if (p[0] === 'archivio' && m === 'PUT') {
      const b = await corpo(init);
      if (!b || !Array.isArray(b.kit) || !Array.isArray(b.ordini)) throw fail(400, 'Questo non sembra il file atelier.json dell\'app.');
      if ((b.versione || 1) < 3) throw fail(400, 'Questo file è di una versione vecchia: sul PC chiudi la finestra nera, riapri avvia.bat e scarica di nuovo i dati.');
      doc = b; const { migra } = await import('./migrazioni.js'); migra(doc); salvaLocale(); return json(200, { ok: true });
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
      if (m === 'POST' && p[1] === 'segna') {
        const { nome, ordine_id = null, esito = 'importato' } = await corpo(init);
        if (esito === 'nuovo') delete doc.inbox[nome]; else doc.inbox[nome] = { esito, ordine_id, quando: new Date().toISOString() };
        salvaLocale(); return json(200, { ok: true });
      }
      if (m === 'POST' && p[1] === 'cartella') throw fail(400, 'Online non serve una cartella: carica le fatture con il pulsante o trascinandole.');
    }
    throw fail(404, 'Indirizzo API sconosciuto');
  } catch (e) {
    if (!e.status) console.error(e);
    return json(e.status || 500, { errore: e.message });
  }
}

export async function esci() { await sb.auth.signOut(); localStorage.removeItem(CACHE); localStorage.removeItem(PEND); location.reload(); }

if (CLOUD) await avvia();
