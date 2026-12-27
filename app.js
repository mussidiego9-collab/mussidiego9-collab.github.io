// Barbatos Atelier — interfaccia. JavaScript semplice, nessuna libreria.
import { CLOUD, esci, statoRete, sincronizzaOra } from './cloud.js';
import { daCatalogo, TIPICA } from './catalogo.js';
import { COLORI, PRODOTTI, CASA, METODI, FASI, ANTIPANICO, FIGURE, REGOLE, consiglia, passi, fasiDi, daMontare, lineaPer, notaParte, FASI_OPZIONALI, opzioniDi, saltate, statiDelKit } from './guida.js';
import { icoSez, icoProdotto, iconaProdotto, icoOggetto, icoOggettoCol } from './icone.js';
import { aggiornaMenu } from './menu.js';
import { FAQ, CATEGORIE, cerca as cercaGuida, spezza } from './chiedi.js';
import { imp, applica as applicaImp, animazioni, TEMI, ACCENTI, CARATTERI, TESTI, ANIMAZIONI, STILI, ENTRATE, EFFETTI, ROTAZIONI, AVVII, SET_SUONI, EVENTI_SUONO, FONDALI, FORME_AUREOLA, PRESET, coloreAccento } from './impostazioni.js';
import { MECHA_SVG } from './mecha.js';
import { suona, ultimoSuono } from './suoni.js';
import { consigliati, PRIORITA } from './consigli.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = n => (+n || 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
const money = (n, v) => v === 'EUR' ? eur(n) : `${(+n).toLocaleString('it-IT')} ${v === 'JPY' ? '¥' : esc(v)}`;
const dataIt = d => d ? new Date(d + 'T12:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const APP_VER = '0.15.1';
const NOVITA = [
  'Fatture Japanworld (e di tanti altri negozi italiani con lo stesso modulo): ora l\'app legge da sola negozio, kit e totale, con i prezzi IVA inclusa. Funziona anche con la foto della fattura.',
  'Guida rifatta: ora le linee si fanno sui pezzi staccati, prima del montaggio, con istruzioni numerate ed errori comuni in ogni step.',
  'Con il Tamiya c\'è la fase del lucido prima, con un giorno di attesa. Con il GM01 invece le linee vanno prima di ogni spray.',
  'Nuovo metodo GM01 a punta fine, consigliato sui kit in ABS e su quelli già montati.',
  'Nuova fase Chisel (facoltativa) e tabella che dice quale lima o spugna usare per ogni sbavatura.',
  'Scontrini del negozio: se c\'è solo il totale, scrivi cosa hai comprato e l\'app capisce da sola kit e materiali e divide il totale (stima che puoi correggere).',
  'Pennarelli scritti a mano: prendono icona e colore anche se la categoria era generica.',
  'Pulsanti sistemati: nella scheda del kit, in Spese, Consigliati e Colori un riquadro invisibile li copriva e non rispondevano.',
  'Tasto indietro del telefono: chiude la scheda, il menu o lo studio aperti invece di cambiare pagina, e non serve più premerlo due volte.',
  'Scorrimento: con una scheda aperta scorre solo la scheda; l\'ultimo pulsante di ogni pagina non finisce più sotto ai tasti tondi.',
  'Disegni dalle immagini: niente più righe dritte inutili lungo i bordi (cornici e riquadri delle schede).',
  'Studio Home sul PC: ora si apre al centro e occupa tutto lo schermo, con la Home simulata grande a sinistra e le regolazioni a destra. Un solo scorrimento, niente più blocchi su e giù.',
  'Nello studio, quando cambi disegno, ci sono di nuovo tutti i filtri: Da Pinterest, A colori, Scribble, Gundam e Serie.',
  'Cartella del PC: "Rifai con le linee nuove" anche per i disegni nati dalle immagini della cartella.',
  'Disegni dalle immagini più precisi: dove un contorno nero dava due linee vicine ora ce n\'è una sola, le linee sono più dritte e pulite, le scritte e le didascalie dei poster vengono tolte (quasi sempre), i colori restano quelli dei pezzi. Per rifare i pin già trasformati: Impostazioni › Home e sfondo › Disegni automatici › "Rifai con le linee nuove".',
  'Impostazioni rifatte più pulite: in cima vedi la tua Home e apri lo studio, sotto un elenco semplice. Galleria e disegni automatici hanno la loro pagina.',
  'Disegni dalle immagini: ora prendo le linee anche nelle parti scure o nere del Gundam (prima restavano vuote), con una soglia che si adatta zona per zona.',
  'Linee più nette nei disegni che l\'app crea da sola (Pinterest, cartella, immagini che carichi): prima appiattisco le superfici, poi chiudo le linee aperte così ogni placca è chiusa, tolgo i pezzetti sparsi e marco di più la sagoma esterna. In Impostazioni › Home e sfondo › Bacheca Pinterest c\'è "Rifai con le linee nuove" per i pin già trasformati.',
  'Impostazioni in ordine: la prima pagina ha cinque sezioni (Home e sfondo, Aspetto, Suoni, Avvio e animazioni, Account) e tocchi quella che ti serve.',
  'Studio Home: tocchi un disegno e si apre una Home simulata, come sul telefono o sul PC, che cambia mentre scegli sfondo, colori, stile delle linee, entrata, effetto, aureola, grandezza e posizione. Poi "Applica alla Home".',
  'Preset: dallo studio salvi il look che hai creato con un nome. Ne metti fino a 10 in rotazione e a ogni apertura la Home ne mostra uno a caso (mai lo stesso due volte di fila).',
  'Tolti dal tuo account i vecchi disegni doppi: la galleria riparte pulita.',
  'Bacheca Pinterest: in Impostazioni › Home incolli il link della tua bacheca pubblica e da quel momento ogni pin che salvi diventa da solo un disegno della galleria (a un colore e a colori), sul telefono e sul PC.',
  'Galleria con due tendine nuove, "Gundam" e "Serie": scegli ad esempio God Gundam o Iron-Blooded Orphans e vedi solo quei disegni. Il nome lo riconosco da solo (anche per i disegni tuoi: se rinomini un disegno, cambia anche il filtro).',
  'Cartella collegata: se ci trovo un pacchetto .zip di disegni pronti (anche nella sottocartella PACCHETTI) lo importo da solo, una volta sola.',
  'Home a tutto schermo: il disegno riempie tutto lo spazio libero, sopra il kit in evidenza e le scorciatoie (o fino in fondo se le togli), e la Home non scorre più. I disegni sono ritagliati attorno al Gundam, senza bordi vuoti.',
  'Il logo in alto e lo stemma dell\'account cambiano colore con il set e con il colore che scegli tu.',
  'Corretti i disegni doppi: le immagini che sono già disegni (sfondo trasparente, come quelle dei pacchetti) entrano nella galleria così come sono, senza essere ritrasformate. La cartella di un pacchetto estratto non viene più ritrasformata, e con la galleria piena restano sempre i disegni più nuovi.',
  'Foto trasformate in disegni con linee nette, come un disegno vettoriale: solo i contorni dei pezzi, nei loro colori, senza zone piene. Vale anche per le foto che carichi tu e per la cartella collegata, e ogni disegno si centra da solo ignorando scritte e firme.',
  'Set pronti ispirati alle serie (Tekkadan, Federazione, Zeon, Celestial Being, Shuffle Alliance, Cosmic Era, Mercurio, Destroy Mode, Newtype): un tocco e cambiano tema, colori, scrittura, fondale e suoni. Poi personalizzi tutto tu.',
  'Più temi e colori ispirati alle serie, e un colore principale che scegli tu con la tavolozza. Il disegno della Home e il fondale possono avere un colore tutto loro, anche in Progetto tecnico.',
  'Disegni rifatti con linee sottili e pulite, sempre centrati, e più grandi sul PC. Molti hanno due versioni: a un colore (il tuo) e con i loro colori iconici. Il God Gundam a colori ha già l\'aureola dentro il disegno.',
  'Nuovi disegni scribble e con gli occhi al neon. L\'aureola animata ora può anche restare ferma.',
  'Il pacchetto dei disegni sostituisce da solo quelli vecchi. Cartella collegata (PC con Chrome o Edge): ogni immagine nuova che metti nella cartella diventa da sola un disegno.',
  'Quando carichi una foto vedi subito le versioni a un colore, a colori e scribble, e scegli quali tenere. Filtri nella galleria per trovare i disegni.',
  'Nuovi fondali (nebulosa, velocità, pioggia di dati, orizzonte, circuiti), nuovi stili di scrittura, nuove entrate ed effetti continui.',
  'Aureola rifatta come l\'anello del God Gundam: fasce di luce gialle, arancio e rosse che girano piano. Si accende e si spegne per ogni disegno, e puoi scegliere anello, raggi o entrambi.',
  'La manata: un mecha originale a linee che carica il colpo, ti tira una manata con il palmo aperto, fa tremare lo schermo e resta lì fermo, con gli occhi rossi.',
  'Importa in un colpo solo un pacchetto di disegni già pronti (galleria.json): nomi, aureole e immagine dell\'Account si impostano da soli.',
  'Fondali originali per la Home: spazio, hangar, corazza a esagoni, particelle, radar, colonia spaziale, tramonto su Marte, tavola tecnica.',
  'Nuovi set di suoni: Vintage \'79, Anni \'80 FM, e set ispirati alle serie (Ferro e sangue, Particelle GN, Fighter, Cosmic Era, Mercurio).',
  'Galleria di disegni per la Home: carica le immagini dei Gundam che preferisci (anche più insieme), l\'app le trasforma in linee. Puoi sceglierne uno o farli girare a ogni apertura o ogni giorno.',
  'Animazioni del disegno: discesa dall\'alto con atterraggio, manata che carica, colpisce e resta ferma, scansione; effetti respiro, bagliore e disturbo.',
  'Aureola dietro al disegno (perfetta per il God Gundam): colore a scelta o tutti i colori, grandezza, altezza e numero di raggi.',
  'Suoni più forti (volume fino al 150%) e 6 set diversi: Plancia, Mobile Suit, Newtype, Retro 8-bit, Minimal e uno segreto. Scegli anche quando suonare.',
  'Avvio "Tocca per accendere": un tocco e senti il reattore partire.',
  'Pulsante Account con un\'immagine tua (es. lo stemma Tekkadan).',
  'Quando togli una fase a un kit (es. panel lining) la scheda resta dove sei, non torna in cima.',
  'Qualche segreto nascosto nell\'app… prova a toccare più volte le cose. 😉',
  'Impostazioni (nel menu): tema, colore principale, stile di scrittura, grandezza del testo, animazioni e suoni.',
  'Home personalizzabile: disegno di sfondo (Gundam, il tuo logo o una TUA immagine trasformata in linee), 4 stili, e puoi togliere il kit in evidenza, i numeri e il saluto.',
  'L\'app si apre sempre sulla Home.',
  'Per ogni kit puoi scegliere quali fasi fare (panel lining, decal, top coat): la percentuale e la lista della spesa si adattano.',
  'Nuova sezione Acquisti consigliati: cosa comprare, perché, e su quali dei tuoi kit lo useresti. Un tocco e va nella lista desideri.',
  'Chiedi alla guida molto più ricca: 45 risposte per argomento, capisce le domande lunghe e ti dice colori del kit, cosa comprare e a che punto sei.',
  'Grafici delle spese: mese per mese, divisi tra kit, materiali e spese extra.',
  'Suoni in stile plancia mecha (originali, si spengono nelle Impostazioni) e animazione quando completi una fase.',
  'Colori del panel lining pronti appena aggiungi un kit (anche se è ancora in arrivo): MG Barbatos, HG Calibarn, Gurren Lagann, Lazengann e tanti altri kit famosi.',
  'Nella scheda Colori della guida puoi correggere i colori del tuo kit con un tocco.',
  'Hangar con ricerca, filtri (stato, Bandai o third party, grado, scala) e ordinamento per data d\'acquisto, prezzo, nome o stato.',
  'Lettore fatture migliorato: legge le ricevute dei negozi online (es. MetaLife, Shop Pay) con articoli, spedizione e totale.',
  'Nuova icona dell\'app (la testa del Barbatos): sul telefono e sul PC arriva da sola, oppure reinstallando l\'app.',
  'Nuova Home: il kit in evidenza con il pulsante "Riprendi da qui" che ti porta dritto allo step dove eri rimasto.',
  'Menu a tendina con un\'icona per ogni sezione, al posto della barra in basso.',
  'Chiedi alla guida: negli step scrivi un dubbio (es. "prima delle decal devo dare il lucido?") e ti porto alla risposta.',
  'Lista desideri per kit e attrezzi: cerca nei negozi, incolla il link e confronta prezzo e spedizione.',
  'Magazzino con le icone: pennarelli e panel liner col loro colore vero e il codice.',
]
const RIDOTTO = () => animazioni() !== 'piene';
const FERMO = () => animazioni() === 'nessuna';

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
const nomeStato = k => k.tipo === 'figure' ? (k.stato === 'in_arrivo' ? 'In arrivo' : 'In collezione') : k.stato === 'top_coat' && saltate(k).size ? 'Finito' : STATI[statoIdx(k.stato)]?.nome;
// Gli stati da mostrare sulla barra di avanzamento del kit (senza le fasi che hai scelto di saltare)
const traccia = k => { const i = statoIdx(k.stato); return statiDelKit(k, STATI).filter(s => statoIdx(s.id) >= 2).map(s => `<i class="${statoIdx(s.id) <= i ? 'on' : ''}" title="${esc(s.id === 'top_coat' && saltate(k).size ? 'Finito' : s.nome)}"></i>`).join(''); };
const pctDi = pr => pr.totale ? pr.fatti / pr.totale : 1;
const LIVELLI = [['pieno', 'Pieno'], ['meta', 'Metà'], ['basso', 'Quasi finito'], ['finito', 'Finito']];

let DB = null;
async function api(path, opts = {}) {
  const r = await fetch('/api/' + path, { headers: { 'Content-Type': 'application/json' }, ...opts, body: opts.body && JSON.stringify(opts.body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.errore || 'Errore ' + r.status);
  return j;
}
async function reload() { DB = await api('stato'); if (!IMP_SALVO && DB.impostazioni && Object.keys(DB.impostazioni).length) { applicaImp(DB.impostazioni); aggiornaAccount(); } }
function toast(msg, big = false) {
  const t = $('#toast'); t.innerHTML = big ? `<small>SISTEMA</small>${esc(msg)}` : esc(msg); t.className = 'toast' + (big ? ' big' : ''); t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, big ? 3200 : 2200);
}
const negozio = id => DB.negozi.find(n => n.id === id) || { nome: id || '—' };
const ordineDi = k => DB.ordini.find(o => o.id === k.ordine_id);
const prezzoKit = k => { const r = DB.righe.find(r => r.kit_id === k.id); return r ? r.totale_eur / (r.qta || 1) : null; };
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const prodotto = cod => DB.prodotti.find(p => norm(p.codice) === norm(cod)) || DB.prodotti.find(p => p.id === 'p-' + String(cod).toLowerCase().replace(/[^a-z0-9]+/g, '-'));
// Il tuo prodotto che corrisponde a una voce della guida: per codice, altrimenti riconosciuto dal nome (prima quelli non finiti)
const prodottoDi = P => (P?.dentro && prodotto(P.dentro)) || (P?.trova && DB.prodotti.filter(p => P.trova.test(`${p.codice || ''} ${p.nome || ''}`)).sort((a, b) => (a.livello === 'finito') - (b.livello === 'finito'))[0]) || null;
function possesso(chiave) {
  const P = PRODOTTI[chiave]; if (!P) return { nome: chiave, ok: false };
  const p = prodottoDi(P);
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
// Foto del kit con l'inquadratura scelta (x, y in %, z = zoom). Se la foto non si carica resta la sagoma.
const vistaFoto = f => { const x = f?.x ?? 50, y = f?.y ?? 50, z = f?.z ?? 1;
  return `object-fit:${f?.tutta ? 'contain' : 'cover'};object-position:${x}% ${y}%;transform:scale(${z});transform-origin:${x}% ${y}%`; };
const kitImg = k => k.immagine
  ? `${mechaSvg()}<img src="${esc(k.immagine)}" alt="${esc(k.nome)}" loading="lazy" decoding="async" style="${vistaFoto(k.foto)}" onerror="this.remove()">`
  : mechaSvg();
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
// Ricerca, filtri e ordinamento (restano finché l'app è aperta)
const HK = { q: '', ordine: 'recenti', stato: '', marca: '', grado: '', scala: '', aperto: false };
const TERZI = k => !/bandai|tamashii|premium bandai|p-bandai/i.test(k.marca || '');
function gradoDi(k) {
  if (k.tipo === 'figure') return 'Figure';
  const m = `${k.linea || ''} ${k.nome || ''}`.match(/\b(MGEX|MGSD|PG|MG|RG|HGUC|HG|EG|SDEX|SD|RE\/100|FM|Full Mechanics|RMD|MB)\b/i);
  if (m) { const g = m[1].toUpperCase(); return g === 'HGUC' ? 'HG' : g === 'FULL MECHANICS' ? 'FM' : g; }
  return (k.linea || '').trim().split(/[\s(·,]+/)[0] || 'Altro';
}
const dataKit = k => ordineDi(k)?.data || k.storico?.[0]?.data || '';
const GRUPPI_STATO = { arrivo: ['in_arrivo'], montare: ['da_montare'], corso: ['in_montaggio', 'montato', 'panel_lining', 'decal'], finiti: ['top_coat'] };
function kitFiltrati() {
  const q = norm(HK.q);
  let l = DB.kit.filter(k => (!q || [k.nome, k.marca, k.linea, k.serie, k.scala, k.note, gradoDi(k), nomeStato(k)].some(v => norm(v).includes(q)))
    && (!HK.stato || (HK.stato === 'figure' ? k.tipo === 'figure' : k.tipo !== 'figure' && GRUPPI_STATO[HK.stato].includes(k.stato)))
    && (!HK.marca || (HK.marca === 'terzi') === TERZI(k))
    && (!HK.grado || gradoDi(k) === HK.grado)
    && (!HK.scala || (k.scala || '—') === HK.scala));
  const pz = k => prezzoKit(k) ?? -1;
  const ord = {
    recenti: (a, b) => dataKit(b).localeCompare(dataKit(a)), vecchi: (a, b) => (dataKit(a) || '9').localeCompare(dataKit(b) || '9'),
    caro: (a, b) => pz(b) - pz(a), economico: (a, b) => (pz(a) < 0 ? 1e9 : pz(a)) - (pz(b) < 0 ? 1e9 : pz(b)),
    nome: (a, b) => a.nome.localeCompare(b.nome), stato: (a, b) => (a.tipo === 'figure') - (b.tipo === 'figure') || statoIdx(b.stato) - statoIdx(a.stato),
  }[HK.ordine];
  return l.sort(ord);
}
const filtriAttivi = () => ['stato', 'marca', 'grado', 'scala'].filter(f => HK[f]).length;
function cardKit(k, n) {
  const i = statoIdx(k.stato), o = ordineDi(k), pr = progresso(k), prezzo = prezzoKit(k);
  const badge = k.stato === 'in_arrivo'
    ? `<span class="badge arrivo">In arrivo${o?.arrivo_previsto ? ' · ' + dataIt(o.arrivo_previsto) : ''}</span>`
    : `<span class="badge">${esc(nomeStato(k))}</span>`;
  return `<article class="kit brk" data-kit="${esc(k.id)}" style="--i:${n}">
      <div class="img">${kitImg(k)}${k.immagine ? '' : `<span class="nofoto" data-cercafoto="${esc(k.id)}">🔍 Trova la foto</span>`}<span class="sweep"></span>${badge}${/^1\/\d+$/.test(k.scala || '') ? `<span class="badge r">${esc(k.scala)}</span>` : k.tipo === 'figure' ? '<span class="badge r">Figure</span>' : ''}
        <span class="unit">${esc(gradoDi(k))}${TERZI(k) ? ' · 3RD' : ''}</span></div>
      <div class="body"><div><div class="name">${esc(k.nome)}</div>
        <div class="meta">${esc([k.marca, k.linea].filter(Boolean).join(' · '))}</div>
        <div class="meta2">${[dataKit(k) && dataIt(dataKit(k)), prezzo != null && eur(prezzo)].filter(Boolean).join(' · ')}</div></div>
        ${k.tipo === 'figure' ? `<div class="track-label"><span>Action figure già finita</span><span>◆</span></div>` : `
        <div class="track">${traccia(k)}</div>
        <div class="track-label"><span>${esc(nomeStato(k))}</span><span>${pr ? (pr.totale ? `step ${pr.fatti}/${pr.totale}` : '100%') : ''}</span></div>`}
        <a class="btn small go" href="#/guida/${esc(k.id)}" data-stop>${k.tipo === 'figure' ? 'Consigli di cura' : 'Apri la guida'} →</a>
      </div></article>`;
}
function grigliaKit() {
  const l = kitFiltrati();
  return `<div class="kres muted small">${l.length === DB.kit.length ? `${l.length} ${l.length === 1 ? 'unità' : 'unità'}` : `${l.length} su ${DB.kit.length} unità`}${filtriAttivi() || HK.q ? ' · <button class="linkbtn" data-hkreset>Togli ricerca e filtri</button>' : ''}</div>
  <div class="grid">${l.map(cardKit).join('') || `<div class="empty">Nessun kit corrisponde${HK.q ? ` a "<b>${esc(HK.q)}</b>"` : ''}. Prova a togliere qualche filtro.</div>`}
  ${!HK.q && !filtriAttivi() ? '<article class="kit add brk" data-add="1"><div>＋ Aggiungi un kit a mano</div></article>' : ''}</div>`;
}
function filtriKit() {
  const opz = (campo, voci) => `<div class="fgr"><span class="k">${{ stato: 'STATO', marca: 'MARCA', grado: 'GRADO', scala: 'SCALA' }[campo]}</span><div class="fch">${[['', 'Tutti'], ...voci].map(([v, l]) => `<button class="${HK[campo] === v ? 'on' : ''}" data-hkf="${campo}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div></div>`;
  const gradi = [...new Set(DB.kit.map(gradoDi))].sort(), scale = [...new Set(DB.kit.map(k => k.scala || '—'))].sort();
  return `<div class="filtri ${HK.aperto ? '' : 'chiusi'}" id="hkfiltri">
    ${opz('stato', [['arrivo', 'In arrivo'], ['montare', 'Da montare'], ['corso', 'In lavorazione'], ['finiti', 'Finiti'], ['figure', 'Action figure']])}
    ${opz('marca', [['bandai', 'Bandai'], ['terzi', 'Third party']])}
    ${opz('grado', gradi.map(g => [g, g]))}
    ${scale.length > 1 ? opz('scala', scale.map(x => [x, x === '—' ? 'Non indicata' : x])) : ''}</div>`;
}
function viewHangar() {
  const veri = DB.kit.filter(k => k.tipo !== 'figure');
  const montati = veri.filter(k => statoIdx(k.stato) >= statoIdx('montato')).length;
  const arrivo = DB.kit.filter(k => k.stato === 'in_arrivo').length;
  const spesaKit = DB.righe.filter(r => r.tipo === 'kit').reduce((a, r) => a + r.totale_eur, 0);
  const n = filtriAttivi();
  return `${titolo('SYS·01 / HANGAR', 'HANGAR', '', 'I tuoi kit e a che punto sei con ognuno. Clicca un kit per aprire la scheda, oppure la guida per montarlo.')}
  <div class="tiles">${tile('Unità nell\'hangar', DB.kit.length)}${tile('Kit montati', montati, `su ${veri.length}`)}${tile('In arrivo', arrivo)}${tile('Speso in kit e figure', spesaKit, '', 'eur')}</div>
  <div class="hk-bar">
    <div class="cerca brk"><span>⌕</span><input id="cercakit" type="search" placeholder="Cerca: nome, marca, grado, serie…" value="${esc(HK.q)}" autocomplete="off" enterkeyhint="search"></div>
    <div class="hk-ctl"><button class="btn small ${n ? 'on' : ''}" data-hkapri aria-expanded="${HK.aperto}">⚲ Filtri${n ? ` · ${n}` : ''}</button>
      <label class="ordsel"><span class="muted small">Ordina</span><select id="hkordine">${[['recenti', 'Comprati di recente'], ['vecchi', 'Comprati per primi'], ['caro', 'Prezzo: dal più caro'], ['economico', 'Prezzo: dal più economico'], ['nome', 'Nome A-Z'], ['stato', 'Più avanti col montaggio']].map(([v, l]) => `<option value="${v}" ${HK.ordine === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
  </div>
  ${filtriKit()}
  <div id="kitgrid">${grigliaKit()}</div>`;
}
const aggiornaGriglia = () => { const g = $('#kitgrid'); if (g) g.innerHTML = grigliaKit(); };

function openKit(id) {
  const k = DB.kit.find(x => x.id === id); if (!k) return;
  const o = ordineDi(k), i = statoIdx(k.stato), prezzo = prezzoKit(k);
  const f = (key, label, type = 'text', w = '') => `<label class="${w}">${label}<input name="${key}" type="${type}" value="${esc(k[key] ?? '')}"></label>`;
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button>
    <div class="code">SCHEDA UNITÀ</div><h1><b>${esc(k.nome)}</b></h1><div class="muted">${esc([k.marca, k.linea, k.scala].filter(Boolean).join(' · '))}</div>
    <div class="hero brk" ${k.immagine ? `data-inquadra="${esc(k.id)}" title="Tocca per inquadrare la foto"` : `data-cercafoto="${esc(k.id)}" title="Tocca per trovare la foto"`}>${kitImg(k)}${k.immagine ? '' : '<span class="nofoto">🔍 Trova la foto</span>'}</div>
    <div class="row">
      <a class="btn pri" href="#/guida/${esc(k.id)}">${k.tipo === 'figure' ? 'Consigli di cura' : 'Apri la guida di montaggio'} →</a>
      <button class="btn small" data-evidenza="${esc(k.id)}">${DB.home?.kit === k.id ? '✓ In evidenza nella Home' : '📌 Metti in evidenza nella Home'}</button>
      ${o ? `<span class="muted">Da <b>${esc(negozio(o.negozio_id).nome)}</b> il ${dataIt(o.data)}${prezzo != null ? ' · ' + eur(prezzo) : ''}</span>` : ''}</div>
    <h2>Foto</h2>
    <div class="row">
      <button class="btn small pri" data-cercafoto="${esc(k.id)}">🔍 Trova la foto</button>
      ${k.immagine ? `<button class="btn small" data-inquadra="${esc(k.id)}">✥ Inquadra</button>` : ''}
      <label class="btn small">📷 Foto tua<input type="file" accept="image/*" hidden data-foto="${esc(k.id)}"></label></div>
    <details class="mini"><summary>Hai il link di una foto o della pagina del negozio?</summary>
      <form class="row" id="imgform"><input class="inl wide" name="url" type="url" placeholder="Incolla qui il link" value=""><button class="btn small">Usa questo link</button></form></details>
    ${k.tipo === 'figure' ? '' : `<h2>Stato</h2>
    <div class="steps">${STATI.map((s, j) => `<button class="step ${j < i ? 'done' : ''} ${j === i ? 'cur' : ''}" data-stato="${s.id}">
      <span class="dot">${j < i ? '✓' : j + 1}</span><span>${esc(s.nome)}<small>${esc(s.desc)}</small></span></button>`).join('')}</div>${sceltaFasi(k)}`}
    <h2>Scheda tecnica</h2>
    <form class="form" id="kitform">
      ${f('nome', 'Nome', 'text', 'w')}${f('marca', 'Marca')}${f('linea', 'Linea / grado')}${f('scala', 'Scala')}${f('serie', 'Serie')}
      ${f('materiale', 'Plastica / materiali', 'text', 'w')}${f('pezzi', 'Numero pezzi', 'number')}${f('runner', 'Numero runner', 'number')}
      ${f('colori', 'Colori principali', 'text', 'w')}
      <label>Tipo<select name="tipo"><option value="kit" ${k.tipo !== 'figure' ? 'selected' : ''}>Kit da montare</option><option value="figure" ${k.tipo === 'figure' ? 'selected' : ''}>Action figure già finita</option></select></label>
      <label class="w">Note<textarea name="note">${esc(k.note)}</textarea></label>
      <div class="row w"><button class="btn pri">Salva scheda</button><span style="flex:1"></span><button type="button" class="btn small danger" data-delkit>Elimina</button></div>
    </form>`, /^#\/hangar/.test(location.hash) ? `#/hangar/${encodeURIComponent(k.id)}` : null);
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
    try { await api(`kit/${k.id}/immagine-url`, { method: 'POST', body: { url } }); await reload(); render(false); openInquadra(k.id, true); toast('Foto salvata: ora inquadrala'); }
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
  toast('Salvo la foto…');
  try {
    const img = await createImageBitmap(file); const s = Math.min(1, 1400 / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * s), height: Math.round(img.height * s) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    await api(`kit/${id}/immagine`, { method: 'POST', body: { dataUrl: c.toDataURL('image/jpeg', .84) } });
    await reload(); render(false); openInquadra(id, true); toast('Foto salvata: ora inquadrala');
  } catch (err) { toast(err.message); }
}

// ---------- Trova la foto: cerca online e scegli ----------
async function openFotoCerca(id, testo) {
  const k = DB.kit.find(x => x.id === id); if (!k) return;
  const q = testo ?? [k.marca?.split('·')[0], k.linea?.split(/[(<]/)[0], k.nome, k.scala].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">RICERCA FOTO</div><h1><b>Scegli la foto</b></h1>
    <p class="sub">Ho cercato <b>${esc(k.nome)}</b> online. Tocca la foto giusta: la salvo nel cloud e poi la puoi inquadrare.</p>
    <form class="row" id="fotoq"><input class="inl wide" name="q" value="${esc(q)}" aria-label="Cosa cercare"><button class="btn small">Cerca</button></form>
    <div class="fotogrid" id="fotogrid"><div class="caric"><i></i>Cerco le foto…</div></div>
    <p class="muted small">Le foto trovate appartengono ai rispettivi siti: le usiamo solo nel tuo archivio personale.</p>`);
  $('#fotoq').onsubmit = e => { e.preventDefault(); openFotoCerca(id, e.target.q.value.trim()); };
  if (!CLOUD) { $('#fotogrid').innerHTML = `<div class="empty">La ricerca automatica funziona nell'app online. <a target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}">Cerca su Google ↗</a></div>`; return; }
  try {
    const r = await api('foto-cerca?q=' + encodeURIComponent(q));
    const g = $('#fotogrid'); if (!g) return;
    g.innerHTML = r.foto.length ? r.foto.map((f, n) => `<button class="fcand" data-sceglifoto="${esc(f.img)}" style="--i:${n}" title="${esc(f.titolo || '')}">
        <img src="${esc(f.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('.fcand').remove()">${f.w ? `<span>${f.w}×${f.h}</span>` : ''}</button>`).join('')
      : '<div class="empty">Non ho trovato foto. Prova a scrivere il nome in un altro modo (es. "MGEX Strike Freedom").</div>';
    $$('[data-sceglifoto]', g).forEach(b => b.onclick = async () => {
      $$('.fcand', g).forEach(x => x.classList.toggle('dim', x !== b)); b.classList.add('caricando');
      try { await api(`kit/${id}/immagine-url`, { method: 'POST', body: { url: b.dataset.sceglifoto } }); await reload(); render(false); openInquadra(id, true); toast('Foto salvata: ora inquadrala'); }
      catch (err) { b.classList.remove('caricando'); $$('.fcand', g).forEach(x => x.classList.remove('dim')); toast(err.message + ' · prova un\'altra foto'); }
    });
  } catch (err) { const g = $('#fotogrid'); if (g) g.innerHTML = `<div class="empty">${esc(err.message)}</div>`; }
}

// ---------- Inquadra la foto: trascina, ingrandisci, rimpicciolisci ----------
function openInquadra(id, appenaSalvata = false) {
  const k = DB.kit.find(x => x.id === id); if (!k?.immagine) return;
  const f = { x: 50, y: 50, z: 1, tutta: false, ...(k.foto || {}) };
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">INQUADRATURA</div><h1><b>Inquadra la foto</b></h1>
    <p class="sub">${appenaSalvata ? 'Foto salvata! ' : ''}Trascina la foto per centrarla. Per ingrandire usa la barra, la rotellina del mouse o due dita.</p>
    <div class="cornice brk" id="cornice"><img src="${esc(k.immagine)}" alt="" draggable="false"><div class="mirino"></div></div>
    <div class="zoomrow"><button class="btn small" data-z="-">－</button><input type="range" id="zoom" min="1" max="4" step="0.01" value="${f.z}" aria-label="Zoom"><button class="btn small" data-z="+">＋</button></div>
    <div class="row"><button class="btn small" data-centra>⊙ Centra</button><button class="btn small ${f.tutta ? 'on' : ''}" data-tutta>${f.tutta ? '▣ Riempi il riquadro' : '▢ Mostra tutta la foto'}</button>
      <span style="flex:1"></span><button class="btn small" data-cercafoto="${esc(id)}">Cambia foto</button></div>
    <div class="row" style="margin-top:18px"><button class="btn pri" data-salvainq>Salva inquadratura</button><button class="btn" data-annullainq>Annulla</button></div>`);
  const c = $('#cornice'), img = $('img', c), zoom = $('#zoom');
  const applica = () => { img.style.cssText = vistaFoto(f); zoom.value = f.z; };
  applica();
  const punti = new Map(); let inizio = null;
  const lim = v => Math.max(0, Math.min(100, v));
  c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); punti.set(e.pointerId, e); inizio = { f: { ...f }, punti: new Map(punti) }; });
  c.addEventListener('pointermove', e => {
    if (!punti.has(e.pointerId)) return; punti.set(e.pointerId, e);
    const r = c.getBoundingClientRect(), ps = [...punti.values()], ps0 = [...inizio.punti.values()];
    if (ps.length === 1 && ps0.length === 1) {
      // trascinare a destra sposta la foto a destra = si vede di più la parte sinistra
      const k2 = 100 / f.z;
      f.x = lim(inizio.f.x - (ps[0].clientX - ps0[0].clientX) / r.width * k2 * 1.6);
      f.y = lim(inizio.f.y - (ps[0].clientY - ps0[0].clientY) / r.height * k2 * 1.6);
    } else if (ps.length >= 2 && ps0.length >= 2) {
      const d = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      f.z = Math.max(1, Math.min(4, inizio.f.z * d(ps[0], ps[1]) / Math.max(10, d(ps0[0], ps0[1]))));
    }
    applica();
  });
  const fine = e => { punti.delete(e.pointerId); inizio = { f: { ...f }, punti: new Map(punti) }; };
  c.addEventListener('pointerup', fine); c.addEventListener('pointercancel', fine);
  c.addEventListener('wheel', e => { e.preventDefault(); f.z = Math.max(1, Math.min(4, f.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); applica(); }, { passive: false });
  zoom.oninput = () => { f.z = +zoom.value; applica(); };
  $$('[data-z]').forEach(b => b.onclick = () => { f.z = Math.max(1, Math.min(4, f.z + (b.dataset.z === '+' ? .25 : -.25))); applica(); });
  $('[data-centra]').onclick = () => { Object.assign(f, { x: 50, y: 50, z: 1 }); applica(); };
  $('[data-tutta]').onclick = e => { f.tutta = !f.tutta; e.target.textContent = f.tutta ? '▣ Riempi il riquadro' : '▢ Mostra tutta la foto'; applica(); };
  $('[data-annullainq]').onclick = () => openKit(id);
  $('[data-salvainq]').onclick = async () => {
    const foto = { x: Math.round(f.x * 10) / 10, y: Math.round(f.y * 10) / 10, z: Math.round(f.z * 100) / 100, tutta: f.tutta };
    try { await api('kit/' + id, { method: 'PATCH', body: { foto } }); await reload(); render(false); openKit(id); toast('Inquadratura salvata'); } catch (err) { toast(err.message); }
  };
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
    await reload(); render(false); toast('Kit aggiunto'); CLOUD ? openFotoCerca(k.id) : openKit(k.id);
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
    const st = statoRete(), ora = d => d ? new Date(d).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';
    const standalone = matchMedia('(display-mode: standalone)').matches;
    const telefono = /android|iphone|ipad/i.test(navigator.userAgent);
    openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">SISTEMA</div><h1><b>Account</b> e app</h1>
      <h2>Sincronizzazione</h2>
      <div class="syncbox"><span class="live ${!st.online ? 'off' : st.errore ? 'err' : st.pendente || st.inCorso ? 'wait' : ''}"><i></i>${!st.online ? 'OFFLINE' : st.errore ? 'ERRORE' : st.pendente || st.inCorso ? 'SINCRONIZZO' : 'TUTTO SALVATO'}</span>
        <div class="muted small">Ultimo controllo: ${ora(st.ultimaSync)} · ultima modifica nel cloud: ${ora(st.aggiornatoCloud)}</div>
        ${st.errore ? `<div class="note ipotesi">${esc(st.errore)}</div>` : ''}
        <button class="btn small" data-syncora>↻ Sincronizza adesso</button></div>
      <p class="muted small">PC e telefono usano lo stesso archivio: quello che cambi su uno arriva sull'altro da solo in pochi secondi. Senza internet le modifiche restano sul dispositivo e partono appena torni online.</p>
      <h2>${standalone ? 'App installata' : telefono ? 'Installa sul telefono' : 'Installa sul PC'}</h2>
      ${standalone ? '<p class="lead">Stai già usando l\'app installata. 👍</p>' : installa ? `<button class="btn pri" data-installa>📲 Installa Barbatos Atelier</button>` : telefono
        ? `<ol class="howto"><li>Apri questa pagina con <b>Chrome</b>.</li><li>Tocca i tre puntini in alto a destra.</li><li>Scegli <b>"Installa app"</b> (o "Aggiungi a schermata Home").</li></ol>`
        : `<ol class="howto"><li>Apri questa pagina con <b>Chrome</b> o <b>Edge</b>.</li><li>Nella barra dell'indirizzo, a destra, clicca l'icona <b>⊕ Installa</b> (o menu ⋯ → App → Installa).</li><li>Trovi Barbatos Atelier nel menu Start e sul desktop, come un programma.</li></ol>`}
      <h2>Account</h2><p class="lead">Collegato come <b>${esc(st.utente || '—')}</b>.</p>
      <div class="row"><a class="btn small" href="#" data-esporta>⬇ Scarica una copia di sicurezza</a>
        <label class="btn small">⬆ Ripristina da file<input type="file" accept=".json,application/json" hidden data-archivio></label>
        <button class="btn small danger" data-esci>Esci</button></div>
      <h2>Versione ${APP_VER}</h2><ul class="novita">${NOVITA.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
      <p class="muted small">Gli aggiornamenti arrivano da soli: quando apri l'app con internet prende sempre l'ultima versione.</p>`);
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

function openAggiungi() {
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">NUOVO</div><h1><b>Cosa vuoi aggiungere?</b></h1>
    <div class="azioni">
      <a class="azione brk" href="/fatture/fatture.html#carica"><span>📄</span><b>Carica una fattura</b><small>PDF, screenshot o foto della ricevuta: la leggo io e aggiorno magazzino, kit e spese.</small></a>
      <button class="azione brk" data-addprod><span>🧰</span><b>Materiale senza fattura</b><small>Comprato in negozio o regalato: marker, colle, attrezzi…</small></button>
      <button class="azione brk" data-add><span>🤖</span><b>Kit senza fattura</b><small>Un kit che hai già o che ti hanno regalato.</small></button>
      <button class="azione brk" data-addlista><span>📝</span><b>Promemoria nella lista della spesa</b><small>Una cosa da ricordarti di comprare.</small></button>
    </div>`);
}

// ---------- GUIDA ----------
function viewGuidaIndice() {
  return `${titolo('SYS·02 / GUIDA', 'GUIDA', 'DI MONTAGGIO', 'Scegli un kit: ti accompagno dal taglio dei pezzi al top coat, con i colori giusti per ogni parte.')}
  <button class="askbar brk" data-chiedikit="">${icoSez('aiuto', 22)}<span><b>Chiedi alla guida</b><small>${FAQ.length} risposte su taglio, panel lining, pennarelli, decal, top coat e attrezzi</small></span><span>→</span></button>
  <div class="grid">${DB.kit.map((k, n) => { const pr = progresso(k);
    return `<a class="kit brk" href="#/guida/${esc(k.id)}" style="--i:${n}"><div class="img">${kitImg(k)}<span class="sweep"></span><span class="badge">${esc(nomeStato(k))}</span></div>
      <div class="body"><div class="name">${esc(k.nome)}</div>
      ${pr ? `<div class="bigbar"><i style="width:${pctDi(pr) * 100}%"></i></div><div class="track-label"><span>${pr.totale ? `${pr.fatti} step fatti su ${pr.totale}` : 'Nessuna fase da fare'}</span><span>${Math.round(pctDi(pr) * 100)}%</span></div>` : '<div class="meta">Action figure: solo consigli di cura</div>'}</div></a>`; }).join('')}</div>`;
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
  const nf = tutti.filter(p => fatti.has(p.id)).length, pct = tutti.length ? Math.round(nf / tutti.length * 100) : 100;
  const ring = `<div class="ring" style="--p:${pct}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" pathLength="100"/></svg><div><b>${pct}%</b><span>${nf}/${tutti.length} step</span></div></div>`;
  const tabs = [['metodo', '01', 'Metodo'], ['colori', '02', 'Colori'], ['step', '03', 'Step'], ['panico', '04', 'Anti-panico']];
  let body = '';
  if (TAB === 'metodo') {
    body = `${sceltaFasi(k)}<p class="lead">${daMontare(k) ? 'Le linee si fanno <b>sui pezzi staccati</b>, prima di montare.' : 'Il kit è <b>già montato</b>.'} Come vuoi ripassare le linee incise (il "panel lining")?</p>
    <div class="metodi">${Object.entries(METODI).map(([id, m]) => `<button class="metodo brk ${metodo === id ? 'on' : ''}" data-metodo="${id}">
      ${cons.metodo === id ? '<span class="rec">CONSIGLIATO</span>' : ''}<div class="ico">${m.icona}</div><b>${m.nome}</b><span class="muted">${m.sigla}</span>
      <p>${esc(m.breve)}</p><ul class="pro">${m.pro.map(x => `<li>${esc(x)}</li>`).join('')}</ul><ul class="contro">${m.contro.map(x => `<li>${esc(x)}</li>`).join('')}</ul></button>`).join('')}</div>
    <div class="note ${cons.metodo !== 'tamiya' ? 'ipotesi' : ''}"><b>Perché te lo consiglio:</b> ${esc(cons.motivo)}</div>
    <h2>Cosa ti serve per questo metodo</h2><div class="chips">${[...new Set(tutti.filter(p => ['incisione', 'lucido', 'panel'].includes(p.fase)).flatMap(p => p.attrezzi).concat({ fine: ['GM01', 'GM300'], marker: ['GM302', 'GM303', 'GM300'], tamiya: ['87133', '87131', 'X-20', 'ST-01'] }[metodo]))].map(chip).join('')}</div>
    ${consigliKit(k)}
    <div class="row" style="margin-top:22px"><button class="btn pri" data-tab="colori">Avanti: i colori →</button></div>`;
  } else if (TAB === 'colori') {
    const { parti, fonte } = fonteColori(k), scelti = new Set(parti.map(p => p.colore));
    body = `${saltate(k).has('panel') ? '<div class="note">Su questo kit hai scelto di <b>non fare il panel lining</b>: la tabella resta qui se cambi idea (scheda Metodo).</div>' : ''}<p class="lead">Per ogni parte dell'armatura, il colore con cui ripassare le linee usando <b>${esc(METODI[metodo].nome.toLowerCase())}</b>.</p>
    <div class="note ${fonte === 'tipica' ? 'ipotesi' : ''}">${FONTE_TXT[fonte]}</div>
    <div class="ctab">${parti.map((p, n) => { const c = COLORI[p.colore] || COLORI.grigio; const cod = lineaPer(p, metodo);
      const lineHex = cod ? { '87131': '#151515', '87133': '#5b5d61', '87140': '#4a2c1c', '87209': '#8a4b1f', GM01: '#151515', GM301: '#151515', GM302: '#5b5d61', GM303: '#4a2c1c', GM311: '#1d2f6b', GM312: '#b35a17', GM313: '#4f4a30' }[cod] : null;
      return `<div class="crow brk" style="--i:${n}">
        <div class="sw" style="--c:${c.hex}"><svg viewBox="0 0 60 40"><rect x="1" y="1" width="58" height="38" rx="4" fill="var(--c)"/>${lineHex ? `<path d="M8 14 H34 V30 M34 22 H52" stroke="${lineHex}" stroke-width="1.6" fill="none" class="pl"/>` : ''}</svg></div>
        <div><b>${esc(p.parte)}</b><div class="muted small">${esc(c.nome)} · ${esc(metodo === 'fine' && cod && c.fineMeglio && !p.nota ? 'Il nero qui stacca molto: un tratto solo, leggero.' : notaParte(p))}</div></div>
        <div class="arrow">→</div>
        <div>${cod ? chip(cod) : `<span class="chip skip">— Salta, nessun panel lining</span>`}
          ${metodo === 'fine' && cod && c.fineMeglio ? `<div class="muted small">Più morbido, se un giorno lo compri: ${c.fineMeglio === 'GM02' ? 'GM02 grigio' : 'GM03 marrone'}, sempre a punta fine.</div>` : ''}</div></div>`; }).join('')}</div>
    <details class="mini cpick" ${fonte === 'tipica' ? 'open' : ''}><summary>${fonte === 'tipica' ? 'Scegli i colori del tuo kit' : 'I colori non corrispondono al tuo kit? Correggili'}</summary>
      <p class="muted small">Tocca i colori che vedi sui runner (o sulla foto della scatola), poi salva. La tabella e la lista della spesa si aggiornano da sole.</p>
      <div class="cpk">${Object.entries(COLORI).map(([key, c]) => `<button type="button" class="cpc ${scelti.has(key) ? 'on' : ''}" data-cpk="${key}" aria-pressed="${scelti.has(key)}" style="--c:${c.hex}"><i></i>${esc(c.nome)}</button>`).join('')}</div>
      <div class="row"><button class="btn small pri" data-cpksalva="${esc(k.id)}">Salva i colori</button>${fonte === 'tuoi' ? `<button class="btn small" data-cpkauto="${esc(k.id)}">Torna ai colori automatici</button>` : ''}</div></details>
    <div class="note">Legenda: <span class="chip ok">✓</span> ce l'hai, <span class="chip wait">◷</span> ce l'hai ma è in arrivo, <span class="chip no">✕</span> ti manca (passa sopra col mouse per il consiglio), <span class="chip casa">⌂</span> cosa di casa.</div>
    <div class="row" style="margin-top:22px"><button class="btn pri" data-tab="step">Avanti: gli step →</button></div>`;
  } else if (TAB === 'step') {
    const fasi = fasiDi(k, metodo);
    if (!tutti.length) body = `<div class="empty">Su questo kit hai scelto di non fare altre fasi: per l'app è <b>finito</b>. Puoi cambiare idea nella scheda <button class="linkbtn" data-tab="metodo">Metodo</button>.</div>`;
    else body = `<div class="note">Legenda: <span class="chip ok">✓</span> ce l'hai, <span class="chip wait">◷</span> in arrivo, <span class="chip no">✕</span> ti manca, <span class="chip casa">⌂</span> cosa che hai in casa.</div><p class="lead">Spunta ogni step quando lo finisci. Quando completi una fase, aggiorno da solo lo stato del kit nell'Hangar.</p>
    ${tutti.some(p => p.fase === 'panel') ? `<div class="note"><b>La regola da ricordare:</b> ${esc(REGOLE[metodo])}</div>` : ''}
    ${fasi.map((f, fi) => { const ps = tutti.filter(p => p.fase === f.id), d = ps.filter(p => fatti.has(p.id)).length, open = d < ps.length;
      return `<details class="fase brk ${d === ps.length ? 'compl' : ''}" ${open && fasi.slice(0, fi).every(ff => tutti.filter(p => p.fase === ff.id).every(p => fatti.has(p.id))) ? 'open' : ''}>
      <summary><span class="fn">${String(fi + 1).padStart(2, '0')}</span><b>${esc(f.nome)}</b><span class="fb"><i style="width:${d / ps.length * 100}%"></i></span><span class="muted">${d}/${ps.length}</span></summary>
      <div class="occorrente"><span class="k">Per questa fase prepara</span><div class="chips">${[...new Set(ps.flatMap(p => p.attrezzi))].map(chip).join('')}${[...new Set(ps.flatMap(p => p.casa))].map(casaChip).join('')}</div></div>
      <ol>${ps.map(p => `<li class="pstep ${fatti.has(p.id) ? 'done' : ''}"><button class="chk" data-passo="${p.id}" aria-label="Segna come fatto">${fatti.has(p.id) ? '✓' : ''}</button>
        <div><b>${esc(p.titolo)}</b>${p.tempo ? `<span class="tempo">⏱ ${esc(p.tempo)}</span>` : ''}<p>${esc(p.testo)}</p>${dettagliPasso(p)}${p.attrezzi.length || p.casa.length ? `<div class="chips">${p.attrezzi.map(chip).join('')}${p.casa.map(casaChip).join('')}</div>` : ''}</div></li>`).join('')}</ol></details>`; }).join('')}`;
  } else {
    const lista = ANTIPANICO.filter(a => a.per.includes(metodo));
    body = `<p class="lead">Qualcosa è andato storto? Respira: quasi tutto si sistema. Clicca il problema.</p>
    <div class="panico">${lista.map((a, n) => `<details class="pan brk" style="--i:${n}"><summary><span class="warn">!</span>${esc(a.titolo)}</summary><p>${esc(a.soluzione)}</p>${a.attrezzi.length ? `<div class="chips">${a.attrezzi.map(chip).join('')}</div>` : ''}</details>`).join('')}</div>`;
  }
  return head(ring) + `<button class="askfab" data-chiedikit="${esc(k.id)}" aria-label="Chiedi alla guida">${icoSez('aiuto', 22)}<span>Chiedi</span></button><nav class="tabs">${tabs.map(([id, n, l]) => `<button class="${TAB === id ? 'on' : ''}" data-tab="${id}"><span>${n}</span>${l}</button>`).join('')}</nav><div class="tabbody">${body}</div>`;
}

// Istruzioni numerate, tabella degli attrezzi ed errori comuni di uno step
function dettagliPasso(p) {
  return `${p.come.length ? `<ol class="pcome">${p.come.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}
    ${p.tabella ? `<div class="ptab">${p.tabella.map(([vedi, usa, come]) => `<div><b>${esc(vedi)}</b><span>${esc(usa)}</span><small>${esc(come)}</small></div>`).join('')}</div>` : ''}
    ${p.errori.length ? `<details class="perr"><summary>Errori comuni e rimedi (${p.errori.length})</summary>${p.errori.map(([e, r]) => `<div><b>${esc(e)}</b><p>${esc(r)}</p></div>`).join('')}</details>` : ''}`;
}

// Quali fasi fare su questo kit (puoi togliere panel lining, decal e top coat)
function sceltaFasi(k) {
  if (k.tipo === 'figure') return '';
  const s = saltate(k), metodo = k.guida?.metodo || consiglia(k).metodo;
  return `<div class="fasisel"><div class="code">COSA VUOI FARE SU QUESTO KIT</div><div class="fsg">${opzioniDi(k, metodo).map(f => { const on = !s.has(f.id);
    return `<button class="fsel ${on ? 'on' : ''}" data-salta="${f.id}" data-kid="${esc(k.id)}" role="switch" aria-checked="${on}"><span class="fchk">${on ? '✓' : ''}</span><span><b>${f.nome}</b><small>${f.desc}</small></span></button>`; }).join('')}</div>
    <p class="muted small">Togli le fasi che non vuoi fare: avanzamento, Home e lista della spesa si adattano da soli.</p></div>`;
}
async function salvaGuida(k, guida, forza = false) {
  const prima = k.stato;
  const kk = { ...k, guida }, metodo = guida.metodo, tutti = passi(kk, metodo), fatti = new Set(guida.fatti);
  const finito = tutti.every(p => fatti.has(p.id)); // vero anche se non resta nessuna fase da fare
  // Stato automatico: decide l'ultima fase completata, in ordine (solo se hai spuntato almeno uno step o cambiato le fasi)
  let stato = k.stato;
  if (k.stato !== 'in_arrivo' && (fatti.size || forza)) {
    let ultimo = !daMontare(kk) ? 'montato' : fatti.size ? 'in_montaggio' : k.stato;
    for (const f of fasiDi(kk, metodo)) { const ps = tutti.filter(p => p.fase === f.id); if (!ps.length) continue; if (ps.every(p => fatti.has(p.id))) ultimo = f.stato; else break; }
    stato = finito ? 'top_coat' : ultimo;
    // Spuntare uno step non fa mai tornare indietro uno stato che avevi scelto a mano
    if (guida.fatti.length > (k.guida?.fatti || []).length && statoIdx(stato) < statoIdx(prima)) stato = prima;
  }
  await api('kit/' + k.id, { method: 'PATCH', body: { guida, ...(stato !== prima ? { stato } : {}) } });
  await reload();
  if (stato !== prima && statoIdx(stato) > statoIdx(prima)) { stato === 'top_coat' ? faseCompletata(k.nome, true) : faseCompletata(STATI[statoIdx(stato)].nome); }
}
// Animazione e suono quando completi una fase
function faseCompletata(nome, missione = false) {
  suona('fase'); if (missione) setTimeout(() => suona('ruggito'), 450);
  const cod = missione ? 'MISSIONE COMPIUTA' : 'FASE COMPLETATA';
  if (FERMO()) return toast(`${missione ? 'Missione compiuta' : 'Fase completata'} · ${nome}`, true);
  $('.fasefx')?.remove();
  const d = document.createElement('div'); d.className = 'fasefx' + (missione ? ' missione' : ''); d.setAttribute('role', 'status');
  d.innerHTML = `<div class="ff-in"><span class="ff-code">${cod}</span><b>${esc(nome)}</b>${missione ? '<small>Kit finito. Mettilo in vetrina, pilota.</small>' : ''}<i class="ff-bar"></i></div>`;
  document.body.append(d); d.onclick = () => d.remove(); setTimeout(() => d.remove(), missione ? 3600 : 2300);
}

// Colori del kit per il panel lining: prima quelli scelti da te, poi i "Colori principali" scritti nella scheda,
// poi il catalogo dei kit noti, infine la mappa tipica di un Gundam. Così ogni kit ha la tabella appena entra nell'app.
function fonteColori(k) {
  if (k.parti?.length) return { parti: k.parti, fonte: 'tuoi' };
  const scritti = (k.colori || '').toLowerCase().split(/[,;]+/).map(c => c.trim()).filter(Boolean);
  if (scritti.length) return { parti: scritti.map(c => ({ parte: c, colore: Object.keys(COLORI).find(key => c.includes(key)) || 'grigio' })), fonte: 'scheda' };
  const cat = daCatalogo(k);
  if (cat) return { parti: cat.parti, fonte: 'catalogo' };
  return { parti: TIPICA, fonte: 'tipica' };
}
const partiDi = k => fonteColori(k).parti;
const PLUR = { bianco: 'bianche', grigio: 'grigie', antracite: 'grigio scuro', nero: 'nere', rosso: 'rosse', blu: 'blu', giallo: 'gialle', oro: 'dorate', oliva: 'grigio-brunastre', trasparente: 'trasparenti' };
const FONTE_TXT = {
  tuoi: 'Colori impostati per questo kit.',
  scheda: 'Mappa generata dai "Colori principali" scritti nella scheda del kit.',
  catalogo: 'Colori presi dal catalogo dei kit: sono quelli della scatola originale. Se il tuo kit ha qualche colore diverso, correggilo qui sotto.',
  tipica: 'Questo kit non è ancora nel catalogo: ti mostro i colori tipici di un Gundam. Tocca qui sotto i colori che vedi sui runner per renderla precisa.',
};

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
      for (const parte of (fonteColori(k).fonte === 'tipica' ? [] : partiDi(k))) { const cod = lineaPer(parte, metodo); if (!cod) continue;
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
  const finendo = DB.prodotti.filter(p => ['basso', 'finito'].includes(p.livello) && !manca.some(m => prodottoDi(PRODOTTI[m.chiave])?.id === p.id));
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
        <div class="tw"><table class="table"><thead><tr><th>Codice</th><th>Articolo</th><th class="n">Q.tà</th><th class="n">Prezzo</th><th class="n">Totale</th></tr></thead><tbody>
        ${righe.map(r => `<tr><td class="mono muted">${esc(r.codice)}</td><td>${esc(r.descrizione)} ${r.tipo === 'kit' ? '<span class="pill">kit</span>' : ''}</td>
          <td class="n">${r.qta}</td><td class="n">${money(r.prezzo_unit, o.valuta)}</td><td class="n">${money(r.totale, o.valuta)}</td></tr>`).join('')}
        ${o.spedizione ? `<tr><td></td><td class="muted">Spedizione</td><td></td><td></td><td class="n">${money(o.spedizione, o.valuta)}</td></tr>` : ''}
        ${o.dazi_tasse ? `<tr><td></td><td class="muted">IVA, dazi e tasse d'importazione</td><td></td><td></td><td class="n">${money(o.dazi_tasse, o.valuta)}</td></tr>` : ''}
        ${o.altri_costi ? `<tr><td></td><td class="muted">Altri costi (commissioni)</td><td></td><td></td><td class="n">${money(o.altri_costi, o.valuta)}</td></tr>` : ''}
        ${o.sconti ? `<tr><td></td><td class="muted">Sconti</td><td></td><td></td><td class="n">−${money(o.sconti, o.valuta)}</td></tr>` : ''}
        <tr><td></td><td><b>Totale</b></td><td></td><td></td><td class="n"><b>${money(o.totale, o.valuta)}</b>${o.valuta !== 'EUR' ? `<br><span class="muted">≈ ${eur(o.totale_eur)}</span>` : ''}</td></tr>
        </tbody></table></div>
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
let CERCA_MAT = '';
// I set (confezioni) non si mostrano: in magazzino ci sono i pennarelli singoli
const magazzino = () => DB.prodotti.filter(p => p.categoria !== 'Set');
const ORDINE_CAT = ['Panel liner', 'Marker', 'Top coat', 'Decal', 'Colla', 'Diluente', 'Levigatura', 'Consumabili', 'Pennelli', 'Attrezzi'];
const NON_SI_CONSUMA = ['Attrezzi', 'Pennelli', 'Set'];
function listaMateriali() {
  const q = norm(CERCA_MAT);
  const trova = p => !q || [p.nome, p.codice, p.marca, p.categoria, p.note].some(v => norm(v).includes(q));
  const prodotti = magazzino().filter(trova);
  if (!prodotti.length) return `<div class="empty">${CERCA_MAT ? `Nel magazzino non c'è niente che corrisponda a "<b>${esc(CERCA_MAT)}</b>": <b>non ce l'hai</b>.` : 'Il magazzino è vuoto.'}</div>`;
  const cats = {};
  prodotti.forEach(p => (cats[p.categoria || 'Altro'] ||= []).push(p));
  const pos = c => { const i = ORDINE_CAT.indexOf(c); return i < 0 ? 99 : i; };
  return Object.keys(cats).sort((a, b) => pos(a) - pos(b) || a.localeCompare(b)).map(c => `<h2>${esc(c)} <span class="muted">${cats[c].length}</span></h2>
    <div class="mlist">${cats[c].sort((a, b) => a.nome.localeCompare(b.nome)).map(p => {
      const arr = inArrivo(p), consumo = !NON_SI_CONSUMA.includes(p.categoria);
      return `<div class="mitem brk ${p.livello === 'finito' ? 'fin' : ''}">
        <span class="mtile" aria-hidden="true">${icoProdotto(p, 26)}</span>
        <div class="mtxt"><b>${esc(p.nome)}</b>
          <div class="muted small">${[p.codice && `<span class="mono">${esc(p.codice)}</span>`, esc(p.marca), p.note && esc(p.note)].filter(Boolean).join(' · ')}${arr ? ' · <span class="warnt">in arrivo</span>' : ''}</div></div>
        <div class="mact">
          ${p.categoria === 'Set' ? '<span class="muted small">Confezione</span>' : `<span class="qta" title="Quanti pezzi hai"><button data-qta="-1" data-p="${esc(p.id)}" aria-label="Uno in meno">−</button><b>${p.qta_totale}</b><button data-qta="1" data-p="${esc(p.id)}" aria-label="Uno in più">+</button></span>`}
          ${consumo ? `<span class="lev">${LIVELLI.map(([v, l]) => `<button class="${p.livello === v ? 'on ' + v : ''}" data-liv="${v}" data-p="${esc(p.id)}">${l}</button>`).join('')}</span>` : ''}
          <button class="btn small ghost" data-editprod="${esc(p.id)}" aria-label="Modifica">✎</button>
        </div></div>`; }).join('')}</div>`).join('');
}
function viewMateriali() {
  const tutti = magazzino(), daRicomprare = tutti.filter(p => p.livello === 'basso' || p.livello === 'finito');
  return `${titolo('SYS·04 / MAGAZZINO', 'MAGAZZINO', '', 'Colle, marker, liquidi e attrezzi che hai. In negozio cerca qui il nome o il codice: vedi subito se ce l\'hai già.')}
  <div class="tiles">${tile('Prodotti diversi', tutti.length)}${tile('Pezzi totali', tutti.reduce((a, p) => a + (+p.qta_totale || 0), 0))}${tile('Da ricomprare', daRicomprare.length)}</div>
  <div class="cerca brk"><span>⌕</span><input id="cercamat" type="search" placeholder="Cerca: es. GM302, colla, top coat…" value="${esc(CERCA_MAT)}" autocomplete="off" enterkeyhint="search"></div>
  <div class="row"><button class="btn small" data-addprod>＋ Aggiungi un materiale</button><a class="btn small" href="/fatture/fatture.html">📄 Carica una fattura</a><a class="btn small" href="#/spesa">🛒 Cosa mi manca</a></div>
  <div id="matlista">${listaMateriali()}</div>`;
}
function openModProdotto(id) {
  const p = DB.prodotti.find(x => x.id === id); if (!p) return;
  const cats = [...new Set(DB.prodotti.map(x => x.categoria).concat(['Attrezzi', 'Marker', 'Panel liner', 'Top coat', 'Colla', 'Decal', 'Pennelli', 'Diluente', 'Levigatura', 'Consumabili', 'Set', 'Altro']))].sort();
  const righe = DB.righe.filter(r => r.prodotto_id === id);
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">ARSENALE</div><h1><b>${esc(p.nome)}</b></h1>
    ${righe.length ? `<p class="sub">Comprato in: ${righe.map(r => { const o = DB.ordini.find(x => x.id === r.ordine_id); return o ? `${esc(negozio(o.negozio_id).nome)} (${dataIt(o.data)}, ${r.qta} pz)` : ''; }).filter(Boolean).join(', ')}</p>` : '<p class="sub">Aggiunto a mano, senza fattura.</p>'}
    <form class="form" id="modprod">
      <label class="w">Nome<input name="nome" required value="${esc(p.nome)}"></label>
      <label>Codice<input name="codice" value="${esc(p.codice)}"></label><label>Marca<input name="marca" value="${esc(p.marca)}"></label>
      <label>Categoria<select name="categoria">${cats.map(c => `<option ${c === p.categoria ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label>Quantità<input name="qta_totale" type="number" min="0" value="${p.qta_totale}"></label>
      <label class="w">Note<input name="note" value="${esc(p.note)}"></label>
      <div class="row w"><button class="btn pri">Salva</button><span style="flex:1"></span>${righe.length ? '' : '<button type="button" class="btn small danger" data-delprod>Elimina</button>'}</div></form>`);
  $('#modprod').onsubmit = async e => {
    e.preventDefault(); const b = Object.fromEntries(new FormData(e.target)); b.qta_totale = Math.max(0, +b.qta_totale || 0);
    try { await api('prodotti/' + id, { method: 'PATCH', body: b }); await reload(); closeDrawer(); render(false); toast('Salvato'); } catch (err) { toast(err.message); }
  };
  const del = $('[data-delprod]');
  if (del) del.onclick = async () => { if (!confirm(`Eliminare "${p.nome}" dal magazzino?`)) return;
    try { await api('prodotti/' + id, { method: 'DELETE' }); await reload(); closeDrawer(); render(false); toast('Eliminato'); } catch (err) { toast(err.message); } };
}

// ---------- SPESE ----------
// Grafico a colonne impilate: quanto hai speso ogni mese, diviso tra kit, materiali e spese extra
const SERIE_SPESA = [['kit', 'Kit e figure', 'var(--s1)'], ['mat', 'Materiali e attrezzi', 'var(--s2)'], ['ext', 'Spedizioni, tasse, commissioni', 'var(--s3)']];
function graficoMesi(mesi) {
  if (!mesi.length) return '';
  const max = Math.max(...mesi.map(m => m.tot), 1), passo = [10, 20, 25, 50, 100, 200, 250, 500, 1000].find(x => max / x <= 4) || 1000, top = Math.ceil(max / passo) * passo;
  const ticks = Array.from({ length: top / passo + 1 }, (_, i) => i * passo);
  const nome = m => new Date(m + '-15').toLocaleDateString('it-IT', { month: 'short' }).replace('.', '') + (mesi.length > 6 ? '' : ' ' + m.slice(2, 4));
  return `<figure class="gmesi" role="img" aria-label="Spesa per mese, divisa per tipo">
    <div class="gplot" style="--n:${mesi.length}">
      <div class="gassi">${ticks.map(t => `<div class="gtick" style="--y:${t / top * 100}%"><span>${t ? eur(t).replace(',00', '') : '0'}</span></div>`).join('')}</div>
      <div class="gcols">${mesi.map((m, i) => `<button class="gcol ${i === 0 ? 'primo' : i === mesi.length - 1 ? 'ultimo' : ''}" aria-label="${esc(new Date(m.mese + '-15').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }))}: ${eur(m.tot)}">
        <span class="gstack" style="--h:${m.tot / top * 100}%">${SERIE_SPESA.filter(([id]) => m[id] > 0.005).map(([id, , c]) => `<i style="--c:${c};flex:${m[id]}"></i>`).join('')}</span>
        <span class="gval">${eur(m.tot).replace(',00', '')}</span>
        <span class="gtt"><b>${esc(new Date(m.mese + '-15').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }))}</b>${SERIE_SPESA.map(([id, n, c]) => `<span><i style="--c:${c}"></i>${n}<em>${eur(m[id])}</em></span>`).join('')}<span class="gtt-tot">Totale<em>${eur(m.tot)}</em></span></span>
        <span class="glab">${esc(nome(m.mese))}</span></button>`).join('')}</div>
    </div>
    <figcaption class="glegenda">${SERIE_SPESA.map(([, n, c]) => `<span><i style="--c:${c}"></i>${n}</span>`).join('')}</figcaption></figure>`;
}
function barraComposizione(v, tot) {
  return `<div class="gcomp" role="img" aria-label="Divisione della spesa">${SERIE_SPESA.filter(([id]) => v[id] > 0.005).map(([id, n, c]) => `<i style="--c:${c};flex:${v[id]}" title="${esc(n)}: ${eur(v[id])}"></i>`).join('')}</div>
    <div class="gcomp-leg">${SERIE_SPESA.map(([id, n, c]) => `<div><i style="--c:${c}"></i><span>${n}</span><b>${eur(v[id])}</b><small>${Math.round(v[id] / tot * 100)}%</small></div>`).join('')}</div>`;
}
function viewSpese() {
  const tot = DB.ordini.reduce((a, o) => a + o.totale_eur, 0) || 1;
  const kit = DB.righe.filter(r => r.tipo === 'kit').reduce((a, r) => a + r.totale_eur, 0);
  const mat = DB.righe.filter(r => r.tipo === 'materiale').reduce((a, r) => a + r.totale_eur, 0);
  const extra = tot - kit - mat;
  const perNeg = {}; DB.ordini.forEach(o => perNeg[o.negozio_id] = (perNeg[o.negozio_id] || 0) + o.totale_eur);
  const perCat = {}; DB.righe.filter(r => r.tipo === 'materiale').forEach(r => { const c = DB.prodotti.find(p => p.id === r.prodotto_id)?.categoria || 'Altro'; perCat[c] = (perCat[c] || 0) + r.totale_eur; });
  const mm = {};
  DB.ordini.forEach(o => { const m = o.data.slice(0, 7), x = mm[m] ||= { mese: m, kit: 0, mat: 0, ext: 0, tot: 0, n: 0 };
    const rr = DB.righe.filter(r => r.ordine_id === o.id), k = rr.filter(r => r.tipo === 'kit').reduce((a, r) => a + r.totale_eur, 0), ma = rr.filter(r => r.tipo === 'materiale').reduce((a, r) => a + r.totale_eur, 0);
    x.kit += k; x.mat += ma; x.ext += Math.max(0, o.totale_eur - k - ma); x.tot += o.totale_eur; x.n++; });
  const mesi = Object.values(mm).sort((a, b) => a.mese.localeCompare(b.mese)).slice(-12);
  const bars = (obj, label) => { const e = Object.entries(obj).sort((a, b) => b[1] - a[1]); const max = Math.max(...e.map(x => x[1]), 1);
    return `<div class="bars">${e.map(([k, v], n) => `<div class="bar" title="${esc(label(k))}: ${eur(v)} (${Math.round(v / tot * 100)}% del totale)"><span>${esc(label(k))}</span><div class="track2"><div class="fill" style="--w:${v / max * 100}%;--i:${n}"></div></div><span class="val">${eur(v)}</span></div>`).join('')}</div>`; };
  const hasStime = DB.ordini.some(o => o.valuta !== 'EUR');
  const media = mesi.length ? mesi.reduce((a, m) => a + m.tot, 0) / mesi.length : 0;
  return `${titolo('SYS·05 / ACQUISTI', 'ACQUISTI', '', 'Quanto hai speso finora, e dove. Tutto in euro.')}${sottoAcquisti('spese')}
  <div class="tiles">${tile('Totale speso', tot, '', 'eur')}${tile('Media al mese', media, mesi.length + (mesi.length === 1 ? ' mese' : ' mesi'), 'eur')}${tile('Ordini', DB.ordini.length)}${tile('Kit e figure', DB.kit.length)}</div>
  ${hasStime ? `<div class="note ipotesi">Gli ordini in yen sono convertiti con un cambio stimato. Puoi correggerlo nella pagina Ordini.</div>` : ''}
  <section class="gcard brk"><h2>${icoSez('grafico', 18)} Mese per mese</h2><p class="muted small">Tocca o passa sopra una colonna per i dettagli.</p>${graficoMesi(mesi)}</section>
  <section class="gcard brk"><h2>Dove vanno i soldi</h2>${barraComposizione({ kit, mat, ext: extra }, tot)}</section>
  <div class="cols"><div class="gcard brk"><h2>Per negozio</h2>${bars(perNeg, id => negozio(id).nome)}</div>
  <div class="gcard brk"><h2>Materiali per categoria</h2>${bars(perCat, c => c)}</div></div>
  <details class="mini"><summary>Vedi i numeri in tabella</summary><div class="panel tw"><table class="table"><thead><tr><th>Mese</th><th class="n">Ordini</th><th class="n">Kit</th><th class="n">Materiali</th><th class="n">Extra</th><th class="n">Totale</th></tr></thead><tbody>
  ${mesi.map(m => `<tr><td>${new Date(m.mese + '-15').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}</td><td class="n">${m.n}</td><td class="n">${eur(m.kit)}</td><td class="n">${eur(m.mat)}</td><td class="n">${eur(m.ext)}</td><td class="n"><b>${eur(m.tot)}</b></td></tr>`).join('')}
  </tbody></table></div></details>`;
}

// ---------- HOME ----------
// Kit in evidenza: quello scelto da te, altrimenti quello su cui stai lavorando
function kitInEvidenza() {
  const scelto = DB.home?.kit && DB.kit.find(k => k.id === DB.home.kit);
  if (scelto) return scelto;
  const lavori = DB.kit.filter(k => k.tipo !== 'figure' && !['in_arrivo', 'top_coat'].includes(k.stato));
  return lavori.sort((a, b) => statoIdx(b.stato) - statoIdx(a.stato))[0] || DB.kit.find(k => k.tipo !== 'figure') || null;
}
// Il prossimo step da fare di un kit
function prossimoPasso(k) {
  if (!k || k.tipo === 'figure') return null;
  const metodo = k.guida?.metodo || consiglia(k).metodo, fatti = new Set(k.guida?.fatti || []);
  const p = passi(k, metodo).find(x => !fatti.has(x.id));
  return p ? { ...p, faseNome: FASI.find(f => f.id === p.fase)?.nome } : null;
}
function viewHome(L = lookAttivo(), sim = '') {
  const H = imp().home;
  const k = H.evidenza ? kitInEvidenza() : null, pr = k && progresso(k), nx = prossimoPasso(k), o = k && ordineDi(k);
  const attivi = DB.kit.filter(x => x.tipo !== 'figure' && x.stato !== 'top_coat');
  const daComprare = fabbisogno(attivi).filter(x => !x.ok).length;
  const consigli = consigliati(DB, partiDi, DB.consigli || {}).filter(c => !c.stato).length;
  const arrivo = DB.kit.filter(x => x.stato === 'in_arrivo').length + DB.ordini.filter(x => x.stato === 'in_arrivo' && !DB.kit.some(y => y.ordine_id === x.id)).length;
  const ora = new Date().getHours(), saluto = ora >= 1 && ora < 5 ? 'Ancora sveglio, pilota?' : ora < 6 ? 'Buonanotte' : ora < 13 ? 'Buongiorno' : ora < 18 ? 'Buon pomeriggio' : 'Buonasera';
  const card = !H.evidenza ? '' : !k ? `<section class="evid brk"><div class="ev-lab">${icoSez('hangar', 14)} KIT IN EVIDENZA</div>
      <p class="lead">Non hai ancora kit nell'hangar. Carica una fattura o aggiungine uno a mano.</p><div class="row"><button class="btn pri" data-fab>＋ Aggiungi</button></div></section>`
    : `<section class="evid brk">
      <div class="ev-top"><span class="ev-lab"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v7"/></svg> KIT IN EVIDENZA</span><button class="linkbtn" data-scegliev>Cambia</button></div>
      <div class="ev-kit"><a class="ev-img" href="#/hangar/${esc(k.id)}">${kitImg(k)}</a>
        <div class="ev-info"><div class="ev-nome">${esc(k.nome)}</div><div class="muted small">${esc([k.marca, k.scala, nomeStato(k)].filter(Boolean).join(' · '))}</div>
        ${k.tipo === 'figure' ? '' : `<div class="ev-track">${traccia(k)}</div>`}</div></div>
      ${k.stato === 'in_arrivo' ? `<div class="ev-next"><span class="k">IN ARRIVO</span><b>${o?.arrivo_previsto ? 'Previsto per il ' + dataIt(o.arrivo_previsto) : 'Ancora in viaggio'}</b><span class="muted small">Intanto puoi preparare la guida e la lista della spesa.</span></div>` : ''}
      ${nx ? `<div class="ev-next"><span class="k">PROSSIMO STEP · ${esc((nx.faseNome || '').toUpperCase())}${pr ? ` · ${pr.fatti}/${pr.totale}` : ''}</span><b>${esc(nx.titolo)}</b></div>
        <a class="btn pri big" href="#/guida/${esc(k.id)}/step/${esc(nx.id)}">Riprendi da qui →</a>`
      : k.tipo === 'figure' ? `<a class="btn big" href="#/guida/${esc(k.id)}">Consigli di cura →</a>`
      : `<div class="ev-next"><span class="k">COMPLETATO</span><b>Tutti gli step sono fatti. Bel lavoro!</b></div><a class="btn big" href="#/guida/${esc(k.id)}">Apri la guida →</a>`}
    </section>`;
  return `<section class="home ${H.evidenza ? '' : 'solo-disegno'} ${H.numeri ? '' : 'senza-numeri'}" style="--hc:${L.colore || 'var(--accent)'}">
    ${heroHtml(L.g, L.stile, sim || (HERO_ANIM ? 'gioca' : ''))}
    ${H.saluto ? `<div class="home-saluto"><span>SYS·00 / PLANCIA</span><b>${saluto}${DB.meta?.nome ? ', ' + esc(DB.meta.nome) : ''}</b></div>` : ''}
    ${card}
    ${H.numeri ? `<div class="home-stat">
      <a class="hs brk" href="#/hangar"><b>${arrivo}</b><span>in arrivo</span></a>
      <a class="hs brk" href="#/spesa"><b>${daComprare}</b><span>da comprare</span></a>
      <a class="hs brk" href="#/consigliati"><b>${consigli}</b><span>consigliati</span></a>
    </div>` : ''}</section>`;
}
function openScegliEvidenza() {
  const cur = kitInEvidenza()?.id;
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">HOME</div><h1><b>Kit in evidenza</b></h1>
    <p class="sub">Scegli il kit da tenere in prima pagina: con "Riprendi da qui" torni subito allo step dove eri rimasto.</p>
    <div class="scegli"><button class="sk brk ${imp().home.evidenza ? '' : 'on'}" data-noevid><span class="sk-img sk-vuoto">${icoSez('home', 26)}</span><span><b>Nessun kit</b><small>Solo il disegno, senza scorciatoie</small></span>${imp().home.evidenza ? '' : '<span class="sk-ok">✓</span>'}</button>${DB.kit.map(k => `<button class="sk brk ${imp().home.evidenza && k.id === cur ? 'on' : ''}" data-evidenza="${esc(k.id)}"><span class="sk-img">${kitImg(k)}</span><span><b>${esc(k.nome)}</b><small>${esc(nomeStato(k) || '')}</small></span>${imp().home.evidenza && k.id === cur ? '<span class="sk-ok">✓</span>' : ''}</button>`).join('')}</div>`);
}

// ---------- DISEGNO DELLA HOME ----------
// Quale disegno mostrare: quello scelto, oppure uno diverso a ogni apertura o ogni giorno
function disegnoAttuale() {
  const H = imp().home; if (H.disegno === 'nessuno') return null;
  const scelto = H.galleria.find(g => g.id === H.disegno) || H.galleria[0];
  if (H.rotazione === 'fisso' || H.galleria.length < 2) return scelto;
  if (H.rotazione === 'giorno') { const d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); return H.galleria[d % H.galleria.length]; }
  let id = sessionStorage.getItem('hero-apertura');
  if (!H.galleria.some(g => g.id === id)) { id = H.galleria[Math.floor(Math.random() * H.galleria.length)].id; sessionStorage.setItem('hero-apertura', id); }
  return H.galleria.find(g => g.id === id);
}
// Cosa mostra la Home adesso: il disegno scelto con sfondo, stile e colore, oppure uno dei preset in rotazione
function lookDaPreset(p) {
  const H = imp().home, base = H.galleria.find(g => g.id === p.disegno); if (!base) return null;
  return { g: { ...base, ...p.dis, aureola: { ...base.aureola, ...p.dis.aureola } }, stile: p.stile, colore: p.colore, fondale: p.fondale, intensita: p.intensita, preset: p.id };
}
function presetDiTurno() {
  const H = imp().home; if (H.rotazione !== 'preset') return null;
  const lista = (H.presetGiro.length ? H.presetGiro.map(id => H.preset.find(p => p.id === id)) : H.preset).filter(p => p && H.galleria.some(g => g.id === p.disegno));
  if (!lista.length) return null;
  let id = sessionStorage.getItem('preset-apertura');
  if (!lista.some(p => p.id === id)) {
    const prima = localStorage.getItem('preset-ultimo'), scelta = lista.length > 1 ? lista.filter(p => p.id !== prima) : lista;
    id = scelta[Math.floor(Math.random() * scelta.length)].id;
    try { sessionStorage.setItem('preset-apertura', id); localStorage.setItem('preset-ultimo', id); } catch {}
  }
  return lista.find(p => p.id === id);
}
function lookAttivo() {
  const H = imp().home, p = presetDiTurno(), l = p && lookDaPreset(p);
  return l || { g: disegnoAttuale(), stile: H.stile, colore: H.colore, fondale: H.fondale, intensita: H.intensita };
}
// L'aureola dietro al disegno: ruota di raggi, un colore o tutti i colori
let AUR_N = 0;
function aureolaSvg(a) {
  const id = 'aur' + (++AUR_N), rad = d => d * Math.PI / 180, pt = (r, d) => `${(r * Math.sin(rad(d))).toFixed(1)},${(-r * Math.cos(rad(d))).toFixed(1)}`;
  // colori: fuoco (giallo → arancio → rosso, come l'anello del God Gundam), tutti i colori, oppure il tuo colore
  const FUOCO = ['#fff1a8', '#ffd84a', '#ffb02e', '#ff7a1f', '#ff4a1c', '#e0262a'];
  const tinta = t => a.arcobaleno ? `hsl(${Math.round(t * 330)} 92% 62%)` : a.fuoco ? FUOCO[Math.min(5, Math.floor(t * 6))] : a.colore;
  let corpo = '';
  if (a.forma !== 'raggi') {
    // anello a fasce: un disco traslucido sfumato + tante strisce circolari sottili che girano piano
    const stops = a.arcobaleno ? [0, .2, .4, .6, .8, 1].map(t => `<stop offset="${(.56 + t * .44).toFixed(2)}" stop-color="${tinta(t)}" stop-opacity="${(.65 - t * .25).toFixed(2)}"/>`).join('')
      : `<stop offset=".56" stop-color="${tinta(0)}" stop-opacity=".75"/><stop offset=".7" stop-color="${tinta(.35)}" stop-opacity=".6"/><stop offset=".86" stop-color="${tinta(.7)}" stop-opacity=".5"/><stop offset="1" stop-color="${tinta(.99)}" stop-opacity=".2"/>`;
    const strisce = Array.from({ length: 22 }, (_, i) => { const t = i / 21, r = 58 + t * 44, dash = 8 + (i * 37 % 60), gap = 3 + (i * 13 % 18);
      return `<circle r="${r.toFixed(1)}" fill="none" stroke="${tinta(t)}" stroke-width="${(1.6 - t * .7).toFixed(2)}" stroke-opacity="${(.85 - (i % 3) * .2).toFixed(2)}" stroke-dasharray="${dash} ${gap}" transform="rotate(${i * 47})"/>`; }).join('');
    corpo += `<defs><radialGradient id="${id}" r=".5" cx=".5" cy=".5" gradientUnits="objectBoundingBox"><stop offset=".53" stop-color="${tinta(0)}" stop-opacity="0"/>${stops}</radialGradient></defs>
      <circle r="104" fill="url(#${id})"/><g class="aur-rot">${strisce}</g>
      <circle r="57" fill="none" stroke="${tinta(0)}" stroke-width="1.4" stroke-opacity=".9"/><circle r="102" fill="none" stroke="${tinta(1)}" stroke-width="1" stroke-opacity=".6" class="aur-rot2" stroke-dasharray="40 10"/>`;
  }
  if (a.forma !== 'anello') {
    const n = a.raggi, w = 360 / n * .3, r0 = a.forma === 'entrambi' ? 100 : 60, r1 = a.forma === 'entrambi' ? 112 : 98;
    corpo += `<g class="aur-rot">${Array.from({ length: n }, (_, i) => { const d = i * 360 / n, c = tinta(i / n); return `<polygon points="${pt(r0, d - w * .6)} ${pt(r1, d)} ${pt(r0, d + w * .6)} ${pt(r0 + 6, d)}" fill="${c}" fill-opacity=".55" stroke="${c}" stroke-width="1"/>`; }).join('')}</g>`;
    if (a.forma === 'raggi') corpo += `<circle r="56" fill="none" stroke="${tinta(.5)}" stroke-width="3.5"/><circle r="48" fill="none" stroke="${tinta(.5)}" stroke-width="1" stroke-opacity=".7"/>`;
  }
  return `<div class="aureola ${a.forma === 'raggi' ? '' : 'anello'} ${a.gira ? '' : 'ferma'}" style="--ayn:${a.y};--ax:${a.x}%;--ad:${a.dim}%;--ac:${a.arcobaleno ? '#fff' : a.fuoco ? '#ff8a2a' : a.colore}"><svg viewBox="-115 -115 230 230" aria-hidden="true">${corpo}</svg></div>`;
}
function heroHtml(g, stile, extra = '') {
  if (!g) return '<div class="home-hero vuoto" aria-hidden="true"></div>';
  // i disegni "a colori" si mostrano sempre con i loro colori; gli altri prendono lo stile e il colore scelti
  const st = g.colori ? 'colori' : stile, img = g.svg ? `<div class="hero-svg">${MECHA_SVG}</div>` : st === 'linee' || st === 'colori' ? `<img src="${esc(g.url)}" alt="" decoding="async">` : '<div class="hero-tinta"></div>';
  return `<div class="home-hero st-${st} en-${g.entrata} ef-${g.effetto} ${g.base ? 'ds-' + g.id : ''} ${extra}" data-hero="${esc(g.id)}" style="--hero:url('${esc(g.url)}');--sc:${g.scala};--dy:${g.y}%;--luce:${g.luce};--sx:${g.specchia ? -1 : 1}">
    <div class="hero-quadro">${g.aureola.on ? `<div class="aur-box">${aureolaSvg(g.aureola)}</div>` : ''}
    <div class="hero-pos"><div class="hero-ent"><div class="hero-eff">${img}</div></div></div></div>
    <span class="hero-scan"></span><span class="hero-flash"></span></div>`;
}
let HERO_ANIM = false;
// Il fondale sta fuori dalla pagina (dietro a tutto) e si vede solo nella Home
// Il disegno della Home riempie tutto lo spazio libero dello schermo: sopra le scorciatoie, se ci sono, altrimenti fino in fondo
function spazioHome() {
  const h = $('#app > .home'); if (!h) return;
  const top = h.getBoundingClientRect().top + scrollY;
  const vh = window.visualViewport?.height || innerHeight;
  h.style.setProperty('--libero', Math.max(420, Math.round(vh - top - 8)) + 'px');
  // quello che sta sotto la Home (margini della pagina): lo tolgo, così non si scorre per niente
  const extra = document.documentElement.scrollHeight - vh;
  if (extra > 0 && h.offsetHeight - extra >= 420) h.style.setProperty('--libero', Math.round(h.offsetHeight - extra) + 'px');
}
addEventListener('resize', () => { clearTimeout(spazioHome.t); spazioHome.t = setTimeout(spazioHome, 120); });
function fondale(vista) {
  const L = vista === 'home' ? lookAttivo() : null, vuole = L && L.fondale !== 'nessuno'; let el = $('#fondale');
  if (!vuole) return el?.remove();
  if (!el) { el = document.createElement('div'); el.id = 'fondale'; el.setAttribute('aria-hidden', 'true'); document.body.prepend(el); }
  el.className = 'fondale fd-' + L.fondale; el.style.setProperty('--fi', L.intensita); el.style.setProperty('--hc', L.colore || 'var(--accent)');
}
// Suoni sincronizzati con l'animazione d'entrata (impatto della manata, atterraggio della discesa)
function suoniHero(root = document) {
  const h = $('.home-hero[data-hero]', root); if (!h || FERMO()) return;
  if (h.classList.contains('en-manata')) setTimeout(() => suona('impatto'), 1150);
  if (h.classList.contains('ds-manata') && h.querySelector('.mecha')) { setTimeout(() => suona('carica'), 450); setTimeout(() => suona('impatto'), 1130); }
  if (h.classList.contains('en-discesa')) suona('discesa');
}
function rigiocaHero(h) { if (!h) return; h.classList.remove('gioca'); void h.offsetWidth; h.classList.add('gioca'); suoniHero(h.parentElement); }

// ---------- IMPOSTAZIONI ----------
let IMP_SALVO = null;
// disegni tolti da questo dispositivo: così, se intanto un altro dispositivo ne ha aggiunti, quelli non si perdono
const RIMOSSI = new Set();
function salvaImp(patch) {
  const att = imp(), n = { ...att, ...patch, eventi: { ...att.eventi, ...(patch.eventi || {}) }, home: { ...att.home, ...(patch.home || {}) } };
  if (patch.home?.galleria) { const restano = new Set(patch.home.galleria.map(g => g.id)); att.home.galleria.forEach(g => { if (!restano.has(g.id)) RIMOSSI.add(g.id); }); }
  applicaImp(n); aggiornaAccount();
  clearTimeout(IMP_SALVO); IMP_SALVO = setTimeout(async () => {
    IMP_SALVO = null; const via = [...RIMOSSI];
    try { await api('impostazioni', { method: 'PUT', body: { ...imp(), rimossi: via } }); via.forEach(id => RIMOSSI.delete(id)); DB.impostazioni = imp(); } catch (e) { toast(e.message); }
  }, 450);
}
const salvaDisegno = (id, campi) => salvaImp({ home: { galleria: imp().home.galleria.map(g => g.id === id ? { ...g, ...campi, aureola: { ...g.aureola, ...(campi.aureola || {}) } } : g) } });
// L'immagine del pulsante Account in alto (es. lo stemma che carichi tu)
// Uno stemma a un solo colore su sfondo trasparente (come quello Tekkadan) si ricolora col colore del set
const MONO_KEY = 'atelier-emblema';
async function stemmaMono(url) {
  let mem = {}; try { mem = JSON.parse(localStorage.getItem(MONO_KEY) || '{}'); } catch {}
  if (url in mem) return mem[url];
  const ok = await new Promise(fine => {
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => { try {
      const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 48, 48);
      const d = x.getImageData(0, 0, 48, 48).data; let tr = 0, op = 0, hs = [];
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 30) { tr++; continue; } if (d[i + 3] < 200) continue; op++; const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); hs.push(mx - mn < 30 ? -1 : Math.round(Math.atan2(Math.sqrt(3) * (d[i + 1] - d[i + 2]), 2 * d[i] - d[i + 1] - d[i + 2]) * 180 / Math.PI)); }
      const base = hs.find(h => h >= -180) ?? -1, uguali = hs.filter(h => h === -1 ? base === -1 : Math.abs(((h - base + 540) % 360) - 180) < 25).length;
      fine(tr > 300 && op > 50 && uguali / hs.length > .9);
    } catch { fine(false); } };
    im.onerror = () => fine(false); im.src = url;
  });
  mem[url] = ok; try { localStorage.setItem(MONO_KEY, JSON.stringify(mem)); } catch {}
  return ok;
}
function aggiornaAccount() {
  const a = $('.top .acc'); if (!a) return; const url = imp().account;
  const ha = a.querySelector('img, .emblema');
  if (url && (!ha || ha.dataset.u !== url)) {
    a.innerHTML = `<img src="${esc(url)}" alt="" data-u="${esc(url)}">`; a.classList.add('img');
    stemmaMono(url).then(m => { if (m && imp().account === url) a.innerHTML = `<i class="emblema" data-u="${esc(url)}" style="--m:url('${esc(url)}')"></i>`; });
  }
  if (!url && ha) { a.classList.remove('img'); a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5 C5.5 16.5 8.5 14.5 12 14.5 C15.5 14.5 18.5 16.5 19.5 20.5"/></svg>'; }
}
const opz = (nome, val, lista, render) => `<div class="opz" role="radiogroup">${Object.entries(lista).filter(([id, o]) => !o.segreto || imp().segreti.includes(id) || val === id).map(([id, o]) => `<button class="op ${val === id ? 'on' : ''} ${o.segreto ? 'segreto' : ''}" role="radio" aria-checked="${val === id}" data-imp="${nome}" data-v="${id}">${render(id, o)}</button>`).join('')}</div>`;
const interruttore = (nome, on, testo, sotto = '') => `<button class="swi ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-impsw="${nome}"><span class="swi-t"><b>${testo}</b>${sotto ? `<small>${sotto}</small>` : ''}</span><i></i></button>`;
// Impostazioni: pagina principale pulita (anteprima della Home + elenco), ogni sezione nella sua pagina
const SEZ_IMP = {
  home: { nome: 'Home e sfondo', ico: 'home', desc: () => { const H = imp().home; return H.rotazione === 'preset' && H.preset.length ? `Rotazione di ${H.presetGiro.length || H.preset.length} preset` : (lookAttivo().g?.nome || 'Nessun disegno'); } },
  aspetto: { nome: 'Aspetto', ico: 'impostazioni', desc: () => `${TEMI[imp().tema].nome} · ${CARATTERI[imp().carattere].nome}` },
  suoni: { nome: 'Suoni', ico: 'suono', desc: () => imp().suoni ? `${SET_SUONI[imp().set].nome} · ${Math.round(imp().volume * 100)}%` : 'Spenti' },
  avvio: { nome: 'Avvio e animazioni', ico: 'grafico', desc: () => `${AVVII[imp().avvio].nome} · ${ANIMAZIONI[imp().animazioni].nome}` },
  account: { nome: 'Account', ico: 'account', desc: () => 'Immagine, sincronizzazione, app' },
  galleria: { nome: 'Galleria dei disegni', padre: 'home', desc: () => `${imp().home.galleria.length} disegni` },
  automatici: { nome: 'Disegni automatici', padre: 'home', desc: () => [imp().home.pinterest ? 'Pinterest collegata' : '', CARTELLA.handle ? 'cartella collegata' : ''].filter(Boolean).join(' · ') || 'Pinterest e cartella del PC' },
};
const miniLook = L => {
  if (!L?.g) return '<span class="mlook vuoto">—</span>';
  const g = L.g, tinta = !g.colori && !g.svg && L.stile !== 'linee';
  return `<span class="mlook" style="--hc:${L.colore || 'var(--accent)'}">${L.fondale !== 'nessuno' ? `<span class="fondale fd-${L.fondale}" style="--fi:${L.intensita}"></span>` : ''}${g.svg ? `<span class="mini-svg">${MECHA_SVG}</span>` : tinta ? `<span class="mini-tinta" style="--hero:url('${esc(g.url)}')"></span>` : `<img src="${esc(g.url)}" alt="" loading="lazy">`}</span>`;
};
const riga = (href, ico, nome, valore, extra = '') => `<a class="imp-riga" href="${href}">${ico ? `<span class="ir-ico">${ico}</span>` : ''}<span class="ir-t"><b>${nome}</b>${valore ? `<small>${esc(valore)}</small>` : ''}</span>${extra}<span class="ir-go" aria-hidden="true">›</span></a>`;
const gruppo = (titolo, corpo, nota = '') => `<section class="imp-gruppo">${titolo ? `<h2 class="imp-gt">${titolo}</h2>` : ''}<div class="imp-box">${corpo}</div>${nota ? `<p class="imp-nota">${nota}</p>` : ''}</section>`;
// scelta singola come elenco (✓ a destra): più pulito dei riquadri
const scelta = (nome, val, lista) => Object.entries(lista).filter(([id, o]) => !o.segreto || imp().segreti.includes(id) || val === id).map(([id, o]) => `<button class="imp-riga scelta ${val === id ? 'on' : ''}" role="radio" aria-checked="${val === id}" data-imp="${nome}" data-v="${id}"><span class="ir-t"><b>${o.nome}</b>${o.desc ? `<small>${o.desc}</small>` : ''}</span><span class="ir-ok" aria-hidden="true">${val === id ? '✓' : ''}</span></button>`).join('');
function viewImpostazioni() {
  const I = imp(), H = I.home, sez = (location.hash.split('/')[2] || '').replace(/\W/g, ''), L = lookAttivo();
  const presetOn = id => { const p = PRESET[id]; return Object.entries(p.imp).every(([k, v]) => I[k] === v) && Object.entries(p.home).every(([k, v]) => H[k] === v); };
  const anteprima = (href) => `<div class="imp-hero">${href ? `<a class="ih-pv" href="${href}" aria-label="Home e sfondo">` : '<button class="ih-pv" data-studio aria-label="Apri lo studio">'}<span class="pc-pv">${miniLook(L)}</span>${href ? '</a>' : '</button>'}
    <div class="ih-t"><span class="code">LA TUA HOME</span><b>${esc(L.g?.nome || 'Solo lo sfondo')}</b><small>${esc([L.fondale && L.fondale !== 'nessuno' ? 'Sfondo ' + (FONDALI[L.fondale]?.nome || '').toLowerCase() : 'Senza sfondo', H.rotazione === 'preset' && H.preset.length ? 'preset a rotazione' : ''].filter(Boolean).join(' · '))}</small>
    <button class="btn pri" data-studio>Apri lo studio</button></div></div>`;
  if (!SEZ_IMP[sez]) return `<div class="imp-pag">${titolo('SYS·09', 'IMPOSTAZIONI', '', '')}${anteprima('#/impostazioni/home')}
    ${gruppo('', ['home', 'aspetto', 'suoni', 'avvio', 'account'].map(id => riga('#/impostazioni/' + id, icoSez(SEZ_IMP[id].ico, 20), SEZ_IMP[id].nome, SEZ_IMP[id].desc())).join(''))}</div>`;
  const z = SEZ_IMP[sez], corpo = { home: () => `${anteprima('')}
  <section class="imp-gruppo"><div class="imp-gt-r"><h2 class="imp-gt">I miei preset</h2>${H.preset.length ? `<button class="swi mini-sw ${H.rotazione === 'preset' ? 'on' : ''}" role="switch" aria-checked="${H.rotazione === 'preset'}" data-protaz><span class="swi-t"><b>Rotazione</b></span><i></i></button>` : ''}</div>
    <div class="presets">${H.preset.map(p => { const Lp = lookDaPreset(p), giro = H.presetGiro.includes(p.id); return `<div class="pcard ${giro ? 'giro' : ''} ${L.preset === p.id ? 'ora' : ''}"><button class="pc-apri" data-papri="${esc(p.id)}"><span class="pc-pv">${Lp ? miniLook(Lp) : '<span class="mlook vuoto">Disegno tolto</span>'}</span><b>${esc(p.nome)}</b></button><button class="pc-giro ${giro ? 'on' : ''}" data-pgiro="${esc(p.id)}" aria-pressed="${giro}" title="${giro ? 'In rotazione: tocca per togliere' : 'Metti in rotazione'}">${giro ? '🔀 Sì' : '🔀 No'}</button></div>`; }).join('')}
      <button class="pcard pnuovo" data-pnuovo><span class="pc-pv"><span class="mlook vuoto">＋</span></span><b>Nuovo preset</b></button></div>
    <p class="imp-nota">${H.preset.length ? `${H.presetGiro.length || H.preset.length} di 10 in rotazione: a ogni apertura uno a caso.` : 'Crea un look nello studio e salvalo: potrai alternarne fino a 10.'}</p></section>
  ${gruppo('Disegni', riga('#/impostazioni/galleria', icoSez('magazzino', 20), 'Galleria', SEZ_IMP.galleria.desc()) + riga('#/impostazioni/automatici', '📌', 'Disegni automatici', SEZ_IMP.automatici.desc()))}
  ${gruppo('All\'apertura mostra', scelta('home.rotazione', H.rotazione, ROTAZIONI))}
  ${gruppo('Nella Home', interruttore('home.evidenza', H.evidenza, 'Kit in evidenza', 'Con "Riprendi da qui"') + interruttore('home.numeri', H.numeri, 'Numeri rapidi', 'In arrivo, da comprare, consigliati') + interruttore('home.saluto', H.saluto, 'Saluto'))}`,
  galleria: () => `<section class="imp-gruppo gal-pag">
    ${chipsGal(H.galleria)}${filtriGalHtml(H.galleria)}
    <div class="gal" data-f="${GALFIL}"><label class="galit galadd"><span class="dis-pv"><span>＋</span></span><b>Aggiungi</b><small>Immagini o pacchetto .zip</small><input type="file" accept="image/*,.json,application/json,.zip,application/zip" multiple hidden data-heroimg></label>
      ${H.galleria.map(g => `<div class="galit ${H.disegno === g.id ? 'on' : ''}" data-gid="${esc(g.id)}" data-cat="${catDisegno(g).join(' ')}" ${visibileGal(g) ? '' : 'hidden'}><button class="galsel" data-studis="${esc(g.id)}"><span class="dis-pv">${g.aureola.on ? '<i class="gal-aur"></i>' : ''}${g.svg ? MECHA_SVG : `<img src="${esc(g.url)}" alt="" loading="lazy">`}</span><b>${esc(g.nome)}</b><small>${esc(riconosci(g).modello)}</small></button></div>`).join('')}
      <div class="galit ${H.disegno === 'nessuno' ? 'on' : ''}"><button class="galsel" data-imp="home.disegno" data-v="nessuno"><span class="dis-pv"><span>—</span></span><b>Nessun disegno</b><small>Solo lo sfondo</small></button></div></div>
    <p class="imp-nota">Tocca un disegno per aprirlo nello studio.</p></section>`,
  automatici: () => `<section class="imp-gruppo">${pinterestHtml()}</section><section class="imp-gruppo">${cartellaHtml()}</section>`,
  aspetto: () => `
  <section class="imp-gruppo"><h2 class="imp-gt">Set pronti</h2>
    <div class="preset">${Object.entries(PRESET).map(([id, p]) => { const t = TEMI[p.imp.tema].v; return `<button class="pre ${presetOn(id) ? 'on' : ''}" data-preset="${id}" style="--pb:${t.bg || '#1c1d1f'};--pc:${t.card2 || '#2a2c2f'};--pa:${ACCENTI[p.imp.accento].hex}"><b style="font-family:${CARATTERI[p.imp.carattere].tit}, sans-serif">${p.nome}</b><small>${p.serie}</small></button>`; }).join('')}</div>
    <p class="imp-nota">Un tocco cambia tema, colori, scrittura, sfondo e suoni. Poi puoi ritoccare tutto qui sotto.</p></section>
  <section class="imp-gruppo"><h2 class="imp-gt">Tema</h2>${opz('tema', I.tema, TEMI, (id, t) => `<span class="tema-sw" style="--b:${t.v.bg || '#121213'};--c:${t.v.card || '#1f1f21'};--l:${t.v.line2 || '#48484c'}"><i></i><i></i><i></i></span><b>${t.nome}</b>`)}</section>
  <section class="imp-gruppo"><h2 class="imp-gt">Colore principale</h2>
    <div class="accenti">${Object.entries(ACCENTI).filter(([id, a]) => !a.mio && (!a.segreto || I.segreti.includes(id) || I.accento === id)).map(([id, a]) => `<button class="acc-b ${I.accento === id ? 'on' : ''}" data-imp="accento" data-v="${id}" aria-label="${a.nome}" title="${a.nome}" style="--a:${a.mio ? I.accentoMio : a.hex}"></button>`).join('')}
      <label class="acc-b acc-mio ${I.accento === 'mio' ? 'on' : ''}" title="Scegli tu" style="--a:${I.accentoMio}"><input type="color" value="${I.accentoMio}" data-impcol="accentoMio" aria-label="Il tuo colore"></label></div>
    <p class="imp-nota">${esc(ACCENTI[I.accento]?.nome || '')}</p></section>
  <section class="imp-gruppo"><h2 class="imp-gt">Scrittura</h2>
    ${opz('carattere', I.carattere, CARATTERI, (id, c) => `<span class="font-es" style="font-family:${c.tit}, sans-serif">Barbatos</span><span class="font-cp" style="font-family:${c.font}, sans-serif">${c.nome}</span>`)}</section>
  <section class="imp-gruppo"><h2 class="imp-gt">Grandezza del testo</h2>${opz('testo', I.testo, TESTI, (id, t) => `<b style="font-size:${13 * t.z}px">Aa</b><small>${t.nome}</small>`)}</section>`,
  avvio: () => `${gruppo('Avvio dell\'app', scelta('avvio', I.avvio, AVVII), 'Il telefono non fa partire suoni prima di un tocco: per sentire il reattore scegli "Tocca per accendere".')}${gruppo('Animazioni', scelta('animazioni', I.animazioni, ANIMAZIONI))}`,
  suoni: () => `${gruppo('', interruttore('suoni', I.suoni, 'Suoni', 'Tutti originali') + `<label class="vol imp-vol ${I.suoni ? '' : 'off'}">${icoSez('suono', 20)}<input type="range" min="0" max="1.5" step="0.05" value="${I.volume}" data-volume aria-label="Volume"><span>${Math.round(I.volume * 100)}%</span></label>`)}
  ${gruppo('Set di suoni', scelta('set', I.set, SET_SUONI))}
  <div class="row prove">${[['tap', 'Tocco'], ['apri', 'Apertura'], ['conferma', 'Step fatto'], ['fase', 'Fase'], ['avvio', 'Avvio']].map(([id, n]) => `<button class="btn small" data-prova="${id}">▶ ${n}</button>`).join('')}</div>
  ${gruppo('Quando suonare', Object.entries(EVENTO_TXT()).map(([id, t]) => interruttore('eventi.' + id, I.eventi[id], t)).join(''))}`,
  account: () => `${gruppo('Pulsante in alto', `<div class="imp-riga"><span class="acc-pv">${I.account ? `<img src="${esc(I.account)}" alt="">` : icoSez('account', 26)}</span><span class="ir-t"><b>Immagine dell'account</b><small>Uno stemma o un'immagine tua (PNG trasparente)</small></span>
      <span class="row"><label class="btn small">${I.account ? 'Cambia' : 'Carica'}<input type="file" accept="image/*" hidden data-accimg></label>${I.account ? '<button class="btn small" data-accvia>Togli</button>' : ''}</span></div>`)}
  ${gruppo('App', `<button class="imp-riga" data-account><span class="ir-t"><b>Sincronizzazione, installazione e novità</b></span><span class="ir-go">›</span></button><button class="imp-riga" data-impreset><span class="ir-t"><b>Torna alle impostazioni di base</b><small>Galleria e immagine dell'account restano</small></span><span class="ir-go">›</span></button>`, I.segreti.length ? `🔓 Segreti trovati: ${I.segreti.length}` : '')}` }[sez]();
  const su = z.padre ? `#/impostazioni/${z.padre}` : '#/impostazioni', suNome = z.padre ? SEZ_IMP[z.padre].nome : 'Impostazioni';
  return `<div class="imp-pag ${sez === 'galleria' ? 'larga' : ''}"><a class="indietro" href="${su}">‹ ${suNome}</a>${titolo('SYS·09 / ' + suNome.toUpperCase(), z.nome.toUpperCase(), '', '')}${corpo}</div>`;
}
const EVENTO_TXT = () => EVENTI_SUONO;
const COLORI_DIS = ['#f4f4f2', '#e6dc2a', '#ffb02e', '#ff6464', '#ff3355', '#ff5c8a', '#b99dff', '#7aa7ff', '#4fd8ff', '#4dffc3', '#39ff88', '#8fcf6a'];
// Filtri della galleria (con tanti disegni): a un colore, a colori, scribble, neon, i tuoi
const GAL_FILTRI = { tutti: 'Tutti', mono: 'Un colore', colori: 'A colori', scribble: 'Scribble', neon: 'Occhi neon', pin: 'Da Pinterest', miei: 'Caricati da te' };
let GALFIL = 'tutti', GALMOD = '', GALSER = '';
function catDisegno(g) {
  const c = [g.colori ? 'colori' : 'mono'];
  if (g.stile === 'scribble' || /scribble|schizzo/i.test(g.nome)) c.push('scribble');
  if (/neon/i.test(g.nome)) c.push('neon');
  if (g.fonte === 'pinterest' || (g.chiave || '').startsWith('pin-')) c.push('pin');
  else if (!g.base && !(g.chiave || '').startsWith('pk-')) c.push('miei');
  return c;
}
// Nome del Gundam e serie: dal pacchetto, altrimenti li riconosco dal nome del disegno (o dal titolo del pin)
const IBO = 'Iron-Blooded Orphans', UC0 = 'Mobile Suit Gundam', CCA = 'Char\'s Counterattack', SEED = 'Gundam SEED', SEEDD = 'Gundam SEED Destiny';
const MODELLI = [
  [/god ?gundam|\bgod\b|burning gundam/i, 'God Gundam', 'G Gundam'], [/master ?gundam/i, 'Master Gundam', 'G Gundam'], [/shining/i, 'Shining Gundam', 'G Gundam'],
  [/strike ?freedom/i, 'Strike Freedom', SEEDD], [/infinite ?justice/i, 'Infinite Justice', SEEDD], [/destiny/i, 'Destiny', SEEDD],
  [/freedom/i, 'Freedom', SEED], [/justice/i, 'Justice', SEED], [/astray/i, 'Astray', 'Gundam SEED Astray'], [/\bstrike\b|aile/i, 'Strike', SEED],
  [/barbatos|lupus/i, 'Barbatos', IBO], [/vidar|kimaris/i, 'Vidar', IBO], [/marchosias/i, 'Marchosias', IBO], [/bael/i, 'Bael', IBO], [/gusion/i, 'Gusion', IBO], [/flauros/i, 'Flauros', IBO],
  [/sazabi/i, 'Sazabi', CCA], [/hi[- ]?(ν|nu)\b/i, 'Hi-ν Gundam', CCA], [/(ν|\bnu)[- ]?gundam|rx-?93/i, 'ν Gundam', CCA],
  [/zaku/i, 'Zaku', UC0], [/rx-?78|first gundam|gundam rx/i, 'RX-78-2', UC0],
  [/unicorn/i, 'Unicorn', 'Gundam Unicorn'], [/banshee/i, 'Banshee', 'Gundam Unicorn'], [/sinanju/i, 'Sinanju', 'Gundam Unicorn'],
  [/qan ?\[?t\]?|00 ?qant/i, '00 Qan[T]', 'Gundam 00'], [/exia/i, 'Exia', 'Gundam 00'], [/\b00\b|00 ?raiser|double ?o/i, '00 Gundam', 'Gundam 00'],
  [/aerial/i, 'Aerial', 'The Witch from Mercury'], [/calibarn/i, 'Calibarn', 'The Witch from Mercury'], [/pharact|lfrith/i, 'Lfrith', 'The Witch from Mercury'],
  [/wing ?zero|wing gundam/i, 'Wing Zero', 'Gundam Wing'], [/deathscythe/i, 'Deathscythe', 'Gundam Wing'], [/epyon/i, 'Epyon', 'Gundam Wing'],
  [/mk-?ii|mk ?2\b/i, 'Gundam Mk-II', 'Zeta Gundam'], [/zeta|z gundam/i, 'Zeta Gundam', 'Zeta Gundam'], [/\bmk ?1\b/i, 'Gundam Mk 1', 'Altri'],
  [/sigma|σ/i, 'Σ Gundam', 'Altri'], [/xi gundam|ξ/i, 'Ξ Gundam', 'Hathaway'], [/penelope/i, 'Penelope', 'Hathaway'],
];
const riconosciTesto = t => { for (const [re, modello, serie] of MODELLI) if (re.test(t || '')) return { modello, serie }; return null; };
function riconosci(g) {
  if (g.modello) return { modello: g.modello, serie: g.serie || riconosciTesto(g.modello)?.serie || 'Altri' };
  return riconosciTesto(g.nome) || (g.base ? { modello: g.svg ? 'Vari' : 'RX-78-2', serie: g.svg ? 'Altri' : UC0 } : { modello: 'Vari', serie: 'Altri' });
}
const visibileGal = g => (GALFIL === 'tutti' || catDisegno(g).includes(GALFIL)) && (!GALMOD || riconosci(g).modello === GALMOD) && (!GALSER || riconosci(g).serie === GALSER);
function filtriGalHtml(G) {
  const conta = campo => { const m = new Map(); G.forEach(g => { const v = riconosci(g)[campo]; m.set(v, (m.get(v) || 0) + 1); }); return [...m].sort((a, b) => (a[0] === 'Vari' || a[0] === 'Altri') - (b[0] === 'Vari' || b[0] === 'Altri') || b[1] - a[1] || a[0].localeCompare(b[0])); };
  const sel = (campo, val, tutti, etichetta) => `<label class="galsel-f"><span>${etichetta}</span><select data-galsf="${campo}" aria-label="${etichetta}"><option value="">${tutti}</option>${conta(campo).map(([v, n]) => `<option value="${esc(v)}" ${val === v ? 'selected' : ''}>${esc(v)} (${n})</option>`).join('')}</select></label>`;
  return `<div class="galtendine">${sel('modello', GALMOD, 'Tutti i Gundam', 'Gundam')}${sel('serie', GALSER, 'Tutte le serie', 'Serie')}<span class="muted small" id="galconta"></span></div>`;
}
const chipsGal = G => `<div class="galfiltri" role="group" aria-label="Filtra i disegni">${Object.entries(GAL_FILTRI).map(([id, n]) => [id, n, id === 'tutti' ? G.length : G.filter(g => catDisegno(g).includes(id)).length]).filter(([id, , c]) => c || id === 'tutti' || GALFIL === id).map(([id, n, c]) => `<button class="chip ${GALFIL === id ? 'on' : ''}" data-galfil="${id}">${n} <small>${c}</small></button>`).join('')}</div>`;
function filtraGal() {
  const G = imp().home.galleria; let n = 0;
  $$('.gal .galit[data-gid]').forEach(it => { const g = G.find(x => x.id === it.dataset.gid); const v = !g || visibileGal(g); it.hidden = !v; if (v) n++; });
  const c = $('#galconta'); if (c) c.textContent = GALFIL === 'tutti' && !GALMOD && !GALSER ? '' : `${n} disegni`;
}

// Modifica di un disegno della galleria: anteprima dal vivo + tutte le regolazioni
function openDisegno(id) {
  const g = imp().home.galleria.find(x => x.id === id); if (!g) return;
  const sl = (campo, nome, min, max, step, v, fmt = x => x) => `<label class="vol">${nome}<input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-galf="${campo}"><span>${fmt(v)}</span></label>`;
  const a = g.aureola;
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">HOME · DISEGNO</div>
    <h1><input class="inl titin" value="${esc(g.nome)}" data-galf="nome" maxlength="40" aria-label="Nome del disegno"></h1>
    <div class="dis-anteprima" id="disprev">${heroHtml(g, imp().home.stile, 'anteprima gioca')}</div>
    <div class="row"><button class="btn small" data-galplay>▶ Rivedi l'animazione</button><button class="btn small pri" data-imp="home.disegno" data-v="${esc(g.id)}">Usa nella Home</button></div>
    <h2>Entrata</h2>${opzG('entrata', g.entrata, ENTRATE)}
    <h2>Effetto continuo</h2>${opzG('effetto', g.effetto, EFFETTI)}
    <h2>Aureola dietro</h2>
    ${g.colori && /god/i.test(g.nome) ? '<p class="muted small">In questo disegno l\'aureola colorata c\'è già. Puoi aggiungerne un\'altra animata se vuoi.</p>' : ''}
    <div class="swis"><button class="swi ${a.on ? 'on' : ''}" role="switch" aria-checked="${a.on}" data-galsw="aureola.on"><span class="swi-t"><b>Mostra l'aureola</b><small>Accendila o spegnila quando vuoi</small></span><i></i></button>
    <button class="swi ${a.gira ? 'on' : ''}" role="switch" aria-checked="${a.gira}" data-galsw="aureola.gira"><span class="swi-t"><b>Fa girare l'aureola</b><small>Spento = aureola ferma</small></span><i></i></button>
      <button class="swi ${a.fuoco ? 'on' : ''}" role="switch" aria-checked="${a.fuoco}" data-galsw="aureola.fuoco"><span class="swi-t"><b>Colori del fuoco</b><small>Giallo, arancio e rosso, come il God Gundam</small></span><i></i></button>
      <button class="swi ${a.arcobaleno ? 'on' : ''}" role="switch" aria-checked="${a.arcobaleno}" data-galsw="aureola.arcobaleno"><span class="swi-t"><b>Tutti i colori</b><small>Arcobaleno</small></span><i></i></button></div>
    <h3>Forma</h3>${opzG('aureola.forma', a.forma, FORME_AUREOLA)}
    <div class="row colrow"><label class="colpick">Colore <input type="color" value="${a.colore}" data-galf="aureola.colore"></label>${['#e6dc2a', '#ff6464', '#7aa7ff', '#5fd6a0', '#ff9d52', '#b99dff', '#f4f4f2'].map(c => `<button class="colsw" style="--c:${c}" data-galcol="${c}" aria-label="Colore ${c}"></button>`).join('')}</div>
    ${sl('aureola.dim', 'Grandezza', 40, 180, 5, a.dim, v => v + '%')}${sl('aureola.y', 'Altezza', 0, 120, 1, a.y, v => v + '%')}${sl('aureola.x', 'Sinistra / destra', 10, 90, 1, a.x, v => v + '%')}${sl('aureola.raggi', 'Raggi', 6, 32, 1, a.raggi)}
    <h2>Posizione e aspetto</h2>
    ${sl('scala', 'Grandezza', .4, 1.6, .05, g.scala, v => Math.round(v * 100) + '%')}${sl('y', 'Su / giù', -40, 40, 1, g.y, v => v + '%')}${sl('luce', 'Luminosità', .1, 1, .05, g.luce, v => Math.round(v * 100) + '%')}
    <div class="swis"><button class="swi ${g.specchia ? 'on' : ''}" role="switch" aria-checked="${g.specchia}" data-galsw="specchia"><span class="swi-t"><b>Specchia</b><small>Guarda dall'altra parte</small></span><i></i></button></div>
    ${g.base ? '' : `<div class="row" style="margin-top:18px"><button class="btn small danger" data-galdel="${esc(g.id)}">Elimina dalla galleria</button></div>`}`);
  $('.sheet').dataset.disegno = id;
  suoniHero($('#disprev'));
}
const opzG = (campo, val, lista) => `<div class="opz">${Object.entries(lista).map(([id, o]) => `<button class="op ${val === id ? 'on' : ''}" data-galopz="${campo}" data-v="${id}"><b>${o.nome}</b>${o.desc ? `<small>${o.desc}</small>` : ''}</button>`).join('')}</div>`;
// aggiorna solo l'anteprima del disegno aperto (senza ridisegnare la scheda e senza perdere il punto)
function aggiornaAnteprima(rigioca = false) {
  const sh = $('.sheet'), id = sh?.dataset.disegno, g = imp().home.galleria.find(x => x.id === id); if (!g) return;
  $('#disprev').innerHTML = heroHtml(g, imp().home.stile, 'anteprima' + (rigioca ? ' gioca' : ' fermo'));
  if (rigioca) suoniHero($('#disprev'));
}

// un campo del disegno aperto (nome, colore, cursori): mentre trascini aggiorno l'anteprima, quando lasci salvo
function campoDisegno(el, fine) {
  const id = $('.sheet')?.dataset.disegno; if (!id) return;
  const [a, b] = el.dataset.galf.split('.'), num = el.type === 'range', v = num ? +el.value : el.value;
  if (num) { const sp = el.nextElementSibling; if (sp) sp.textContent = a === 'scala' || a === 'luce' ? Math.round(v * 100) + '%' : b === 'raggi' ? v : v + '%'; }
  if (a === 'nome' && !fine) return;
  const campi = b ? { [a]: { [b]: v, ...(b === 'colore' ? { on: true, arcobaleno: false, fuoco: false } : {}) } } : { [a]: v };
  if (fine) { salvaDisegno(id, campi); rinfrescaSotto(); if (b === 'colore') $$('[data-galsw="aureola.on"],[data-galsw="aureola.fuoco"],[data-galsw="aureola.arcobaleno"]').forEach(x => { const on = x.dataset.galsw === 'aureola.on'; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); }); }
  else applicaImp({ ...imp(), home: { ...imp().home, galleria: imp().home.galleria.map(g => g.id === id ? { ...g, ...campi, aureola: { ...g.aureola, ...(campi.aureola || {}) } } : g) } });
  aggiornaAnteprima();
}
// ridisegna la pagina sotto la scheda (galleria o Home) senza perdere il punto
function rinfrescaSotto() { clearTimeout(rinfrescaSotto.t); rinfrescaSotto.t = setTimeout(() => { const y = scrollY; render(false); scrollTo(0, y); }, 250); }

// ---------- STUDIO HOME ----------
// Una Home simulata che cambia mentre modifichi disegno, sfondo, colori e animazioni; poi applichi o salvi come preset
let STUDIO = null;
const DIS_CAMPI = ['entrata', 'effetto', 'aureola', 'y', 'scala', 'specchia', 'luce'];
const disDi = g => JSON.parse(JSON.stringify(Object.fromEntries(DIS_CAMPI.map(k => [k, g[k]]))));
function openStudio({ disegno, preset } = {}) {
  const H = imp().home, p = preset && H.preset.find(x => x.id === preset), L = lookAttivo();
  const id = p?.disegno || disegno || (L.g?.id) || H.galleria[0]?.id, g = H.galleria.find(x => x.id === id) || H.galleria[0];
  STUDIO = { disegno: g.id, dis: p ? JSON.parse(JSON.stringify(p.dis)) : disDi(g), stile: p?.stile ?? (disegno ? H.stile : L.stile), colore: p?.colore ?? (disegno ? H.colore : L.colore),
    fondale: p?.fondale ?? (disegno ? H.fondale : L.fondale), intensita: p?.intensita ?? (disegno ? H.intensita : L.intensita), presetId: p?.id || null, nome: p?.nome || '',
    modo: STUDIO?.modo || (innerWidth > 900 ? 'pc' : 'tel'), scelta: false };
  if (!p && !disegno && L.preset) { const lp = H.preset.find(x => x.id === L.preset); if (lp) { STUDIO.presetId = lp.id; STUDIO.nome = lp.nome; STUDIO.dis = JSON.parse(JSON.stringify(lp.dis)); } }
  disegnaStudio(true);
}
const gStudio = () => imp().home.galleria.find(x => x.id === STUDIO.disegno) || imp().home.galleria[0];
const lookStudio = () => { const g = gStudio(); return { g: { ...g, ...STUDIO.dis, aureola: { ...g.aureola, ...STUDIO.dis.aureola } }, stile: STUDIO.stile, colore: STUDIO.colore, fondale: STUDIO.fondale, intensita: STUDIO.intensita }; };
const SIM = { tel: [390, 800], pc: [1280, 760] };
function simHtml(gioca) {
  const L = lookStudio(), [W, Hh] = SIM[STUDIO.modo];
  return `<div class="sim-schermo ${STUDIO.modo}" style="width:${W}px;height:${Hh}px;--hc:${L.colore || 'var(--accent)'};--simh:${Hh}px">
    ${L.fondale !== 'nessuno' ? `<div class="fondale fd-${L.fondale} sim-fd" style="--fi:${L.intensita}"></div>` : ''}
    <div class="sim-top"><span class="sim-menu"></span><span class="logo logo-tri"><i class="lg1"></i><i class="lg2"></i><i class="lg3"></i></span><span class="sim-acc"></span></div>
    <div class="sim-app">${viewHome(L, 'sim ' + (gioca && !FERMO() ? 'gioca' : 'fermo'))}</div></div>`;
}
const STUDIO_LARGO = () => matchMedia('(min-width: 900px)').matches;
function adattaSim() {
  const box = $('#simbox'), sc = box?.querySelector('.sim-schermo'); if (!sc) return;
  const [W, Hh] = SIM[STUDIO.modo];
  if (STUDIO_LARGO()) {   // PC: la Home simulata riempie tutta la colonna di sinistra, centrata
    box.style.height = ''; const k = Math.min(box.clientWidth / W, box.clientHeight / Hh);
    sc.style.transform = `scale(${k})`; sc.style.left = Math.max(0, (box.clientWidth - W * k) / 2) + 'px'; sc.style.top = Math.max(0, (box.clientHeight - Hh * k) / 2) + 'px'; return;
  }
  const k = Math.min(box.clientWidth / W, Math.min(innerHeight * .36, 560) / Hh);
  sc.style.transform = `scale(${k})`; sc.style.top = '0px'; sc.style.left = Math.max(0, (box.clientWidth - W * k) / 2) + 'px'; box.style.height = Math.round(Hh * k) + 'px';
}
function aggiornaSim(gioca = false) { const b = $('#simbox'); if (!b) return; b.innerHTML = simHtml(gioca); adattaSim(); if (gioca) suoniHero(b); }
addEventListener('resize', () => { if (STUDIO && $('#simbox')) adattaSim(); });
const sOpz = (campo, val, lista, rend = (id, o) => `<b>${o.nome}</b>${o.desc ? `<small>${o.desc}</small>` : ''}`) => `<div class="opz" data-sgrp="${campo}">${Object.entries(lista).map(([id, o]) => `<button class="op ${String(val) === id ? 'on' : ''}" data-so="${campo}" data-v="${id}">${rend(id, o)}</button>`).join('')}</div>`;
const sSw = (campo, on, testo, sotto = '') => `<button class="swi ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-ssw="${campo}"><span class="swi-t"><b>${testo}</b>${sotto ? `<small>${sotto}</small>` : ''}</span><i></i></button>`;
const FMT_S = { pct: v => Math.round(v * 100) + '%', perc: v => v + '%', n: v => v };
const sSl = (campo, nome, min, max, step, v, fmt) => `<label class="vol">${nome}<input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-sr="${campo}" data-fmt="${fmt}"><span>${FMT_S[fmt](v)}</span></label>`;
function studioHtml() {
  const S = STUDIO, H = imp().home, g = gStudio(), a = S.dis.aureola, r = riconosci(g);
  const nomeSugg = `${r.modello === 'Vari' ? g.nome : r.modello} · ${FONDALI[S.fondale].nome}`.slice(0, 30);
  return `<div class="st-testa"><div class="code">HOME · STUDIO${S.presetId ? ' · PRESET ' + esc(S.nome) : ''}</div><button class="btn small" data-close>Chiudi ✕</button></div>
  <div class="studio">
    <div class="studio-sim"><div class="sim-barra"><div class="seg" role="group" aria-label="Schermo"><button class="${S.modo === 'tel' ? 'on' : ''}" data-stmodo="tel">📱 Telefono</button><button class="${S.modo === 'pc' ? 'on' : ''}" data-stmodo="pc">🖥 PC</button></div><button class="btn small" data-stplay>▶ Rivedi</button></div>
      <div class="simbox" id="simbox" aria-label="Anteprima della Home">${simHtml(true)}</div></div>
    <div class="studio-ctrl">
      <h2>Disegno</h2>
      <div class="st-dis"><span class="st-th">${miniLook({ ...lookStudio(), fondale: 'nessuno' })}</span><span class="st-dn"><input class="inl" value="${esc(g.nome)}" maxlength="40" data-stnome aria-label="Nome del disegno"><small>${esc(r.modello)} · ${esc(r.serie)}</small></span><button class="btn small" data-stcambia aria-expanded="${S.scelta}">${S.scelta ? 'Chiudi' : 'Cambia'}</button></div>
      ${S.scelta ? `<div class="st-scelta">${chipsGal(H.galleria)}${filtriGalHtml(H.galleria)}<div class="gal">${H.galleria.map(x => `<div class="galit ${x.id === S.disegno ? 'on' : ''}" data-gid="${esc(x.id)}" ${visibileGal(x) ? '' : 'hidden'}><button class="galsel" data-stdis="${esc(x.id)}"><span class="dis-pv">${x.svg ? MECHA_SVG : `<img src="${esc(x.url)}" alt="" loading="lazy">`}</span><b>${esc(x.nome)}</b></button></div>`).join('')}</div></div>` : ''}
      <h2>Sfondo</h2>
      ${sOpz('fondale', S.fondale, FONDALI, (id, f) => `<span class="fd-pv">${id === 'nessuno' ? '' : `<span class="fondale fd-${id}"></span>`}</span><b>${f.nome}</b>`)}
      ${sSl('intensita', 'Intensità', .1, 1, .05, S.intensita, 'pct')}
      <h3>Colore del disegno e dello sfondo</h3><p class="muted small">Vale per i disegni a un colore e per lo sfondo. I disegni "a colori" tengono i loro colori.</p>
      <div class="row colrow"><button class="chip ${S.colore ? '' : 'on'}" data-shcol=""><span class="acc-sw" style="--a:${coloreAccento()}"></span> Come il colore principale</button>
        ${COLORI_DIS.map(c => `<button class="colsw ${S.colore === c ? 'on' : ''}" style="--c:${c}" data-shcol="${c}" aria-label="Colore ${c}"></button>`).join('')}
        <label class="colpick">Altro <input type="color" value="${S.colore || coloreAccento()}" data-sc="colore" aria-label="Colore del disegno"></label></div>
      <h2>Stile delle linee</h2>${g.colori ? '<p class="muted small">Questo disegno è a colori: lo stile vale per i disegni a un colore.</p>' : ''}
      ${sOpz('stile', S.stile, STILI, (id, st) => `<span class="sti-pv st-${id}" style="--hero:url('${esc(g.url)}')"><i></i></span><b>${st.nome}</b>`)}
      <h2>Animazione</h2><h3>Entrata</h3>${sOpz('dis.entrata', S.dis.entrata, ENTRATE)}<h3>Effetto continuo</h3>${sOpz('dis.effetto', S.dis.effetto, EFFETTI)}
      <h2>Aureola</h2>
      <div class="swis">${sSw('dis.aureola.on', a.on, 'Mostra l\'aureola', 'Dietro al disegno')}${sSw('dis.aureola.gira', a.gira, 'Gira', 'Spento = ferma')}${sSw('dis.aureola.fuoco', a.fuoco, 'Colori del fuoco', 'Giallo, arancio e rosso')}${sSw('dis.aureola.arcobaleno', a.arcobaleno, 'Tutti i colori', 'Arcobaleno')}</div>
      <h3>Forma</h3>${sOpz('dis.aureola.forma', a.forma, FORME_AUREOLA)}
      <div class="row colrow"><label class="colpick">Colore <input type="color" value="${a.colore}" data-sc="dis.aureola.colore"></label>${['#e6dc2a', '#ff6464', '#7aa7ff', '#5fd6a0', '#ff9d52', '#b99dff', '#f4f4f2'].map(c => `<button class="colsw" style="--c:${c}" data-sacol="${c}" aria-label="Colore ${c}"></button>`).join('')}</div>
      ${sSl('dis.aureola.dim', 'Grandezza', 40, 180, 5, a.dim, 'perc')}${sSl('dis.aureola.y', 'Altezza', 0, 120, 1, a.y, 'perc')}${sSl('dis.aureola.x', 'Sinistra / destra', 10, 90, 1, a.x, 'perc')}${sSl('dis.aureola.raggi', 'Raggi', 6, 32, 1, a.raggi, 'n')}
      <h2>Posizione e luce</h2>
      ${sSl('dis.scala', 'Grandezza', .4, 1.6, .05, S.dis.scala, 'pct')}${sSl('dis.y', 'Su / giù', -40, 40, 1, S.dis.y, 'perc')}${sSl('dis.luce', 'Luminosità', .1, 1, .05, S.dis.luce, 'pct')}
      <div class="swis">${sSw('dis.specchia', S.dis.specchia, 'Specchia', 'Guarda dall\'altra parte')}</div>
      <h2>${S.presetId ? 'Preset' : 'Salva come preset'}</h2>
      <p class="muted small">${S.presetId ? 'Stai modificando un preset salvato: "Aggiorna" lo sovrascrive, "Salva come nuovo" ne crea un altro.' : 'Il preset ricorda tutto quello che vedi nella Home simulata. Puoi metterne fino a 10 in rotazione.'}</p>
      <label class="st-pnome"><span>Nome</span><input id="stpnome" value="${esc(S.nome)}" placeholder="${esc(nomeSugg)}" maxlength="30"></label>
      ${S.presetId ? '<div class="row" style="margin-top:10px"><button class="btn" data-stnuovo>Salva come nuovo preset</button><button class="btn small danger" data-stpdel>Elimina il preset</button></div>' : ''}
      ${g.base ? '' : `<div class="row" style="margin-top:18px"><button class="btn small danger" data-galdel="${esc(g.id)}">Elimina il disegno dalla galleria</button></div>`}
    </div>
    <div class="st-piede"><button class="btn pri" data-stapplica>Applica alla Home</button><button class="btn" data-stsalva>${S.presetId ? 'Aggiorna il preset' : '★ Salva preset'}</button></div>
  </div>`;
}
function disegnaStudio(apri = false) {
  const sh = $('.sheet'), y = sh?.scrollTop || 0;
  if (apri || !sh || $('#drawer').hidden) { openDrawer(studioHtml()); $('.sheet').classList.add('sheet-studio'); $('#drawer').classList.add('d-studio'); }
  else { const c = $('.studio-ctrl'), yc = c?.scrollTop || 0; sh.innerHTML = studioHtml(); sh.scrollTop = y; const c2 = $('.studio-ctrl'); if (c2) c2.scrollTop = yc; }
  adattaSim(); requestAnimationFrame(adattaSim); suoniHero($('#simbox'));
}
const prendi = (o, path) => path.split('.').reduce((x, k) => x?.[k], o);
const metti = (o, path, v) => { const k = path.split('.'), u = k.pop(); k.reduce((x, j) => x[j], o)[u] = v; };
function studioClick(t) {
  const S = STUDIO; if (!S || !t.closest('.studio')) return false;
  if (t.dataset.so) {
    metti(S, t.dataset.so, t.dataset.v); if (t.dataset.so === 'dis.aureola.forma') S.dis.aureola.on = true;
    $$(`[data-so="${t.dataset.so}"]`).forEach(b => b.classList.toggle('on', b === t)); suona('tap');
    if (t.dataset.so === 'dis.aureola.forma') syncSw();
    aggiornaSim(t.dataset.so === 'dis.entrata'); return true;
  }
  if (t.dataset.ssw) {
    const v = !prendi(S, t.dataset.ssw); metti(S, t.dataset.ssw, v);
    if (v && t.dataset.ssw === 'dis.aureola.fuoco') { S.dis.aureola.arcobaleno = false; S.dis.aureola.on = true; }
    if (v && t.dataset.ssw === 'dis.aureola.arcobaleno') { S.dis.aureola.fuoco = false; S.dis.aureola.on = true; }
    syncSw(); suona(v ? 'conferma' : 'annulla'); aggiornaSim(false); return true;
  }
  if ('shcol' in t.dataset) { S.colore = t.dataset.shcol; $$('[data-shcol]').forEach(b => b.classList.toggle('on', b === t)); const c = $('[data-sc="colore"]'); if (c && S.colore) c.value = S.colore; aggiornaSim(); return true; }
  if (t.dataset.sacol) { Object.assign(S.dis.aureola, { colore: t.dataset.sacol, on: true, fuoco: false, arcobaleno: false }); const c = $('[data-sc="dis.aureola.colore"]'); if (c) c.value = t.dataset.sacol; syncSw(); aggiornaSim(); return true; }
  if (t.dataset.stmodo) { S.modo = t.dataset.stmodo; $$('[data-stmodo]').forEach(b => b.classList.toggle('on', b === t)); aggiornaSim(true); return true; }
  if ('stplay' in t.dataset) { aggiornaSim(true); return true; }
  if ('stcambia' in t.dataset) { S.scelta = !S.scelta; disegnaStudio(); return true; }
  if (t.dataset.stdis) { const g = imp().home.galleria.find(x => x.id === t.dataset.stdis); if (!g) return true; S.disegno = g.id; S.dis = disDi(g); S.scelta = false; suona('conferma'); disegnaStudio(); $('.sheet').scrollTop = 0; const c = $('.studio-ctrl'); if (c) c.scrollTop = 0; return true; }
  if ('stapplica' in t.dataset) {
    const H = imp().home, cambia = H.rotazione !== 'fisso';
    salvaImp({ home: { disegno: S.disegno, stile: S.stile, colore: S.colore, fondale: S.fondale, intensita: S.intensita, ...(cambia ? { rotazione: 'fisso' } : {}), galleria: H.galleria.map(g => g.id === S.disegno ? { ...g, ...JSON.parse(JSON.stringify(S.dis)) } : g) } });
    try { sessionStorage.removeItem('hero-apertura'); sessionStorage.removeItem('preset-apertura'); } catch {}
    suona('conferma'); STUDIO = null; vai('#/home');
    toast(cambia ? 'Applicato alla Home · la rotazione è in pausa (la riaccendi in Impostazioni › Home e sfondo)' : 'Applicato alla Home', cambia); return true;
  }
  if ('stsalva' in t.dataset || 'stnuovo' in t.dataset) {
    const H = imp().home, nome = ($('#stpnome')?.value || '').trim() || $('#stpnome')?.placeholder || 'Preset';
    const nuovo = 'stnuovo' in t.dataset || !S.presetId;
    if (nuovo && H.preset.length >= 40) { suona('errore'); toast('Hai già 40 preset: eliminane uno'); return true; }
    const id = nuovo ? 'p' + Date.now().toString(36) : S.presetId;
    const p = { id, nome, disegno: S.disegno, dis: JSON.parse(JSON.stringify(S.dis)), stile: S.stile, colore: S.colore, fondale: S.fondale, intensita: S.intensita };
    const preset = nuovo ? [...H.preset, p] : H.preset.map(x => x.id === id ? p : x);
    const giro = nuovo && H.presetGiro.length < 10 ? [...H.presetGiro, id] : H.presetGiro;
    salvaImp({ home: { preset, presetGiro: giro } }); S.presetId = id; S.nome = nome;
    suona('conferma'); toast(nuovo ? `Preset "${nome}" salvato${giro.includes(id) ? ' e messo in rotazione' : ''}` : `Preset "${nome}" aggiornato`, true);
    disegnaStudio(); rinfrescaSotto(); return true;
  }
  if ('stpdel' in t.dataset) {
    const H = imp().home, p = H.preset.find(x => x.id === S.presetId); if (!p) return true;
    if (!confirm(`Eliminare il preset "${p.nome}"? Il disegno resta nella galleria.`)) return true;
    salvaImp({ home: { preset: H.preset.filter(x => x.id !== p.id), presetGiro: H.presetGiro.filter(x => x !== p.id) } });
    S.presetId = null; S.nome = ''; toast('Preset eliminato'); disegnaStudio(); rinfrescaSotto(); return true;
  }
  return false;
}
function syncSw() { $$('[data-ssw]').forEach(b => { const v = !!prendi(STUDIO, b.dataset.ssw); b.classList.toggle('on', v); b.setAttribute('aria-checked', v); }); }
function studioInput(el, fine) {
  if (!STUDIO || !el.closest('.studio')) return false;
  if (el.dataset.sr) { const v = +el.value; metti(STUDIO, el.dataset.sr, v); const sp = el.nextElementSibling; if (sp) sp.textContent = FMT_S[el.dataset.fmt](v); aggiornaSim(); return true; }
  if (el.dataset.sc) {
    metti(STUDIO, el.dataset.sc, el.value);
    if (el.dataset.sc === 'dis.aureola.colore') { Object.assign(STUDIO.dis.aureola, { on: true, fuoco: false, arcobaleno: false }); syncSw(); }
    if (el.dataset.sc === 'colore') $$('[data-shcol]').forEach(b => b.classList.toggle('on', b.dataset.shcol === el.value));
    aggiornaSim(); return true;
  }
  if ('stnome' in el.dataset && fine) { const n = el.value.trim().slice(0, 40); if (n) { salvaDisegno(STUDIO.disegno, { nome: n }); rinfrescaSotto(); } return true; }
  return 'stnome' in el.dataset;
}
// Carica un disegno (Blob/File) nello spazio online e restituisce l'indirizzo
const comeDataUrl = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
async function caricaDisegno(blob) { const { url } = await api('impostazioni/immagine', { method: 'POST', body: { dataUrl: await comeDataUrl(blob), tipo: 'home' } }); return url; }
// Un'immagine con lo sfondo trasparente è già un disegno (ad esempio dai pacchetti): la aggiungo così com'è, senza ritrasformarla
async function giaDisegno(f) {
  try {
    const bm = await createImageBitmap(f), s = Math.min(1, 160 / Math.max(bm.width, bm.height));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bm.width * s)); c.height = Math.max(1, Math.round(bm.height * s));
    const x = c.getContext('2d'); x.drawImage(bm, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data;
    let tr = 0, op = 0, col = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 16) { tr++; continue; } op++; if (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 60) col++; }
    return tr / (d.length / 4) < .3 ? null : { colori: col / Math.max(1, op) > .08 };
  } catch { return null; }
}
async function comeWebp(f) {
  if (f.type === 'image/webp') return f;
  const bm = await createImageBitmap(f), c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; c.getContext('2d').drawImage(bm, 0, 0);
  return new Promise(ok => c.toBlob(ok, 'image/webp', .92));
}
const nomeDaFile = f => { const n = String(f.name || '').replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').replace(/#/g, '').trim();
  return !n || /^(img|image|immagine|screenshot|pxl|dsc|photo|foto|whatsapp|download|\d)|^[0-9a-f]{8}\b/i.test(n) ? 'Disegno ' + (imp().home.galleria.length - 1) : n.slice(0, 40); };
const conSuffisso = (nome, suff) => suff ? nome.slice(0, 40 - suff.length) + suff : nome;
// Le versioni che il convertitore sa fare da una foto
const VERSIONI = {
  linee: { nome: 'Un colore', desc: 'Prende il colore che scegli tu', suff: '' },
  colori: { nome: 'Colori originali', desc: 'Con i colori iconici della foto', suff: ' (colori)' },
  scribble: { nome: 'Scribble', desc: 'Schizzo a tratti liberi', suff: ' (scribble)' },
};
// Legge un file .zip (senza librerie): restituisce i file contenuti
async function apriZip(zip) {
  const buf = new Uint8Array(await zip.arrayBuffer()), dv = new DataView(buf.buffer), out = [];
  for (let i = 0; i + 30 < buf.length && dv.getUint32(i, true) === 0x04034b50;) {
    const metodo = dv.getUint16(i + 8, true), dim = dv.getUint32(i + 18, true), nl = dv.getUint16(i + 26, true), xl = dv.getUint16(i + 28, true);
    const nome = new TextDecoder().decode(buf.subarray(i + 30, i + 30 + nl)).split('/').pop(), ini = i + 30 + nl + xl;
    let dati = buf.subarray(ini, ini + dim);
    if (metodo === 8) dati = new Uint8Array(await new Response(new Blob([dati]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    const tipo = /\.webp$/i.test(nome) ? 'image/webp' : /\.png$/i.test(nome) ? 'image/png' : /\.jpe?g$/i.test(nome) ? 'image/jpeg' : /\.json$/i.test(nome) ? 'application/json' : '';
    if (nome && tipo) out.push(new File([dati], nome, { type: tipo }));
    i = ini + dim;
  }
  return out;
}
// Una o più immagini: le trasformo in disegno (a un colore, a colori, scribble), scegli cosa tenere e finiscono nella galleria
async function openHeroImg(files) {
  files = [...files];
  if (files.some(f => /\.zip$/i.test(f.name))) { try { files = (await Promise.all(files.map(f => /\.zip$/i.test(f.name) ? apriZip(f) : [f]))).flat(); } catch { return toast('Non riesco ad aprire lo zip'); } }
  if (files.some(f => /\.json$/i.test(f.name))) return importaPacchetto(files);
  let coda = files.filter(f => f && /^image\//.test(f.type || 'image/')); if (!coda.length) return;
  const pronti = [];
  for (const f of coda) { const g = await giaDisegno(f); if (g) pronti.push([f, g]); }
  if (pronti.length) {
    toast(`Aggiungo ${pronti.length} disegni già pronti…`);
    const nuovi = [];
    for (const [f, g] of pronti) { try { nuovi.push({ id: 'mio' + Date.now().toString(36) + nuovi.length, nome: nomeDaFile(f), url: await caricaDisegno(await comeWebp(f)), entrata: 'nessuna', effetto: 'nessuno', ...(g.colori ? { colori: true } : {}) }); } catch {} }
    if (nuovi.length) { salvaImp({ home: { galleria: [...imp().home.galleria, ...nuovi] } }); suona('conferma'); toast(`${nuovi.length} disegni già pronti aggiunti così come sono`, true); }
    coda = coda.filter(f => !pronti.some(([p]) => p === f));
    if (!coda.length) return render(false);
  }
  const { converti, inWebp } = await import('./convertitore.js');
  const scelte = { linee: true, colori: true, scribble: false };
  let i = 0, aggiunti = 0;
  const prossima = async () => {
    if (i >= coda.length) { closeDrawer(); if (aggiunti) { suona('conferma'); toast(aggiunti > 1 ? `${aggiunti} disegni aggiunti alla galleria` : 'Disegno aggiunto alla galleria'); } render(); return; }
    const file = coda[i]; let dettaglio = .5, spessore = 2, ris = {}, urls = [], giro = 0;
    openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">NUOVO DISEGNO${coda.length > 1 ? ` · ${i + 1}/${coda.length}` : ''}</div><h1><b>Il tuo disegno</b></h1>
      <p class="sub">Trasformo la foto in disegno, già centrato. Scegli quali versioni aggiungere.</p>
      <div class="convpv" id="convpv">${Object.entries(VERSIONI).map(([id, v]) => `<label class="convit"><span class="convimg" data-ver="${id}"><span class="muted small">${scelte[id] ? 'Elaboro…' : 'Spunta per vederlo'}</span></span>
        <span class="convtx"><input type="checkbox" data-conv="${id}" ${scelte[id] ? 'checked' : ''}><b>${v.nome}</b><small>${v.desc}</small></span></label>`).join('')}</div>
      <label class="vol">Dettaglio<input type="range" min="0" max="1" step="0.05" value="${dettaglio}" id="herosoglia"></label>
      <label class="vol">Spessore<input type="range" min="1" max="4" step="1" value="${spessore}" id="herospess"></label>
      <div class="form"><label class="w">Nome<input id="heronome" value="${esc(nomeDaFile(file))}" maxlength="40"></label></div>
      <div class="row"><button class="btn pri" id="herousa" disabled>Aggiungi alla galleria</button>${coda.length > 1 ? '<button class="btn" id="herosalta">Salta questa</button>' : ''}</div>`);
    const disegna = async () => {
      const n = ++giro; $('#herousa') && ($('#herousa').disabled = true);
      try { ris = await converti(file, { dettaglio, spessore, scribble: scelte.scribble }); }
      catch { const pv = $('#convpv'); if (pv) pv.innerHTML = '<span class="muted">Non riesco a leggere questa immagine. Prova con un JPG o PNG.</span>'; return; }
      if (n !== giro || !$('#convpv')) return;
      urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
      for (const id of Object.keys(VERSIONI)) {
        const box = $(`[data-ver="${id}"]`); if (!box) continue;
        if (!ris[id]) { box.innerHTML = '<span class="muted small">Spunta per vederlo</span>'; continue; }
        const u = URL.createObjectURL(await inWebp(ris[id])); urls.push(u); box.innerHTML = `<img src="${u}" alt="">`;
      }
      $('#herousa').disabled = !Object.keys(VERSIONI).some(id => scelte[id] && ris[id]);
    };
    disegna();
    let t; const ridisegna = () => { clearTimeout(t); t = setTimeout(disegna, 150); };
    $('#herosoglia').oninput = e => { dettaglio = +e.target.value; ridisegna(); };
    $('#herospess').oninput = e => { spessore = +e.target.value; ridisegna(); };
    $$('[data-conv]').forEach(c => c.onchange = () => { scelte[c.dataset.conv] = c.checked; if (c.dataset.conv === 'scribble' && c.checked && !ris.scribble) { $('[data-ver="scribble"]').innerHTML = '<span class="muted small">Elaboro…</span>'; ridisegna(); } else $('#herousa').disabled = !Object.keys(VERSIONI).some(id => scelte[id] && ris[id]); });
    if ($('#herosalta')) $('#herosalta').onclick = () => { urls.forEach(u => URL.revokeObjectURL(u)); i++; prossima(); };
    $('#herousa').onclick = async () => {
      const ver = Object.keys(VERSIONI).filter(id => scelte[id] && ris[id]); if (!ver.length) return;
      $('#herousa').disabled = true; toast('Salvo il disegno…');
      try {
        const nome = $('#heronome').value.trim() || nomeDaFile(file), nuovi = [];
        for (const [j, id] of ver.entries()) nuovi.push({ id: 'mio' + Date.now().toString(36) + j, nome: conSuffisso(nome, VERSIONI[id].suff), url: await caricaDisegno(await inWebp(ris[id])), colori: id === 'colori', entrata: 'nessuna', effetto: 'nessuno' });
        salvaImp({ home: { galleria: [...imp().home.galleria, ...nuovi], disegno: nuovi[0].id } });
        urls.forEach(u => URL.revokeObjectURL(u));
        aggiunti += nuovi.length; i++; prossima();
      } catch (e) { suona('errore'); toast(e.message); $('#herousa').disabled = false; }
    };
  };
  prossima();
}
// Pacchetto di disegni già pronti: galleria.json + immagini + eventuale immagine Account.
// Dalla versione 2 il pacchetto sostituisce da solo i disegni vecchi (stessa "chiave" o nome nella lista "rimuovi").
async function importaPacchetto(files, { chiave = '' } = {}) {
  let P; try { P = JSON.parse(await files.find(f => /\.json$/i.test(f.name)).text()); } catch { return toast('Il file galleria.json non si legge'); }
  const perNome = n => files.find(f => f.name.normalize() === String(n).normalize());
  const voci = (P.disegni || []).filter(d => perNome(d.file)), H = imp().home;
  const chiavi = new Set(voci.map(d => d.chiave).filter(Boolean)), vecchiNomi = new Set((P.rimuovi || []).map(String)), viaChiavi = new Set((P.via_chiavi || []).map(String));
  const daTogliere = (g, caricate) => !g.base && ((g.chiave && caricate.has(g.chiave)) || (g.chiave && viaChiavi.has(g.chiave)) || (!g.chiave && vecchiNomi.has(g.nome)) || (P.sostituisci && (g.chiave || '').startsWith('pk-') && !chiavi.has(g.chiave)));
  const stimaTolti = H.galleria.filter(g => daTogliere(g, chiavi)).length;
  const restano = new Set(H.galleria.filter(g => !daTogliere(g, chiavi)).map(g => g.nome));
  const nuove = voci.filter(d => d.chiave || !restano.has(d.nome));
  const conAccount = P.account && perNome(P.account) && !imp().account;
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">GALLERIA · IMPORTAZIONE</div><h1><b>Disegni pronti</b></h1>
    <p class="sub">${nuove.length} disegni da caricare${stimaTolti ? `, ${stimaTolti} vecchi vengono sostituiti da soli` : ''}${voci.length > nuove.length ? ` (${voci.length - nuove.length} già presenti)` : ''}${conAccount ? ' + immagine del pulsante Account' : ''}.</p>
    <div class="pkbar"><i id="pkbar"></i></div><p class="muted small" id="pktxt">Preparo…</p>`);
  const aggiunte = new Array(nuove.length), errori = []; let prossimo = 0, fatti = 0;
  const lavora = async () => {
    while (prossimo < nuove.length) {
      const k = prossimo++, d = nuove[k];
      try { aggiunte[k] = { ...d, id: 'mio' + Date.now().toString(36) + k, url: await caricaDisegno(perNome(d.file)), file: undefined }; }
      catch (e) { errori.push(d.nome); }
      fatti++;
      $('#pktxt') && ($('#pktxt').textContent = `Caricati ${fatti} di ${nuove.length}`);
      $('#pkbar') && ($('#pkbar').style.width = Math.round(fatti / Math.max(1, nuove.length) * 100) + '%');
    }
  };
  await Promise.all([lavora(), lavora(), lavora()]);
  const ok = aggiunte.filter(Boolean), caricate = new Set(ok.map(a => a.chiave).filter(Boolean));
  const att = imp().home, tolti = att.galleria.filter(g => daTogliere(g, caricate));
  const galleria = [...att.galleria.filter(g => !tolti.includes(g)), ...ok];
  // se il disegno nella Home viene sostituito, metto la sua versione nuova (o quella consigliata dal pacchetto)
  let disegno = att.disegno; const via = tolti.find(g => g.id === disegno);
  if (via) { const k = via.chiave || (P.sostituti || {})[via.nome]; disegno = ok.find(a => k && a.chiave === k)?.id || ok.find(a => a.nome === P.disegno)?.id || ok[0]?.id || 'rx78'; }
  const pacchetti = { ...(chiave && !errori.length ? { pacchetti: [...imp().home.pacchetti, chiave] } : {}), ...(P.sostituisci && +P.versione > imp().home.pacchettoV && ok.length ? { pacchettoV: +P.versione } : {}) };
  if (ok.length || tolti.length || Object.keys(pacchetti).length) salvaImp({ home: { galleria, disegno, ...pacchetti, ...(P.rotazione ? { rotazione: P.rotazione } : {}) } });
  if (conAccount) { try { await caricaAccount(perNome(P.account), true); } catch {} }
  closeDrawer(); suona(errori.length ? 'errore' : 'conferma');
  toast(`${ok.length} disegni aggiunti${tolti.length ? `, ${tolti.length} vecchi sostituiti` : ''}${errori.length ? ` · ${errori.length} non caricati, riprova` : ''}`, true);
  render(false);
}

// ---------- CARTELLA COLLEGATA (PC con Chrome o Edge) ----------
// Ogni immagine nuova nella cartella diventa da sola un disegno (a un colore + a colori), quando apri l'app o premi "Controlla ora".
const CARTELLA = { handle: null, lavoro: false, ultima: 0, stato: '' };
const PUO_CARTELLA = typeof window.showDirectoryPicker === 'function';
function idbCartella(op, v) {
  return new Promise((ok, no) => {
    const r = indexedDB.open('atelier', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onerror = () => no(r.error);
    r.onsuccess = () => { try { const st = r.result.transaction('k', op === 'get' ? 'readonly' : 'readwrite').objectStore('k');
      const q = op === 'get' ? st.get('cartella') : op === 'del' ? st.delete('cartella') : st.put(v, 'cartella'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); } catch (e) { no(e); } };
  });
}
const VISTE = 'atelier-cartella-viste';
const visteCartella = () => { try { return new Set(JSON.parse(localStorage.getItem(VISTE) || '[]')); } catch { return new Set(); } };
const segnaViste = s => { try { localStorage.setItem(VISTE, JSON.stringify([...s].slice(-3000))); } catch {} };
const chiaveFile = f => { let h = 2166136261; for (const ch of `${f.name}|${f.size}|${f.lastModified}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return 'cart-' + (h >>> 0).toString(36); };
const chiaviGalleria = () => new Set(imp().home.galleria.map(g => (g.chiave || '').replace(/-colori$/, '')).filter(Boolean));
// Pacchetti .zip nella cartella (o in una sua sottocartella, es. PACCHETTI): li importo da soli, una volta sola (anche se cambi PC)
const chiaveZip = f => { let h = 2166136261; for (const ch of `${f.name}|${f.size}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return 'zip-' + (h >>> 0).toString(36); };
async function zipCartella(h) {
  const out = [];
  for await (const [n, e] of h.entries()) {
    if (e.kind === 'file' && /\.zip$/i.test(n)) out.push(await e.getFile());
    else if (e.kind === 'directory') { try { for await (const [n2, e2] of e.entries()) if (e2.kind === 'file' && /\.zip$/i.test(n2)) out.push(await e2.getFile()); } catch {} }
  }
  return out.sort((a, b) => a.lastModified - b.lastModified);
}
// Dei pacchetti "completi" (che sostituiscono tutti i disegni) importo solo il più nuovo, e mai uno più vecchio di quello già importato
async function pacchettiCartella(h) {
  let zips = []; try { zips = await zipCartella(h); } catch { return 0; }
  const nuovi = [], scarta = [];
  for (const z of zips) {
    const k = chiaveZip(z); if (imp().home.pacchetti.includes(k)) continue;
    let files, P = null; try { files = await apriZip(z); P = JSON.parse(await files.find(f => /\.json$/i.test(f.name)).text()); } catch {}
    if (!P) { scarta.push(k); continue; }   // zip senza galleria.json: non è un pacchetto
    nuovi.push({ z, k, files, P, v: +P.versione || 0 });
  }
  const completi = nuovi.filter(x => x.P.sostituisci), top = Math.max(imp().home.pacchettoV, ...completi.map(x => x.v));
  const daFare = nuovi.filter(x => x.P.sostituisci ? x.v === top && x.v > imp().home.pacchettoV : x.v >= top);   // un pacchetto di aggiunte più vecchio dell'ultimo completo è già dentro
  nuovi.filter(x => !daFare.includes(x)).forEach(x => scarta.push(x.k));
  if (scarta.length) salvaImp({ home: { pacchetti: [...imp().home.pacchetti, ...scarta] } });
  let n = 0;
  for (const x of daFare.sort((a, b) => a.v - b.v)) {
    toast(`📦 Pacchetto nuovo nella cartella: ${x.z.name}`, true);
    await importaPacchetto(x.files, { chiave: x.k }); n++;
  }
  return n;
}
const ePacchetto = async h => { try { await h.getFileHandle('galleria.json'); return true; } catch { return false; } };
async function immaginiCartella(h) {
  const out = [];
  for await (const [nome, e] of h.entries()) if (e.kind === 'file' && /\.(jpe?g|png|webp|avif|bmp|gif)$/i.test(nome)) out.push(await e.getFile());
  return out;
}
function cartellaHtml() {
  const testo = 'le immagini nuove diventano disegni da sole, i pacchetti .zip vengono importati.';
  if (!PUO_CARTELLA) return `<div class="cartella"><b>📁 Cartella collegata</b><p class="muted small">Dall'app sul PC (con Chrome o Edge) puoi collegare una cartella: ${testo}</p></div>`;
  const h = CARTELLA.handle;
  return `<div class="cartella" id="cartella"><b>📁 Cartella collegata</b>${h ? `<p class="small">Collegata a <b>${esc(h.name)}</b>: ${testo} Controllo quando apri l'app, oppure premi "Controlla ora".${CARTELLA.stato ? `<br><span class="muted">${esc(CARTELLA.stato)}</span>` : ''}</p>
    <div class="row"><button class="btn small pri" data-cartcontrolla>Controlla ora</button>${imp().home.galleria.some(g => /^cart-.*-colori$/.test(g.chiave || '')) ? '<button class="btn small" data-cartrifai>Rifai con le linee nuove</button>' : ''}<button class="btn small" data-cartcollega>Cambia cartella</button><button class="btn small" data-cartvia>Scollega</button></div>`
    : `<p class="muted small">Consigliata: Desktop › GUNPLA › DISEGNI HOME. ${testo[0].toUpperCase() + testo.slice(1)}</p><div class="row"><button class="btn small pri" data-cartcollega>Collega una cartella</button></div>`}</div>`;
}
const aggiornaCartellaUI = () => { const c = $('#cartella'); if (c) c.outerHTML = cartellaHtml(); };
async function cartellaAvvio() {
  if (!PUO_CARTELLA) return;
  try { CARTELLA.handle = (await idbCartella('get')) || null; } catch {}
  if (!CARTELLA.handle) return;
  aggiornaCartellaUI(); cartellaControlla({ zitto: true });
}
async function cartellaCollega() {
  let h; try { h = await window.showDirectoryPicker({ id: 'atelier-disegni', mode: 'read' }); } catch { return; }
  CARTELLA.handle = h; CARTELLA.stato = ''; try { await idbCartella('put', h); } catch {}
  aggiornaCartellaUI();
  await pacchettiCartella(h);
  let files = []; try { files = await immaginiCartella(h); } catch {}
  if (await ePacchetto(h)) { const v = visteCartella(); files.forEach(f => v.add(chiaveFile(f))); segnaViste(v); CARTELLA.stato = 'Questa cartella è un pacchetto di disegni pronti: lo importi da "Aggiungi immagini" scegliendo il suo .zip o il galleria.json.'; aggiornaCartellaUI(); return toast('Questa è la cartella di un pacchetto: i suoi disegni non li ritrasformo', true); }
  const viste = visteCartella(), fatte = chiaviGalleria(), nuove = files.filter(f => !viste.has(chiaveFile(f)) && !fatte.has(chiaveFile(f)));
  if (!nuove.length) return toast(`Cartella "${h.name}" collegata`);
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">GALLERIA · CARTELLA</div><h1><b>Cartella collegata</b></h1>
    <p class="sub">In "${esc(h.name)}" ci sono già ${nuove.length} immagini. Le trasformo anche loro, o solo quelle che aggiungerai da adesso?</p>
    <p class="muted small">Se hai già importato il pacchetto di disegni pronti, quelle immagini sono già nella galleria: scegli "Solo le nuove".</p>
    <div class="row"><button class="btn pri" id="cartsolo">Solo le nuove da adesso</button><button class="btn" id="carttutte">Trasforma anche queste ${nuove.length}</button></div>`);
  $('#cartsolo').onclick = () => { nuove.forEach(f => viste.add(chiaveFile(f))); segnaViste(viste); closeDrawer(); suona('conferma'); toast('Fatto: da adesso ogni immagine nuova diventa un disegno'); };
  $('#carttutte').onclick = () => { closeDrawer(); cartellaControlla({ chiedi: true }); };
}
async function cartellaScollega() { CARTELLA.handle = null; CARTELLA.stato = ''; try { await idbCartella('del'); } catch {} }
// Il browser a volte chiede di nuovo il permesso di leggere la cartella: serve un tocco
function bannerCartella() {
  if ($('.cart-banner')) return;
  const b = document.createElement('button'); b.className = 'cart-banner'; b.dataset.cartcontrolla = '';
  b.innerHTML = '📁 <b>Cartella dei disegni</b> · tocca per controllare se ci sono immagini nuove';
  document.body.append(b); setTimeout(() => b.remove(), 20000);
}
async function cartellaControlla({ chiedi = false, zitto = false, rifai = false } = {}) {
  const h = CARTELLA.handle; if (!h || CARTELLA.lavoro) return;
  if (zitto && Date.now() - CARTELLA.ultima < 30e3) return;
  CARTELLA.ultima = Date.now();
  let perm = 'denied';
  try { perm = await h.queryPermission({ mode: 'read' }); if (perm !== 'granted' && chiedi) perm = await h.requestPermission({ mode: 'read' }); } catch {}
  if (perm !== 'granted') { if (zitto) bannerCartella(); else toast('Serve il permesso per leggere la cartella'); return; }
  $('.cart-banner')?.remove();
  CARTELLA.lavoro = true; const nPacchetti = await pacchettiCartella(h).catch(() => 0); CARTELLA.lavoro = false;
  let files; try { files = await immaginiCartella(h); } catch { if (!zitto) toast('Non riesco a leggere la cartella: prova a ricollegarla'); return; }
  if (await ePacchetto(h)) { CARTELLA.stato = 'Questa cartella è un pacchetto di disegni pronti: non la ritrasformo. Importalo da "Aggiungi immagini".'; aggiornaCartellaUI(); if (!zitto) toast(CARTELLA.stato); return; }
  const viste = visteCartella(), fatte = chiaviGalleria(), ora = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  const nuove = rifai ? files.filter(f => fatte.has(chiaveFile(f) + '-colori')) : files.filter(f => { const k = chiaveFile(f); return !viste.has(k) && !fatte.has(k); });
  if (rifai) return rifaiCartella(nuove);
  if (!nuove.length) { CARTELLA.stato = `Ultimo controllo alle ${ora}: ${nPacchetti ? `${nPacchetti} pacchetti importati, ` : ''}nessuna immagine nuova.`; aggiornaCartellaUI(); if (!zitto && !nPacchetti) toast('Nessuna immagine nuova nella cartella'); return; }
  CARTELLA.lavoro = true;
  const { converti, inWebp } = await import('./convertitore.js');
  const aggiunte = []; let errore = null;
  for (const [i, f] of nuove.entries()) {
    const k = chiaveFile(f), id = 'mio' + Date.now().toString(36) + i, nome = nomeDaFile(f), base = { entrata: 'nessuna', effetto: 'nessuno' };
    toast(`📁 Cartella: trasformo ${i + 1} di ${nuove.length} · ${nome}`);
    const pronto = await giaDisegno(f);
    if (pronto) {   // è già un disegno: lo aggiungo così com'è (una sola versione)
      try { aggiunte.push({ ...base, id, nome, url: await caricaDisegno(await comeWebp(f)), chiave: k, ...(pronto.colori ? { colori: true } : {}) }); viste.add(k); segnaViste(viste); } catch (e) { errore = e; break; }
      continue;
    }
    let r; try { r = await converti(f, { dettaglio: .5, spessore: 2 }); } catch { viste.add(k); segnaViste(viste); continue; }   // immagine che non si legge: non la riprovo
    try {
      const u1 = await caricaDisegno(await inWebp(r.linee)), u2 = await caricaDisegno(await inWebp(r.colori));
      aggiunte.push({ ...base, id, nome, url: u1, chiave: k }, { ...base, id: id + 'c', nome: conSuffisso(nome, ' (colori)'), url: u2, colori: true, chiave: k + '-colori' });
      viste.add(k); segnaViste(viste);
    } catch (e) { errore = e; break; }
  }
  if (aggiunte.length) salvaImp({ home: { galleria: [...imp().home.galleria, ...aggiunte] } });
  CARTELLA.lavoro = false;
  const nImm = new Set(aggiunte.map(a => a.chiave.replace(/-colori$/, ''))).size;
  CARTELLA.stato = `Ultimo controllo alle ${ora}: ${nImm} immagini nuove trasformate.`;
  if (errore) { suona('errore'); toast(`Cartella: mi sono fermato (${errore.message}). Riprovo alla prossima apertura.`, true); }
  else if (aggiunte.length) { suona('conferma'); toast(`📁 ${nImm} immagini nuove dalla cartella sono ora disegni nella galleria`, true); }
  if (/^#\/impostazioni/.test(location.hash)) rinfrescaSotto(); else aggiornaCartellaUI();
}
// Rifà con il convertitore di adesso i disegni nati dalle immagini della cartella: stessi nomi, preset e impostazioni
async function rifaiCartella(files) {
  if (!files.length) return toast('Nessun disegno della cartella da rifare (servono le immagini originali nella cartella)');
  CARTELLA.lavoro = true; const per = {}; let errore = null;
  try {
    const { converti, inWebp } = await import('./convertitore.js');
    for (const [i, f] of files.entries()) {
      const k = chiaveFile(f); toast(`📁 Rifaccio ${i + 1} di ${files.length} · ${nomeDaFile(f)}`);
      let r; try { r = await converti(f, { dettaglio: .5, spessore: 2 }); } catch { continue; }
      try { per[k] = await caricaDisegno(await inWebp(r.linee)); per[k + '-colori'] = await caricaDisegno(await inWebp(r.colori)); } catch (e) { errore = e; break; }
    }
  } finally { CARTELLA.lavoro = false; }
  const n = Object.keys(per).length / 2 | 0;
  if (n) salvaImp({ home: { galleria: imp().home.galleria.map(g => per[g.chiave] ? { ...g, url: per[g.chiave] } : g) } });
  CARTELLA.stato = `Rifatti ${n} disegni della cartella con le linee nuove.`;
  if (errore) { suona('errore'); toast(`Mi sono fermato (${errore.message}): riprova tra poco`, true); } else { suona('conferma'); toast(`📁 ${n} disegni della cartella rifatti con le linee nuove`, true); }
  if (/^#\/impostazioni/.test(location.hash)) rinfrescaSotto(); else aggiornaCartellaUI();
}
// ---------- BACHECA PINTEREST ----------
// I pin che Diego salva sulla sua bacheca pubblica diventano da soli disegni (a un colore + a colori), sul telefono o sul PC
const PIN = { lavoro: false, stato: '' }, PIN_ORA = 'atelier-pin-ultimo';
function pinterestHtml() {
  const u = imp().home.pinterest;
  return `<div class="cartella" id="pinbox"><b>📌 Bacheca Pinterest</b><p class="small ${u ? '' : 'muted'}">I pin che salvi sulla tua bacheca pubblica diventano disegni da soli.${PIN.stato ? `<br><span class="muted">${esc(PIN.stato)}</span>` : ''}</p>
    <div class="row pinrow"><input id="pinurl" value="${esc(u)}" placeholder="Link della bacheca, es. https://pin.it/…" inputmode="url" autocomplete="off" aria-label="Link della bacheca Pinterest"><button class="btn small pri" data-pinsalva>${u ? 'Aggiorna' : 'Collega'}</button>${u ? `<button class="btn small" data-pinora>Controlla ora</button>${imp().home.galleria.some(g => g.fonte === 'pinterest') ? '<button class="btn small" data-pinrifai>Rifai con le linee nuove</button>' : ''}<button class="btn small" data-pinvia>Scollega</button>` : ''}</div></div>`;
}
const aggiornaPinUI = () => { const c = $('#pinbox'); if (c) c.outerHTML = pinterestHtml(); };
function nomePin(p, n) {
  const r = riconosciTesto(p.titolo); if (r) return r.modello + ' (Pinterest)';
  const t = String(p.titolo || '').replace(/[^\p{L}\p{N} .,'()[\]-]+/gu, ' ').replace(/\s+/g, ' ').trim();
  return t && t.length <= 30 ? t : 'Da Pinterest ' + n;
}
const conColori = nome => /\)$/.test(nome) ? conSuffisso(nome.slice(0, -1), ' · colori)') : conSuffisso(nome, ' (colori)');
async function pinterestControlla({ forza = false, rifai = false } = {}) {
  const H = imp().home; if (!H.pinterest || PIN.lavoro || !navigator.onLine) return;
  if (!forza && Date.now() - (+localStorage.getItem(PIN_ORA) || 0) < 15 * 60e3) return;
  try { localStorage.setItem(PIN_ORA, String(Date.now())); } catch {}
  PIN.lavoro = true; const ora = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  if (forza) toast('📌 Controllo la bacheca…');
  try {
    let lista; try { lista = await api('pinterest', { method: 'POST', body: { url: H.pinterest } }); } catch (e) { PIN.stato = e.message; if (forza) { suona('errore'); toast(e.message, true); } return; }
    const visti = new Set(imp().home.pinVisti), fatte = new Set(imp().home.galleria.map(g => g.chiave).filter(Boolean));
    const pins = lista.pins || [], nuovi = rifai ? pins.filter(p => fatte.has('pin-' + p.id)).slice(0, 12) : pins.filter(p => !visti.has(p.id) && !fatte.has('pin-' + p.id)).reverse().slice(0, 8);
    if (!nuovi.length && rifai) { if (forza) toast('Nessun disegno della bacheca da rifare'); return; }
    if (!nuovi.length) { PIN.stato = `Ultimo controllo alle ${ora}: nessun pin nuovo (${pins.length} sulla bacheca).`; if (forza) toast('Nessun pin nuovo sulla bacheca'); return; }
    const { converti, inWebp } = await import('./convertitore.js');
    const aggiunte = [], fatti = []; let num = imp().home.galleria.filter(g => g.fonte === 'pinterest' && !g.colori).length;
    for (const [i, p] of nuovi.entries()) {
      toast(`📌 Pinterest: trasformo ${i + 1} di ${nuovi.length}`);
      let blob = null;
      for (const u of [p.img, p.medio]) { try { const r = await fetch('/api/pinterest-immagine', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: u }) }); if (r.ok) { blob = await r.blob(); break; } } catch {} }
      if (!blob) continue;   // non scaricata: riprovo al prossimo controllo
      const f = new File([blob], 'pin.jpg', { type: blob.type || 'image/jpeg' }), nome = nomePin(p, ++num), id = 'pin' + Date.now().toString(36) + i;
      const base = { entrata: 'nessuna', effetto: 'nessuno', fonte: 'pinterest' };
      try {
        const pronto = await giaDisegno(f);
        if (pronto) aggiunte.push({ ...base, id, nome, url: await caricaDisegno(await comeWebp(f)), chiave: 'pin-' + p.id, ...(pronto.colori ? { colori: true } : {}) });
        else {
          let r; try { r = await converti(f, { dettaglio: .5, spessore: 2 }); } catch { fatti.push(p.id); continue; }   // immagine che non si legge: non la riprovo
          aggiunte.push({ ...base, id, nome, url: await caricaDisegno(await inWebp(r.linee)), chiave: 'pin-' + p.id },
            { ...base, id: id + 'c', nome: conColori(nome), url: await caricaDisegno(await inWebp(r.colori)), colori: true, chiave: 'pin-' + p.id + '-colori' });
        }
        fatti.push(p.id);
      } catch { break; }   // salvataggio non riuscito (rete): riprovo dopo
    }
    const att = imp().home, gia = new Set(att.galleria.map(g => g.chiave).filter(Boolean)), nuoveG = aggiunte.filter(a => !gia.has(a.chiave));
    if (rifai) { const per = Object.fromEntries(aggiunte.map(a => [a.chiave, a.url])), n = aggiunte.filter(a => gia.has(a.chiave)).length;
      salvaImp({ home: { galleria: [...att.galleria.map(g => per[g.chiave] ? { ...g, url: per[g.chiave] } : g), ...nuoveG] } });
      PIN.stato = `Rifatti alle ${ora}: ${n} disegni con le linee nuove.`; suona('conferma'); toast(`📌 ${n} disegni della bacheca rifatti con le linee nuove (nomi, preset e impostazioni restano)`, true); return; }
    if (nuoveG.length || fatti.length) salvaImp({ home: { galleria: [...att.galleria, ...nuoveG], pinVisti: [...att.pinVisti, ...fatti] } });
    PIN.stato = `Ultimo controllo alle ${ora}: ${fatti.length} pin nuovi trasformati.`;
    if (nuoveG.length) { suona('conferma'); toast(`📌 ${fatti.length} ${fatti.length === 1 ? 'pin nuovo è' : 'pin nuovi sono'} ora disegni nella galleria`, true); }
  } finally {
    PIN.lavoro = false;
    if (/^#\/impostazioni/.test(location.hash)) rinfrescaSotto();
  }
}
// Immagine del pulsante Account: ritaglio quadrato al centro, 192 px, PNG (tiene la trasparenza)
async function caricaAccount(file, zitto = false) {
  if (!file) return;
  try {
    const img = await createImageBitmap(file), lato = Math.min(img.width, img.height), N = 192;
    const c = Object.assign(document.createElement('canvas'), { width: N, height: N }), g = c.getContext('2d');
    g.imageSmoothingQuality = 'high'; g.drawImage(img, (img.width - lato) / 2, (img.height - lato) / 2, lato, lato, 0, 0, N, N);
    toast('Salvo l\'immagine…');
    const { url } = await api('impostazioni/immagine', { method: 'POST', body: { dataUrl: c.toDataURL('image/png'), tipo: 'account' } });
    salvaImp({ account: url }); if (zitto) return; suona('conferma'); toast('Pulsante Account aggiornato'); render();
  } catch (e) { suona('errore'); toast(e.message || 'Non riesco a leggere questa immagine'); }
}

// ---------- ACQUISTI CONSIGLIATI ----------
// Kit con lo stesso motivo: li raggruppo per non ripetere la stessa frase
const gruppiMotivo = l => { const m = new Map(); l.forEach(x => { if (!m.has(x.motivo)) m.set(x.motivo, []); m.get(x.motivo).push(x.k); }); return [...m]; };
const nomeCorto = n => String(n).replace(/^GUNDAM\s*-\s*/i, '').replace(/^Sentinel\s+Plaiobot\s+Tengen\s+Toppa\s+/i, 'Plaiobot ').trim();
function viewConsigliati() {
  const st = DB.consigli || {}, lista = consigliati(DB, partiDi, st);
  const da = lista.filter(c => !c.stato), fatti = lista.filter(c => c.stato);
  const card = (c, n) => {
    const pr = PRIORITA[c.priorita][0];
    return `<article class="cons brk ${c.stato ? 'fatto' : ''}" style="--i:${n}">
      <div class="cons-top"><span class="cons-ico">${icoOggettoCol(c.ico, c.col, 30)}</span>
        <div class="cons-nome"><span class="cons-pr pr-${c.priorita}">${pr}</span><b>${esc(c.nome)}</b><span class="muted small">${esc(c.codice)} · circa ${eur(c.prezzo)}</span></div></div>
      ${c.stato === 'ce_l_ho' ? `<div class="cons-ok">✓ Ce l'hai già${c.posseduto ? `: <b>${esc(c.posseduto.nome)}</b>` : ''}</div>` : c.stato === 'desideri' ? '<div class="cons-ok">★ Nella lista desideri</div>' : ''}
      <p class="cons-perche"><span class="k">PERCHÉ</span>${esc(c.perche)}</p>
      ${c.kit.length ? `<div class="cons-kit"><span class="k">SUI TUOI KIT</span>${gruppiMotivo(c.kit).map(([motivo, kk]) => `<div class="ck"><div class="ck-kit">${kk.map(k => `<a href="#/guida/${esc(k.id)}">${esc(nomeCorto(k.nome))}</a>`).join('')}</div><small>${esc(motivo)}</small></div>`).join('')}</div>` : ''}
      <div class="row">${c.stato ? `<button class="btn small" data-consst="${c.id}" data-v="">Rimetti tra i consigliati</button>` : `
        <button class="btn small pri" data-consdes="${c.id}">★ Aggiungi ai desideri</button>
        <button class="btn small" data-consst="${c.id}" data-v="ce_l_ho">Ce l'ho già</button>
        <a class="btn small" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(c.codice + ' ' + c.nome)}&tbm=shop">Cerca il prezzo ↗</a>
        <button class="linkbtn" data-consst="${c.id}" data-v="nascosto">Non mi interessa</button>`}</div></article>`;
  };
  return `${titolo('SYS·07 / CONSIGLIATI', 'ACQUISTI', 'CONSIGLIATI', 'Cosa ti conviene comprare per lavorare meglio sui tuoi kit, perché, e su quali kit lo useresti. Si aggiorna da solo quando aggiungi kit o materiali.')}
  ${da.length ? `<div class="conslist">${da.map(card).join('')}</div>` : '<div class="empty">Hai già tutto quello che ti consiglierei per i tuoi kit. 👍</div>'}
  ${fatti.length ? `<details class="mini cons-arch"><summary>Già sistemati (${fatti.length})</summary><div class="conslist">${fatti.map(card).join('')}</div></details>` : ''}
  <div class="note">I prezzi sono indicativi. Con "Aggiungi ai desideri" il prodotto va nella lista desideri, dove puoi incollare i link dei negozi e confrontare prezzo e spedizione.</div>`;
}
// I consigli di un kit, per la scheda Metodo della guida
function consigliKit(k) {
  const l = consigliati(DB, partiDi, DB.consigli || {}).filter(c => !c.stato && c.kit.some(x => x.k.id === k.id));
  if (!l.length) return '';
  return `<h2>Per fare meglio questo kit</h2><div class="ckit">${l.map(c => `<a class="ckr brk" href="#/consigliati"><span class="cons-ico">${icoOggettoCol(c.ico, c.col, 24)}</span><span><b>${esc(c.nome)}</b><small>${esc(c.kit.find(x => x.k.id === k.id).motivo)}</small></span><span class="cons-pr pr-${c.priorita}">${PRIORITA[c.priorita][0]}</span></a>`).join('')}</div>`;
}

// ---------- CHIEDI ALLA GUIDA ----------
const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
let CHAT = { kit: null, msg: [] };
function rispostaHtml(r, k, metodo) {
  if (!k) { if (r.tipo === 'faq') return md(r.f.a); if (r.tipo === 'panico') return `<b>${esc(r.a.titolo)}</b><br>${esc(r.a.soluzione)}`; return `<b>${esc(r.s.titolo)}</b><br>${esc(r.s.testo)}`; }
  const ids = new Set(passi(k, metodo).map(p => p.id));
  const vai = (passo, tab, testo) => passo && ids.has(passo) ? `<a class="vai" href="#/guida/${esc(k.id)}/step/${esc(passo)}">Vai allo step: <b>${esc(testo)}</b><span>→</span></a>`
    : tab ? `<a class="vai" href="#/guida/${esc(k.id)}/${tab}">Apri la scheda <b>${{ colori: 'Colori', metodo: 'Metodo', panico: 'Anti-panico', step: 'Step' }[tab]}</b><span>→</span></a>` : '';
  if (r.tipo === 'faq') { const p = r.f.passo && passi(k, metodo).find(x => x.id === r.f.passo); return `${md(r.f.a)}${vai(r.f.passo, r.f.tab || (r.f.passo ? 'step' : ''), p?.titolo || '')}`; }
  if (r.tipo === 'passo') return `<b>${esc(r.s.titolo)}</b><br>${esc([r.s.testo, ...r.s.come].join(' '))}${vai(r.s.id, 'step', r.s.titolo)}`;
  return `<b>${esc(r.a.titolo)}</b><br>${esc(r.a.soluzione)}${vai(null, 'panico')}`;
}
// Risposte "calcolate" sui tuoi dati: colori del kit, cosa comprare, a che punto sei, quanto hai speso
function intenti(testo, k) {
  const t = testo.toLowerCase(), out = [];
  const metodo = k && (k.guida?.metodo || consiglia(k)?.metodo);
  if (k && k.tipo !== 'figure' && /(colore|pennarell|marker|panel|linea|liquido)/.test(t)) {
    const RADICI = { bianco: 'bianc', grigio: 'grig', antracite: 'antracit|grigio scur', nero: 'ner[oeai]\\b', rosso: 'ross', blu: 'blu', giallo: 'giall', oro: 'or[oi]\\b|dorat', oliva: 'oliv', trasparente: 'traspar' };
    const chiave = Object.keys(RADICI).sort((a, b) => b.length - a.length).find(c => new RegExp('\\b(' + RADICI[c] + ')').test(t));
    const parti = chiave ? partiDi(k).filter(p => p.colore === chiave) : [];
    if (parti.length) { const c = COLORI[chiave], cod = lineaPer(parti[0], metodo), s = cod && possesso(cod);
      out.push(`Sul <b>${esc(k.nome)}</b>, per le parti <b>${esc(PLUR[chiave])}</b> (${parti.map(p => esc(p.parte.toLowerCase())).join(', ')}): ${cod ? `<b>${esc(s.nome)}</b> ${s.ok ? '✓ ce l\'hai' : '✕ ti manca'}.` : 'niente panel lining, si vedrebbe poco.'} ${esc(c.perche)}<a class="vai" href="#/guida/${esc(k.id)}/colori">Apri la tabella <b>Colori</b><span>→</span></a>`); }
  }
  if (/(compra|acquist|prendere|manca|mancano|mi serv|dovrei avere|attrezz)/.test(t) && /(cosa|che|quali|quale|serv|manca)/.test(t)) {
    const l = consigliati(DB, partiDi, DB.consigli || {}).filter(c => !c.stato && (!k || c.kit.some(x => x.k.id === k.id)));
    out.push(l.length ? `${k ? `Per il <b>${esc(k.nome)}</b> ti consiglio` : 'Ti consiglio'}:<ul>${l.slice(0, 4).map(c => `<li><b>${esc(c.nome)}</b> (${PRIORITA[c.priorita][0].toLowerCase()}): ${esc(k ? c.kit.find(x => x.k.id === k.id).motivo : c.perche.split('. ')[0] + '.')}</li>`).join('')}</ul><a class="vai" href="#/consigliati">Apri <b>Acquisti consigliati</b><span>→</span></a>`
      : 'Per i tuoi kit hai già tutto quello che ti consiglierei. 👍');
  }
  if (k && /(a che punto|quanto manca|prossimo step|cosa (devo )?fare (ora|adesso)|da dove riprendo|dove ero)/.test(t)) {
    const pr = progresso(k), nx = prossimoPasso(k);
    out.push(pr ? `Sei a <b>${pr.fatti} step su ${pr.totale}</b> (${Math.round(pctDi(pr) * 100)}%).${nx ? `<a class="vai" href="#/guida/${esc(k.id)}/step/${esc(nx.id)}">Prossimo: <b>${esc(nx.titolo)}</b><span>→</span></a>` : ' Hai finito tutto!'}` : 'È un\'action figure: niente step, solo consigli di cura.');
  }
  if (/quanto (ho )?spes|spesa total|quanto ho pagato/.test(t)) {
    const tot = DB.ordini.reduce((a, o) => a + o.totale_eur, 0);
    out.push(`Finora hai speso <b>${eur(tot)}</b> in ${DB.ordini.length} ordini.<a class="vai" href="#/spese">Apri <b>Quanto ho speso</b><span>→</span></a>`);
  }
  return out;
}
// Easter egg: qualche parola magica nella chat
const SEGRETE = [
  { re: /^barbatos[!?. ]*$/i, t: '<b>…il reattore si accende.</b> Barbatos è pronto. Ora però torna al tuo kit: il panel lining non si fa da solo, pilota. 🔴' },
  { re: /^tekkadan[!?. ]*$/i, t: '<b>Non fermarti mai.</b> Un passo alla volta, uno step alla volta: arriviamo fino in fondo. (Psst: tocca 7 volte il logo in alto.)' },
  { re: /^(god gundam|shining finger|burning finger)[!?. ]*$/i, t: '<b>La mia mano brucia di rosso!</b> Per l\'aureola del God Gundam: Impostazioni → Home → ✎ su un disegno → "Aureola dietro" e accendi "Tutti i colori".' },
];
function chiedi(testo) {
  const k = DB.kit.find(x => x.id === CHAT.kit) || null; if (!testo.trim()) return;
  suona('tap');
  const metodo = k ? k.guida?.metodo || consiglia(k)?.metodo : null;
  CHAT.msg.push({ io: true, t: esc(testo.trim()) });
  const segreta = SEGRETE.find(x => x.re.test(testo.trim()));
  if (segreta) { CHAT.msg.push({ t: segreta.t }); suona('ruggito'); return disegnaChat(); }
  const calcolate = intenti(testo, k);
  calcolate.forEach(t => CHAT.msg.push({ t }));
  // domande lunghe: una risposta per ogni parte, senza ripetere la stessa
  const usate = new Set(), altri = [];
  for (const parte of spezza(testo)) {
    const r = cercaGuida(parte, k, metodo, testo).filter(x => !usate.has(x.f?.q || x.s?.id || x.a?.id) && (!calcolate.length || x.p >= 14));
    if (!r.length) continue;
    usate.add(r[0].f?.q || r[0].s?.id || r[0].a?.id);
    CHAT.msg.push({ t: rispostaHtml(r[0], k, metodo) });
    r.slice(1, 3).forEach(x => { const q = x.f?.q || x.s?.titolo || x.a?.titolo; if (!altri.includes(q)) altri.push(q); });
  }
  if (!usate.size && !calcolate.length) CHAT.msg.push({ t: 'Non ho trovato una risposta nella guida. Prova con parole più semplici (es. "decal", "spray", "sbavatura", "metallici") oppure sfoglia le domande per argomento qui sotto.' });
  else if (altri.length) CHAT.msg.push({ altri: altri.slice(0, 3) });
  disegnaChat();
}
function disegnaChat() {
  const box = $('#chatmsg'); if (!box) return;
  const k = DB.kit.find(x => x.id === CHAT.kit);
  box.innerHTML = CHAT.msg.map(m => m.io ? `<div class="cb io">${m.t}</div>`
    : m.altri ? `<div class="cb altri"><span class="muted small">Forse cercavi anche:</span>${m.altri.map(a => `<button class="chipq" data-chiedi="${esc(a)}">${esc(a)}</button>`).join('')}</div>`
    : `<div class="cb lui"><img src="/logo.svg" alt="" class="cb-av"><div>${m.t}</div></div>`).join('')
    || `<div class="cb lui"><img src="/logo.svg" alt="" class="cb-av"><div>Ciao! Scrivimi un dubbio${k ? ` sul <b>${esc(k.nome)}</b>` : ''}, anche lungo e con più domande insieme, oppure sfoglia le domande per argomento. So anche dirti i colori del kit, cosa ti conviene comprare e a che punto sei.</div></div>`;
  box.scrollTop = box.scrollHeight;
}
let CHAT_CAT = CATEGORIE[0];
function chipsCat() {
  return `<div class="catq">${CATEGORIE.map(c => `<button class="${c === CHAT_CAT ? 'on' : ''}" data-chatcat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="chipsq">${FAQ.filter(f => f.cat === CHAT_CAT).map(f => `<button class="chipq" data-chiedi="${esc(f.q)}">${esc(f.q)}</button>`).join('')}</div>`;
}
function openChiedi(id) {
  if (CHAT.kit !== (id || null)) CHAT = { kit: id || null, msg: [] };
  suona('apri');
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button>
    <div class="chat-tit">${icoSez('aiuto', 24)}<div><h1><b>Chiedi alla guida</b></h1><div class="muted small">${FAQ.length} risposte pronte, anche senza internet</div></div></div>
    <div class="chatmsg" id="chatmsg" aria-live="polite"></div>
    <div class="code" style="margin-top:12px">DOMANDE PER ARGOMENTO</div>
    <div id="chatcat">${chipsCat()}</div>
    <form class="chatform" id="chatform"><textarea name="q" rows="1" placeholder="Scrivi la tua domanda…" autocomplete="off" enterkeyhint="send" aria-label="La tua domanda"></textarea><button aria-label="Chiedi">↑</button></form>`);
  $('.sheet').classList.add('chat');
  disegnaChat();
  const f = $('#chatform'), ta = f.q;
  const invia = () => { const q = ta.value; ta.value = ''; ta.style.height = ''; chiedi(q); };
  f.onsubmit = e => { e.preventDefault(); invia(); };
  ta.oninput = () => { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; };
  ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); invia(); } };
}

// ---------- LISTA DESIDERI ----------
const NEGOZI_DES = [
  { nome: 'Dominiox', dom: 'dominiox', paese: 'IT', cerca: q => `https://www.google.com/search?q=${q}+site%3Adominiox.com` },
  { nome: 'Amazon.it', dom: 'amazon.it', paese: 'IT', cerca: q => `https://www.amazon.it/s?k=${q}` },
  { nome: '1001hobbies', dom: '1001hobbies', paese: 'FR', cerca: q => `https://www.google.com/search?q=${q}+site%3A1001hobbies.it` },
  { nome: 'Super-Hobby', dom: 'super-hobby', paese: 'PL', cerca: q => `https://www.google.com/search?q=${q}+site%3Asuper-hobby.it` },
  { nome: 'Google Shopping', dom: '', paese: '', cerca: q => `https://www.google.com/search?tbm=shop&gl=it&hl=it&q=${q}` },
];
const negozioDaLink = u => { try { const h = new URL(u).hostname.replace(/^www\./, ''); const n = NEGOZI_DES.find(x => x.dom && h.includes(x.dom)); return n ? n.nome : h; } catch { return 'Negozio'; } };
let DES_TAB = 'kit', DES_APERTO = null;
const DISP = { si: ['●', 'Disponibile', ''], no: ['○', 'Esaurito', 'esaurito'], preordine: ['◐', 'Preordine', ''] };
const prezzoTxt = (v, val) => v == null ? '—' : val && val !== 'EUR' ? `${(+v).toLocaleString('it-IT')} ${esc(val)}` : eur(v);
const totaleOff = o => o.prezzo == null || (o.valuta && o.valuta !== 'EUR') ? null : +o.prezzo + (+o.spedizione || 0);
function migliore(d) {
  const ok = (d.offerte || []).filter(o => o.disponibile !== 'no' && totaleOff(o) != null);
  return ok.sort((a, b) => totaleOff(a) - totaleOff(b))[0] || null;
}
function icoDesiderio(d) { return d.tipo === 'kit' ? icoSez('hangar', 26) : icoOggetto(iconaProdotto({ nome: d.nome, categoria: 'Attrezzi' }).k, 26); }
function viewDesideri() {
  const tutti = DB.desideri || [], lista = tutti.filter(d => d.tipo === DES_TAB);
  const cnt = t => tutti.filter(d => d.tipo === t).length;
  return `${titolo('SYS·06 / DESIDERI', 'LISTA', 'DESIDERI', 'Kit e attrezzi che vuoi comprare. Cerca nei negozi, incolla il link della pagina e confronto io prezzo, spedizione e disponibilità.')}
  <div class="seg2"><button class="${DES_TAB === 'kit' ? 'on' : ''}" data-destab="kit">Kit · ${cnt('kit')}</button><button class="${DES_TAB === 'attrezzo' ? 'on' : ''}" data-destab="attrezzo">Attrezzi · ${cnt('attrezzo')}</button></div>
  <div class="deslist">${lista.map((d, n) => desCard(d, n)).join('') || `<div class="empty">Nessun ${DES_TAB === 'kit' ? 'kit' : 'attrezzo'} nella lista. Aggiungine uno qui sotto.</div>`}</div>
  <button class="desadd brk" data-desnuovo><b>＋ Aggiungi un desiderio</b><small>Scrivi il nome: ti apro la ricerca nei negozi. Poi incolli il link e il prezzo si legge da solo.</small></button>`;
}
function desCard(d, n) {
  const best = migliore(d), aperto = DES_APERTO === d.id || (DES_APERTO == null && n === 0);
  const q = encodeURIComponent(d.nome);
  return `<article class="des brk ${aperto ? 'open' : ''}" style="--i:${n}">
    <button class="des-head" data-desapri="${esc(d.id)}" aria-expanded="${aperto}"><span class="mtile">${icoDesiderio(d)}</span>
      <span class="des-t"><b>${esc(d.nome)}</b><small>${(d.offerte || []).length ? `${d.offerte.length} ${d.offerte.length === 1 ? 'negozio' : 'negozi'}${best ? ' · da ' + eur(totaleOff(best)) + ' spedito' : ''}` : 'Nessun negozio ancora'}${d.note ? ' · ' + esc(d.note) : ''}</small></span><span class="chev">›</span></button>
    ${aperto ? `<div class="des-body">
      ${best ? `<div class="best">Miglior prezzo: <b>${esc(best.negozio)}</b> · ${eur(totaleOff(best))} spedito</div>` : ''}
      ${(d.offerte || []).length ? `<div class="offs"><div class="off h"><span>NEGOZIO</span><span>PREZZO</span><span>SPED.</span><span>TOTALE</span><span></span></div>
        ${d.offerte.map(o => { const t = totaleOff(o), ds = DISP[o.disponibile];
          return `<div class="off ${best && o.id === best.id ? 'migl' : ''} ${o.disponibile === 'no' ? 'no' : ''}">
          <span class="on2"><a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.negozio)} ↗</a><small class="${ds?.[2] || ''}">${ds ? ds[0] + ' ' + ds[1] : '? Disponibilità da verificare'}</small></span>
          <span><input class="mini-in" inputmode="decimal" value="${o.prezzo == null ? '' : (+o.prezzo).toFixed(2).replace('.', ',')}" placeholder="€" data-offprezzo="${esc(o.id)}" data-des="${esc(d.id)}" aria-label="Prezzo"></span>
          <span><input class="mini-in" inputmode="decimal" value="${o.spedizione == null || o.spedizione === '' ? '' : (+o.spedizione).toFixed(2).replace('.', ',')}" placeholder="€" data-offsped="${esc(o.id)}" data-des="${esc(d.id)}" aria-label="Spedizione"></span>
          <span class="tot">${t == null ? (o.valuta && o.valuta !== 'EUR' ? prezzoTxt(o.prezzo, o.valuta) : '—') : eur(t)}</span>
          <button class="x2" data-offdel="${esc(o.id)}" data-des="${esc(d.id)}" aria-label="Togli questo negozio">✕</button></div>`; }).join('')}</div>
        <div class="muted small">${d.offerte.some(o => o.aggiornato) ? 'Prezzi letti il ' + new Date(Math.max(...d.offerte.map(o => Date.parse(o.aggiornato || 0) || 0))).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '. ' : ''}La spedizione la scrivi tu una volta: per lo stesso negozio la ricordo.</div>` : ''}
      <div class="des-cerca"><span class="code">CERCA NEI NEGOZI</span><div class="shops">${NEGOZI_DES.map(s => `<a class="btn small" target="_blank" rel="noopener" href="${s.cerca(q)}">${esc(s.nome)}${s.paese ? ` <span class="muted">${s.paese}</span>` : ''} ↗</a>`).join('')}</div></div>
      <form class="row deslink" data-deslink="${esc(d.id)}"><input class="inl wide" name="url" type="url" placeholder="Incolla qui il link della pagina del prodotto" required><button class="btn small pri">Aggiungi</button></form>
      <div class="row"><button class="btn small" data-desaggiorna="${esc(d.id)}" ${(d.offerte || []).length ? '' : 'disabled'}>↻ Aggiorna prezzi</button><button class="btn small" data-desmod="${esc(d.id)}">✎ Modifica</button><span style="flex:1"></span><button class="btn small danger" data-desdel="${esc(d.id)}">Togli dalla lista</button></div>
    </div>` : ''}</article>`;
}
function openDesiderio(id) {
  const d = id ? DB.desideri.find(x => x.id === id) : { nome: '', tipo: DES_TAB, note: '' };
  openDrawer(`<button class="btn small x" data-close>Chiudi ✕</button><div class="code">DESIDERI</div><h1><b>${id ? 'Modifica' : 'Nuovo desiderio'}</b></h1>
    <form class="form" id="desform">
      <label class="w">Cosa vuoi comprare *<input name="nome" required value="${esc(d.nome)}" placeholder="Es. MG Barbatos 1/100 oppure GodHand SPN-120"></label>
      <label>Tipo<select name="tipo"><option value="kit" ${d.tipo === 'kit' ? 'selected' : ''}>Kit</option><option value="attrezzo" ${d.tipo === 'attrezzo' ? 'selected' : ''}>Attrezzo o materiale</option></select></label>
      <label class="w">Note<input name="note" value="${esc(d.note)}" placeholder="Es. per il compleanno, versione con le decal"></label>
      <div class="row w"><button class="btn pri">${id ? 'Salva' : 'Aggiungi alla lista'}</button></div></form>`);
  $('#desform').onsubmit = async e => {
    e.preventDefault(); const b = Object.fromEntries(new FormData(e.target));
    try {
      const r = id ? await api('desideri/' + id, { method: 'PATCH', body: b }) : await api('desideri', { method: 'POST', body: b });
      DES_TAB = r.tipo; DES_APERTO = r.id; await reload();
      if (!location.hash.startsWith('#/desideri')) vai('#/desideri'); else { closeDrawer(); render(false); }
      toast(id ? 'Salvato' : 'Aggiunto: ora cercalo nei negozi');
    } catch (err) { toast(err.message); }
  };
}
async function leggiOfferta(url, vecchia = {}) {
  const r = await api('desideri-prezzo', { method: 'POST', body: { url } });
  return { ...vecchia, prezzo: r.prezzo ?? vecchia.prezzo ?? null, valuta: r.valuta || vecchia.valuta || 'EUR', disponibile: r.disponibile || vecchia.disponibile || null, titolo: r.titolo || vecchia.titolo || '', aggiornato: new Date().toISOString() };
}
async function salvaOfferte(d, offerte) { await api('desideri/' + d.id, { method: 'PATCH', body: { offerte } }); await reload(); DES_APERTO = d.id; render(false); }
const spedizioneNota = negozio => { for (const d of DB.desideri || []) for (const o of d.offerte || []) if (o.negozio === negozio && o.spedizione != null && o.spedizione !== '') return o.spedizione; return null; };

// ---------- Navigazione e animazioni ----------
// RESTA_QUI: ridisegno la scheda già aperta senza animazione e senza tornare in cima
let RESTA_QUI = false;
function openDrawer(html, url) {
  const d = $('#drawer'), sh = $('.sheet', d);
  if (RESTA_QUI && !d.hidden && sh) { RESTA_QUI = false; const y = sh.scrollTop; sh.innerHTML = html; delete sh.dataset.disegno; sh.scrollTop = y; return; }
  RESTA_QUI = false;
  if (d.hidden) { suona('apri'); segnaScheda(url); } else if (url && history.state?.sheet) history.replaceState({ sheet: 1 }, '', url);
  d.classList.remove('d-studio'); d.innerHTML = `<div class="sheet">${html}</div>`; d.hidden = false;
  document.documentElement.classList.add('drawer-aperto');
}
// Tasto indietro del telefono: ogni scheda aperta ha il suo passo nella cronologia, così "indietro" chiude la scheda
// invece di uscire dalla pagina. SALTA_HASH evita di ridisegnare la pagina sotto quando si chiude solo la scheda.
let SCHEDA_PRIMA = null, SALTA_HASH = null;
function segnaScheda(url) {
  if (/^#\/(account$|hangar\/.)/.test(location.hash) && !history.state?.sheet) return;   // aperta dall'indirizzo: il passo c'è già
  if (history.state?.sheet) { if (url) history.replaceState({ sheet: 1 }, '', url); return; }
  if (history.state?.menu) { SCHEDA_PRIMA = location.href; history.replaceState({ sheet: 1 }, '', url || location.href); return; }   // dal menu: prendo il suo posto
  SCHEDA_PRIMA = location.href; history.pushState({ sheet: 1 }, '', url || location.href);
}
// chiude la scheda e va a un'altra pagina senza lasciare passi doppi nella cronologia
function vai(hash) {
  const d = $('#drawer'); if (!d.hidden) suona('chiudi'); d.hidden = true; d.classList.remove('d-studio'); document.documentElement.classList.remove('drawer-aperto');
  if (history.state?.sheet) { history.replaceState(null, '', hash); dopoNavigazione(); } else if (location.hash !== hash) location.hash = hash; else dopoNavigazione();
}
function closeDrawer(daStoria) {
  const d = $('#drawer'), aperta = !d.hidden;
  if (aperta) suona('chiudi'); d.hidden = true; d.classList.remove('d-studio'); document.documentElement.classList.remove('drawer-aperto');
  if (aperta && !daStoria && history.state?.sheet) { SALTA_HASH = SCHEDA_PRIMA && SCHEDA_PRIMA !== location.href ? SCHEDA_PRIMA : null; history.back(); return; }
  if (/^#\/hangar\/./.test(location.hash)) history.replaceState(null, '', '#/hangar'); if (location.hash === '#/account') history.replaceState(null, '', '#/home');
}
window.addEventListener('popstate', () => {
  // indietro con una scheda aperta: chiudo solo la scheda (la pagina sotto resta dov'era)
  if (!$('#drawer').hidden && !history.state?.sheet) { if (SCHEDA_PRIMA === location.href) SALTA_HASH = location.href; closeDrawer(true); if (STUDIO) STUDIO = null; }
});

function countUp() {
  if (FERMO()) return;
  $$('.count').forEach(el => {
    const to = +el.dataset.to, isEur = el.dataset.fmt === 'eur', t0 = performance.now(), dur = 900;
    const step = now => { const p = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 3), v = to * e;
      el.textContent = isEur ? eur(v) : Math.round(v); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

function render(anim = true) {
  const parts = (location.hash.slice(2) || 'home').split('/');
  const v = parts[0];
  if (v === 'guida' && parts[2]) TAB = parts[2];
  const views = { home: viewHome, account: viewHome, impostazioni: viewImpostazioni, consigliati: viewConsigliati, desideri: viewDesideri, hangar: viewHangar, spesa: viewSpesa, ordini: viewOrdini, materiali: viewMateriali, spese: viewSpese, guida: () => parts[1] ? viewGuida(decodeURIComponent(parts[1])) : viewGuidaIndice() };
  const openOrders = $$('details.order[open]').map(d => d.dataset.oid);
  const app = $('#app');
  HERO_ANIM = anim && !FERMO();
  app.innerHTML = (views[v] || viewHome)();
  if (HERO_ANIM) suoniHero(app);
  fondale(views[v] ? v : 'home');
  document.body.dataset.vista = views[v] ? v : 'home';
  spazioHome();
  app.classList.toggle('enter', anim && !FERMO());
  if (anim && !FERMO()) { void app.offsetWidth; countUp(); }
  $$('details.order').forEach(d => { if (openOrders.includes(d.dataset.oid)) d.open = true; });
  aggiornaMenu();
  if (v === 'hangar' && parts[1] && $('#drawer').hidden && !history.state?.sheet) openKit(decodeURIComponent(parts[1]));
  if (v === 'account' && $('#drawer').hidden && !history.state?.sheet) openTelefono();
  // "Riprendi da qui" e "Vai allo step": apro la fase giusta e porto lo step al centro
  if (v === 'guida' && parts[2] === 'step' && parts[3]) {
    const b = $(`[data-passo="${CSS.escape(decodeURIComponent(parts[3]))}"]`);
    if (b) { const d = b.closest('details'); if (d) d.open = true; const li = b.closest('.pstep');
      setTimeout(() => { li.scrollIntoView({ behavior: RIDOTTO() ? 'auto' : 'smooth', block: 'center' }); li.classList.add('flash', 'qui'); }, anim ? 350 : 0); }
  }
}

// Easter egg: 3 tocchi sul disegno della Home lo rianimano con un ruggito; 7 tocchi sul logo sbloccano la modalità Tekkadan
const TOCCHI = { hero: [], logo: [] };
const contaTocchi = (chi, quanti, entro) => { const n = performance.now(), l = TOCCHI[chi] = [...TOCCHI[chi].filter(t => n - t < entro), n]; if (l.length >= quanti) { TOCCHI[chi] = []; return true; } return false; };
document.addEventListener('click', e => {
  const h = e.target.closest('#app .home-hero[data-hero]');
  if (h && contaTocchi('hero', 3, 1200)) { suona('ruggito'); h.classList.remove('fermo'); rigiocaHero(h); return; }
  if (e.target.closest('.top .brand') && contaTocchi('logo', 7, 3500)) {
    const s = imp().segreti, nuovi = ['tekkadan', 'reattore'].filter(x => !s.includes(x));
    suona('ruggito');
    if (!nuovi.length) return toast('Modalità Tekkadan già attiva. Non fermarti mai, pilota.', true);
    salvaImp({ segreti: [...s, ...nuovi], accento: 'tekkadan' });
    if (!FERMO()) { const fx = document.createElement('div'); fx.className = 'tkfx'; document.body.append(fx); setTimeout(() => fx.remove(), 1700); }
    toast('MODALITÀ TEKKADAN · sbloccati il colore "Ferro e sangue" e i suoni "Reattore" (in Impostazioni)', true);
  }
});
// Un "tic" a ogni tocco su pulsanti e link (se l'azione non ha già un suono suo)
document.addEventListener('click', e => {
  if (!e.target.closest('button, a, summary, .op, label.btn')) return;
  const t0 = performance.now(); setTimeout(() => { if (ultimoSuono() < t0) suona('tap'); }, 30);
}, true);
document.addEventListener('click', async e => {
  if (e.target.id === 'drawer') return closeDrawer();
  // un link dentro una scheda (es. "Apri la guida"): la scheda lascia il posto alla pagina nuova, così "indietro" torna alla pagina di prima
  const lk = e.target.closest('#drawer a[href^="#/"]');
  if (lk && !e.defaultPrevented && !lk.target) { e.preventDefault(); return vai(lk.getAttribute('href')); }
  const t = e.target.closest('[data-studio],[data-studis],[data-papri],[data-pnuovo],[data-pgiro],[data-protaz],[data-so],[data-ssw],[data-shcol],[data-sacol],[data-stmodo],[data-stplay],[data-stcambia],[data-stdis],[data-stapplica],[data-stsalva],[data-stnuovo],[data-stpdel],[data-pinsalva],[data-pinora],[data-pinrifai],[data-pinvia],[data-preset],[data-galfil],[data-hcol],[data-cartcollega],[data-cartcontrolla],[data-cartrifai],[data-cartvia],[data-galmod],[data-galplay],[data-galopz],[data-galsw],[data-galcol],[data-galdel],[data-accvia],[data-salta],[data-noevid],[data-imp],[data-impsw],[data-prova],[data-impreset],[data-consdes],[data-consst],[data-chatcat],[data-cpk],[data-cpksalva],[data-cpkauto],[data-hkf],[data-hkapri],[data-hkreset],[data-scegliev],[data-evidenza],[data-chiedikit],[data-chiedi],[data-destab],[data-desapri],[data-desnuovo],[data-desmod],[data-desdel],[data-desaggiorna],[data-offdel],[data-cercafoto],[data-inquadra],[data-account],[data-fab],[data-syncora],[data-qta],[data-editprod],[data-addlista],[data-installa],[data-esci],[data-esporta],[data-spesakit],[data-comprato],[data-ricomprato],[data-delvoce],[data-telefono],[data-addprod],[data-kit],[data-add],[data-close],[data-liv],[data-consegnato],[data-inarrivo],[data-tab],[data-metodo],[data-passo],[data-stop]');
  if (!t) return;
  if ('stop' in t.dataset) return; // link dentro una card
  try {
    if (studioClick(t)) return;
    if ('studio' in t.dataset) return openStudio();
    if (t.dataset.studis) return openStudio({ disegno: t.dataset.studis });
    if (t.dataset.papri) return openStudio({ preset: t.dataset.papri });
    if ('pnuovo' in t.dataset) { openStudio(); STUDIO.presetId = null; STUDIO.nome = ''; return disegnaStudio(); }
    if (t.dataset.pgiro) {
      const H = imp().home, id = t.dataset.pgiro, dentro = H.presetGiro.includes(id);
      if (!dentro && H.presetGiro.length >= 10) { suona('errore'); return toast('Massimo 10 preset in rotazione: togline uno'); }
      const giro = dentro ? H.presetGiro.filter(x => x !== id) : [...H.presetGiro, id];
      salvaImp({ home: { presetGiro: giro } }); suona(dentro ? 'annulla' : 'conferma');
      const y = scrollY; render(false); scrollTo(0, y);
      return toast(dentro ? 'Tolto dalla rotazione' : `In rotazione (${giro.length}/10)`);
    }
    if ('protaz' in t.dataset) {
      const H = imp().home, on = H.rotazione !== 'preset';
      if (on && !H.presetGiro.length) { suona('errore'); return toast('Prima salva almeno un preset dallo Studio Home'); }
      salvaImp({ home: { rotazione: on ? 'preset' : 'fisso' } }); suona(on ? 'conferma' : 'annulla');
      try { sessionStorage.removeItem('preset-apertura'); } catch {}
      const y = scrollY; render(false); scrollTo(0, y);
      return toast(on ? `A ogni apertura uno dei tuoi ${H.presetGiro.length} preset a caso` : 'Rotazione dei preset spenta');
    }
    if (t.dataset.cercafoto) { e.stopPropagation(); return openFotoCerca(t.dataset.cercafoto); }
    if (t.dataset.inquadra) return openInquadra(t.dataset.inquadra);
    if ('account' in t.dataset) { e.preventDefault(); return openTelefono(); }
    if (t.dataset.salta) {
      const k = DB.kit.find(x => x.id === t.dataset.kid); if (!k) return;
      const g = { metodo: k.guida?.metodo || consiglia(k).metodo, fatti: [...(k.guida?.fatti || [])], salta: [...saltate(k)] };
      const i = g.salta.indexOf(t.dataset.salta); i >= 0 ? g.salta.splice(i, 1) : g.salta.push(t.dataset.salta);
      suona(i >= 0 ? 'conferma' : 'annulla');
      const y = scrollY, nelDrawer = !$('#drawer').hidden && t.closest('#drawer'); await salvaGuida(k, g, true); render(false); scrollTo(0, y);
      if (nelDrawer) { RESTA_QUI = true; openKit(k.id); }
      return toast(i >= 0 ? `${FASI_OPZIONALI.find(f => f.id === t.dataset.salta).nome}: la farò` : `${FASI_OPZIONALI.find(f => f.id === t.dataset.salta).nome}: saltata su questo kit`);
    }
    if (t.dataset.preset) {
      const p = PRESET[t.dataset.preset]; if (!p) return;
      salvaImp({ ...p.imp, home: { ...p.home, colore: '' } }); suona('conferma');
      const y = scrollY; render(false); scrollTo(0, y); return toast(`Set ${p.nome} attivato · qui sotto puoi cambiare ogni cosa`);
    }
    if (t.dataset.galfil) {
      GALFIL = t.dataset.galfil;
      $$('[data-galfil]').forEach(b => b.classList.toggle('on', b.dataset.galfil === GALFIL));
      filtraGal();
      return;
    }
    if ('hcol' in t.dataset) { salvaImp({ home: { colore: t.dataset.hcol } }); const y = scrollY; render(false); scrollTo(0, y); return; }
    if ('pinsalva' in t.dataset) {
      const v = ($('#pinurl')?.value || '').trim();
      if (!/pin\.it\/|pinterest\.[a-z.]+\/[^/]+/i.test(v)) { suona('errore'); return toast('Incolla il link della bacheca (Pinterest › bacheca › Condividi › Copia link)'); }
      salvaImp({ home: { pinterest: v } }); PIN.stato = ''; aggiornaPinUI(); return pinterestControlla({ forza: true });
    }
    if ('pinora' in t.dataset) return pinterestControlla({ forza: true });
    if ('pinrifai' in t.dataset) return pinterestControlla({ forza: true, rifai: true });
    if ('pinvia' in t.dataset) { salvaImp({ home: { pinterest: '' } }); PIN.stato = ''; aggiornaPinUI(); return toast('Bacheca scollegata (i disegni restano)'); }
    if ('cartcollega' in t.dataset) return cartellaCollega();
    if ('cartcontrolla' in t.dataset) return cartellaControlla({ chiedi: true });
    if ('cartrifai' in t.dataset) return cartellaControlla({ chiedi: true, rifai: true });
    if ('cartvia' in t.dataset) { await cartellaScollega(); const y = scrollY; render(false); scrollTo(0, y); return toast('Cartella scollegata (i disegni restano)'); }
    if ('noevid' in t.dataset) { salvaImp({ home: { evidenza: false } }); closeDrawer(); render(false); return toast('Home senza kit in evidenza'); }
    if (t.dataset.imp) {
      const [a, b] = t.dataset.imp.split('.'); suona('tap');
      salvaImp(b ? { [a]: { [b]: t.dataset.v } } : { [a]: t.dataset.v });
      if (t.closest('#drawer')) { $$('[data-imp="home.disegno"]', $('#drawer')).forEach(b => b.classList.toggle('on', b.dataset.v === imp().home.disegno)); if (t.closest('.sheet')?.dataset.disegno) toast('Ora è nella Home'); }
      const y = scrollY; render(false); scrollTo(0, y); return;
    }
    if (t.dataset.impsw) {
      const [a, b] = t.dataset.impsw.split('.'), att = imp(), v = !(b ? att[a][b] : att[a]);
      salvaImp(b ? { [a]: { [b]: v } } : { [a]: v }); if (a === 'suoni' && v) suona('conferma');
      const y = scrollY; render(false); scrollTo(0, y); return;
    }
    if (t.dataset.prova) { if (!imp().suoni) return toast('Accendi prima i suoni'); return suona(t.dataset.prova, true); }
    // ---- galleria dei disegni della Home ----
    if (t.dataset.galmod) return openStudio({ disegno: t.dataset.galmod });
    if ('galplay' in t.dataset) { const h = $('#disprev .home-hero'); h?.classList.remove('fermo'); return rigiocaHero(h); }
    const dis = $('.sheet')?.dataset.disegno;
    if (t.dataset.galopz && dis) {
      const [ga, gb] = t.dataset.galopz.split('.'); salvaDisegno(dis, gb ? { [ga]: { [gb]: t.dataset.v, on: true } } : { [ga]: t.dataset.v });
      $$(`[data-galopz="${t.dataset.galopz}"]`).forEach(b => b.classList.toggle('on', b === t));
      aggiornaAnteprima(true); return rinfrescaSotto();
    }
    if (t.dataset.galsw && dis) {
      const g = imp().home.galleria.find(x => x.id === dis), [a, b] = t.dataset.galsw.split('.'), v = !(b ? g[a][b] : g[a]);
      const altro = { fuoco: 'arcobaleno', arcobaleno: 'fuoco' }[b];
      salvaDisegno(dis, b ? { [a]: { [b]: v, ...(altro && v ? { [altro]: false, on: true } : {}) } } : { [a]: v });
      if (altro && v) { const o = $(`[data-galsw="aureola.${altro}"]`); o?.classList.remove('on'); o?.setAttribute('aria-checked', false); }
      t.classList.toggle('on', v); t.setAttribute('aria-checked', v); suona(v ? 'conferma' : 'annulla');
      aggiornaAnteprima(a === 'aureola' && v); return rinfrescaSotto();
    }
    if (t.dataset.galcol && dis) {
      salvaDisegno(dis, { aureola: { colore: t.dataset.galcol, on: true, arcobaleno: false, fuoco: false } });
      const c = $('[data-galf="aureola.colore"]'); if (c) c.value = t.dataset.galcol;
      $$('[data-galsw="aureola.on"],[data-galsw="aureola.fuoco"],[data-galsw="aureola.arcobaleno"]').forEach(b => { const on = b.dataset.galsw === 'aureola.on'; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      aggiornaAnteprima(); return rinfrescaSotto();
    }
    if (t.dataset.galdel) {
      const g = imp().home.galleria.find(x => x.id === t.dataset.galdel); if (!g || g.base) return;
      if (!confirm(`Eliminare "${g.nome}" dalla galleria?`)) return;
      const H = imp().home; salvaImp({ home: { galleria: H.galleria.filter(x => x.id !== g.id), disegno: H.disegno === g.id ? 'rx78' : H.disegno } });
      if (H.preset.some(p => p.disegno === g.id)) { const pr = imp().home.preset.filter(p => p.disegno !== g.id); salvaImp({ home: { preset: pr, presetGiro: imp().home.presetGiro.filter(id => pr.some(p => p.id === id)) } }); }
      STUDIO = null; closeDrawer(); render(false); return toast('Disegno eliminato');
    }
    if ('accvia' in t.dataset) { salvaImp({ account: null }); const y = scrollY; render(false); scrollTo(0, y); return toast('Pulsante Account come prima'); }
    if ('impreset' in t.dataset) { if (!confirm('Tornare alle impostazioni di base? La galleria dei disegni e l\'immagine dell\'Account restano.')) return; salvaImp({ tema: 'antracite', accento: 'bianco', carattere: 'tecnico', testo: 'normale', animazioni: 'piene', suoni: true, volume: .8, set: 'plancia', avvio: 'tocca', eventi: { tocchi: true, aperture: true, conferme: true, fasi: true, avvio: true }, home: { disegno: 'rx78', rotazione: 'fisso', stile: 'linee', evidenza: true, numeri: true, saluto: true } }); render(false); return toast('Impostazioni di base'); }
    if (t.dataset.consst) {
      const st = { ...(DB.consigli || {}) }; if (t.dataset.v) st[t.dataset.consst] = t.dataset.v; else delete st[t.dataset.consst];
      suona(t.dataset.v ? 'conferma' : 'tap');
      await api('consigli', { method: 'PUT', body: { stato: st } }); await reload(); const y = scrollY; render(false); scrollTo(0, y); return;
    }
    if (t.dataset.consdes) {
      const c = consigliati(DB, partiDi, {}).find(x => x.id === t.dataset.consdes) || {}; if (!c.id) return;
      await api('desideri', { method: 'POST', body: { nome: c.nome, tipo: 'attrezzo', note: `${c.codice} · Consigliato: ${c.perche}`.slice(0, 300) } });
      await api('consigli', { method: 'PUT', body: { stato: { ...(DB.consigli || {}), [c.id]: 'desideri' } } });
      await reload(); suona('conferma'); const y = scrollY; render(false); scrollTo(0, y); return toast('Aggiunto alla lista desideri');
    }
    if (t.dataset.chatcat) { CHAT_CAT = t.dataset.chatcat; $('#chatcat').innerHTML = chipsCat(); suona('tap'); return; }
    if (t.dataset.cpk) { const on = t.classList.toggle('on'); t.setAttribute('aria-pressed', on); return; }
    if (t.dataset.cpksalva || t.dataset.cpkauto) {
      const k = DB.kit.find(x => x.id === (t.dataset.cpksalva || t.dataset.cpkauto)); if (!k) return;
      let parti = [];
      if (t.dataset.cpksalva) {
        const scelti = $$('.cpc.on', t.closest('.cpick')).map(b => b.dataset.cpk);
        if (!scelti.length) return toast('Scegli almeno un colore');
        const prima = fonteColori(k).parti;
        parti = scelti.flatMap(key => { const p = prima.filter(x => x.colore === key); return p.length ? p : [{ parte: 'Parti ' + PLUR[key], colore: key }]; });
      }
      const y = scrollY; await api('kit/' + k.id, { method: 'PATCH', body: { parti } }); await reload(); render(false); scrollTo(0, y);
      return toast(parti.length ? 'Colori salvati' : 'Torno ai colori automatici');
    }
    if (t.dataset.hkf) { HK[t.dataset.hkf] = t.dataset.v; const y = scrollY; render(false); scrollTo(0, y); return; }
    if ('hkapri' in t.dataset) { HK.aperto = !HK.aperto; $('#hkfiltri')?.classList.toggle('chiusi', !HK.aperto); t.setAttribute('aria-expanded', HK.aperto); return; }
    if ('hkreset' in t.dataset) { Object.assign(HK, { q: '', stato: '', marca: '', grado: '', scala: '' }); return render(false); }
    if ('scegliev' in t.dataset) return openScegliEvidenza();
    if (t.dataset.evidenza) { if (!imp().home.evidenza) salvaImp({ home: { evidenza: true } }); await api('home', { method: 'PUT', body: { kit: t.dataset.evidenza } }); await reload(); closeDrawer();
      if (location.hash.startsWith('#/home') || !location.hash) render(false); toast('Kit in evidenza nella Home'); return; }
    if ('chiedikit' in t.dataset) return openChiedi(t.dataset.chiedikit);
    if (t.dataset.chiedi) return chiedi(t.dataset.chiedi);
    if (t.dataset.destab) { DES_TAB = t.dataset.destab; DES_APERTO = null; return render(false); }
    if (t.dataset.desapri) { const a = t.getAttribute('aria-expanded') === 'true'; DES_APERTO = a ? '' : t.dataset.desapri; return render(false); }
    if ('desnuovo' in t.dataset) return openDesiderio();
    if (t.dataset.desmod) return openDesiderio(t.dataset.desmod);
    if (t.dataset.desdel) { const d = DB.desideri.find(x => x.id === t.dataset.desdel); if (!confirm(`Togliere "${d.nome}" dalla lista desideri?`)) return;
      await api('desideri/' + d.id, { method: 'DELETE' }); await reload(); render(false); return toast('Tolto dalla lista'); }
    if (t.dataset.offdel) { const d = DB.desideri.find(x => x.id === t.dataset.des); return salvaOfferte(d, d.offerte.filter(o => o.id !== t.dataset.offdel)); }
    if (t.dataset.desaggiorna) {
      const d = DB.desideri.find(x => x.id === t.dataset.desaggiorna); t.disabled = true; t.textContent = 'Leggo i prezzi…';
      let errori = 0; const nuove = [];
      for (const o of d.offerte) { try { nuove.push(await leggiOfferta(o.url, o)); } catch { errori++; nuove.push(o); } }
      await salvaOfferte(d, nuove); return toast(errori ? `Aggiornati ${nuove.length - errori} su ${nuove.length}: alcuni siti non si lasciano leggere` : 'Prezzi aggiornati');
    }
    if ('fab' in t.dataset) return openAggiungi();
    if ('syncora' in t.dataset) { t.disabled = true; t.textContent = 'Sincronizzo…'; await sincronizzaOra(); return openTelefono(); }
    if (t.dataset.qta) { const p = DB.prodotti.find(x => x.id === t.dataset.p); const q = Math.max(0, (+p.qta_totale || 0) + +t.dataset.qta);
      await api('prodotti/' + p.id, { method: 'PATCH', body: { qta_totale: q } }); await reload(); aggiornaMateriali(); return; }
    if (t.dataset.editprod) return openModProdotto(t.dataset.editprod);
    if ('addlista' in t.dataset) { vai('#/spesa'); setTimeout(() => { const i = $('#nuovavoce input'); i?.scrollIntoView({ block: 'center' }); i?.focus(); }, 300); return; }
    if ('installa' in t.dataset) { e.preventDefault(); installa?.prompt(); }
    else if ('esci' in t.dataset) { if (confirm('Uscire dall\'account su questo dispositivo?')) await esci(); }
    else if ('esporta' in t.dataset) { e.preventDefault(); const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' })), download: 'atelier.json' }); a.click(); }
    else if (t.dataset.spesakit) { SPESA_KIT = t.dataset.spesakit; render(false); }
    else if (t.dataset.comprato) {
      const P = PRODOTTI[t.dataset.comprato], esiste = prodottoDi(P);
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
    else if (t.dataset.tab) { TAB = t.dataset.tab; history.replaceState(null, '', `#/guida/${location.hash.split('/')[2]}/${TAB}`); render(false); $('.tabs')?.scrollIntoView({ behavior: RIDOTTO() ? 'auto' : 'smooth', block: 'start' }); }
    else if (t.dataset.metodo || t.dataset.passo) {
      const id = decodeURIComponent(location.hash.split('/')[2]); const k = DB.kit.find(x => x.id === id);
      const g = { metodo: k.guida?.metodo || consiglia(k).metodo, fatti: [...(k.guida?.fatti || [])] };
      if (t.dataset.metodo) { if (g.metodo === t.dataset.metodo) return; g.metodo = t.dataset.metodo; toast('Metodo scelto: ' + METODI[g.metodo].nome); }
      else { const i = g.fatti.indexOf(t.dataset.passo); i >= 0 ? g.fatti.splice(i, 1) : g.fatti.push(t.dataset.passo); suona(i >= 0 ? 'annulla' : 'conferma'); }
      if (k.guida?.salta) g.salta = k.guida.salta;
      const y = scrollY; await salvaGuida(k, g); render(false); scrollTo(0, y);
      if (t.dataset.passo) $(`[data-passo="${t.dataset.passo}"]`)?.closest('.pstep')?.classList.add('flash');
    }
    else if (t.dataset.liv) { await api('prodotti/' + t.dataset.p, { method: 'PATCH', body: { livello: t.dataset.liv } }); await reload(); aggiornaMateriali(); }
    else if (t.dataset.consegnato) { await api('ordini/' + t.dataset.consegnato, { method: 'PATCH', body: { stato: 'consegnato' } }); await reload(); render(false); toast('Consegnato: i kit sono ora "da montare"'); }
    else if (t.dataset.inarrivo) { await api('ordini/' + t.dataset.inarrivo, { method: 'PATCH', body: { stato: 'in_arrivo' } }); await reload(); render(false); }
  } catch (err) { suona('errore'); toast(err.message); }
});
document.addEventListener('submit', async e => {
  if (e.target.dataset.deslink) {
    e.preventDefault(); const f = e.target, d = DB.desideri.find(x => x.id === f.dataset.deslink), url = f.url.value.trim();
    if (d.offerte?.some(o => o.url === url)) return toast('Questo link c\'è già');
    const negozio = negozioDaLink(url), btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Leggo…';
    let o = { id: 'o' + Date.now().toString(36), url, negozio, prezzo: null, valuta: 'EUR', spedizione: spedizioneNota(negozio), disponibile: null, titolo: '', aggiornato: null }, ok = true;
    try { o = await leggiOfferta(url, o); } catch (err) { ok = false; toast(err.message + ' · scrivi tu il prezzo'); }
    if (ok && o.prezzo == null) toast('Pagina letta, ma il prezzo non c\'è: scrivilo tu');
    else if (ok) toast(`${negozio}: ${prezzoTxt(o.prezzo, o.valuta)}${o.spedizione == null ? ' · scrivi la spedizione' : ''}`);
    await salvaOfferte(d, [...(d.offerte || []), o]);
    return;
  }
  if (e.target.id !== 'nuovavoce') return; e.preventDefault();
  const t = e.target.t.value.trim(); if (t) await salvaLista([...(DB.lista || []), { testo: t, fatto: false }]);
});
document.addEventListener('change', async e => {
  if (studioInput(e.target, true)) return;
  if (e.target.dataset.galsf) { if (e.target.dataset.galsf === 'modello') GALMOD = e.target.value; else GALSER = e.target.value; return filtraGal(); }
  if ('heroimg' in e.target.dataset) { const f = [...e.target.files]; e.target.value = ''; return openHeroImg(f); }
  if ('accimg' in e.target.dataset) { const f = e.target.files[0]; e.target.value = ''; return caricaAccount(f); }
  if (e.target.dataset.galf) return campoDisegno(e.target, true);
  if ('volume' in e.target.dataset) { salvaImp({ volume: +e.target.value }); suona('tap'); return; }
  if ('fondint' in e.target.dataset) { salvaImp({ home: { intensita: +e.target.value } }); return; }
  if (e.target.dataset.impcol) { const v = e.target.value; salvaImp(e.target.dataset.impcol === 'accentoMio' ? { accento: 'mio', accentoMio: v } : { home: { colore: v } }); const y = scrollY; render(false); scrollTo(0, y); return; }
  if ('archivio' in e.target.dataset) {
    const f = e.target.files[0]; if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!confirm(`Importare ${j.kit?.length || 0} kit e ${j.ordini?.length || 0} ordini? I dati attuali dell'app online verranno sostituiti.`)) return;
      await api('archivio', { method: 'PUT', body: j }); await reload(); closeDrawer(); render(); toast('Dati importati'); }
    catch (err) { toast(err.message || 'File non valido'); }
    return;
  }
  if (e.target.id === 'hkordine') { HK.ordine = e.target.value; return aggiornaGriglia(); }
  if (e.target.dataset.offprezzo || e.target.dataset.offsped) {
    const t = e.target, d = DB.desideri.find(x => x.id === t.dataset.des), campo = t.dataset.offprezzo ? 'prezzo' : 'spedizione', id = t.dataset.offprezzo || t.dataset.offsped;
    const v = t.value.trim() === '' ? null : Math.round(parseFloat(t.value.replace(',', '.')) * 100) / 100;
    if (v != null && !(v >= 0)) return toast('Scrivi un numero, es. 4,90');
    const offerte = d.offerte.map(o => o.id === id ? { ...o, [campo]: v, ...(campo === 'prezzo' ? { valuta: 'EUR' } : {}) } : o);
    // la spedizione vale per tutto il negozio: la copio anche negli altri desideri dove è vuota
    await salvaOfferte(d, offerte);
    if (campo === 'spedizione' && v != null) { const neg = d.offerte.find(o => o.id === id)?.negozio;
      for (const x of DB.desideri.filter(x => x.id !== d.id && x.offerte?.some(o => o.negozio === neg && (o.spedizione == null || o.spedizione === '')))) await api('desideri/' + x.id, { method: 'PATCH', body: { offerte: x.offerte.map(o => o.negozio === neg && (o.spedizione == null || o.spedizione === '') ? { ...o, spedizione: v } : o) } });
      await reload(); render(false); }
    return;
  }
  if (e.target.dataset.voce) { const v = [...(DB.lista || [])]; v[+e.target.dataset.voce].fatto = e.target.checked; return salvaLista(v); }
  const t = e.target; if (!t.dataset.cambio && !t.dataset.pagato) return;
  const id = t.dataset.cambio || t.dataset.pagato, o = DB.ordini.find(x => x.id === id);
  const cambio = t.dataset.cambio ? +t.value : o.totale / +t.value;
  if (!(cambio > 0)) return;
  await api('ordini/' + id, { method: 'PATCH', body: { cambio_eur: +cambio.toFixed(4) } }); await reload(); render(false); toast('Cambio aggiornato');
});
function aggiornaMateriali() { const l = $('#matlista'); if (l) l.innerHTML = listaMateriali(); else render(false); }
document.addEventListener('input', e => { if (studioInput(e.target, false)) return; if (e.target.dataset.galf) return campoDisegno(e.target, false); if (e.target.dataset.impcol) { const v = e.target.value, I = imp(); applicaImp(e.target.dataset.impcol === 'accentoMio' ? { ...I, accento: 'mio', accentoMio: v } : { ...I, home: { ...I.home, colore: v } }); return; } if ('fondint' in e.target.dataset) { const sp = e.target.nextElementSibling; if (sp) sp.textContent = Math.round(e.target.value * 100) + '%'; return; } if ('volume' in e.target.dataset) { const sp = e.target.nextElementSibling; if (sp) sp.textContent = Math.round(e.target.value * 100) + '%'; return; } if (e.target.id === 'cercakit') { HK.q = e.target.value; aggiornaGriglia(); return; } if (e.target.id === 'cercamat') { CERCA_MAT = e.target.value; $('#matlista').innerHTML = listaMateriali(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
function dopoNavigazione() { $('#drawer').hidden = true; document.documentElement.classList.remove('drawer-aperto'); if (!location.hash.startsWith('#/guida/')) TAB = 'metodo'; render(); scrollTo(0, 0); }
window.addEventListener('hashchange', () => {
  if (SALTA_HASH && SALTA_HASH === location.href) { SALTA_HASH = null; aggiornaMenu(); return; }   // ho solo chiuso una scheda
  SALTA_HASH = null; dopoNavigazione();
});

// Indicatore in alto: online / offline / modifiche da sincronizzare
function aggiornaSync(st) {
  const l = $('.top .live'); if (!l) return;
  const stato = !st.online ? 'off' : st.errore ? 'err' : st.pendente || st.inCorso ? 'wait' : '';
  l.className = 'live ' + stato;
  l.innerHTML = `<i></i><span>${{ off: 'OFFLINE', err: 'ERRORE', wait: 'SINCRONIZZO' }[stato] || 'SALVATO'}</span>`;
  l.title = st.errore ? 'Non riesco a salvare nel cloud: ' + st.errore + ' (riprovo da solo)' : !st.online ? 'Senza internet: le modifiche restano qui e partono appena torni online.' : st.pendente ? 'Sto inviando le modifiche…' : 'Tutto salvato nel cloud';
}
// Un altro dispositivo ha salvato: ricarico i dati e ridisegno la pagina senza perdere il punto
let ridisegno = null;
window.addEventListener('atelier-dati', () => {
  clearTimeout(ridisegno);
  ridisegno = setTimeout(async () => {
    const attivo = document.activeElement;
    if (attivo && /INPUT|TEXTAREA|SELECT/.test(attivo.tagName) && !$('#drawer').hidden) return; // stai scrivendo in una scheda: aspetto
    await reload(); const y = scrollY;
    if (attivo?.id === 'cercakit') aggiornaGriglia(); else if (attivo?.id === 'cercamat') aggiornaMateriali(); else { render(false); scrollTo(0, y); }
  }, 250);
});
// Se l'app resta in sottofondo più di 10 minuti, quando la riapri torni alla Home
let nascostaDa = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { nascostaDa = Date.now(); return; }
  if (CARTELLA.handle) cartellaControlla({ zitto: true });
  pinterestControlla();
  if (nascostaDa && Date.now() - nascostaDa > 10 * 60e3 && !/^#\/home/.test(location.hash)) vai('#/home');
});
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
  const modo = imp().avvio;
  if (modo === 'no' || sessionStorage.getItem('boot') || (modo === 'auto' && FERMO())) return Promise.resolve();
  sessionStorage.setItem('boot', '1');
  const b = document.createElement('div'); b.className = 'boot';
  const righe = ['ATELIER SYSTEM v' + APP_VER + ' .... ONLINE', 'COLLEGAMENTO ARCHIVIO ..... OK', 'HANGAR ...................... SCANSIONE', 'GUIDA DI MONTAGGIO ........ PRONTA', 'ALL SYSTEMS NOMINAL'];
  b.innerHTML = `<div class="boot-in"><span class="boot-logo logo-tri" role="img" aria-label="Barbatos Atelier"><i class="lg1"></i><i class="lg2"></i><i class="lg3"></i></span><div class="boot-lines">${righe.map((r, i) => `<div style="--d:${.15 + i * .16}s">${r}</div>`).join('')}</div><div class="boot-bar"><i></i></div></div>`;
  document.body.append(b);
  if (modo === 'tocca') {
    // il telefono fa partire i suoni solo dopo un tocco: aspetto il tocco e accendo il reattore
    b.classList.add('tocca'); b.querySelector('.boot-in').insertAdjacentHTML('beforeend', '<div class="boot-tocca">▶ TOCCA PER ACCENDERE</div>');
    return new Promise(res => { b.onclick = () => { b.onclick = null; suona('avvio'); b.classList.add('acceso'); setTimeout(() => { b.classList.add('out'); setTimeout(() => b.remove(), 500); res(); }, FERMO() ? 0 : 650); }; });
  }
  return new Promise(res => { const fine = () => { b.classList.add('out'); setTimeout(() => b.remove(), 500); res(); }; const t = setTimeout(fine, 1500); b.onclick = () => { suona('avvio'); clearTimeout(t); fine(); }; });
}

(async () => {
  // All'apertura dell'app si parte sempre dalla Home (i link interni, es. dalla pagina fatture, restano dove puntano)
  const daQui = document.referrer && (() => { try { return new URL(document.referrer).origin === location.origin; } catch { return false; } })();
  if (!sessionStorage.getItem('aperta') && !daQui && location.hash && !/^#\/home/.test(location.hash)) history.replaceState(null, '', '#/home');
  sessionStorage.setItem('aperta', '1');
  const caricamento = reload().catch(() => null);
  await boot();
  await caricamento;
  if (!DB) { $('#app').innerHTML = '<div class="empty">Non riesco a parlare con il server. È aperta la finestra nera di avvia.bat?</div>'; return; }
  render(); aggiornaAccount(); cartellaAvvio(); setTimeout(() => pinterestControlla(), 5000);
  if (!CLOUD) api('versione').then(v => { if (v.versione !== APP_VER) avvisoRiavvio(); }).catch(avvisoRiavvio);
  else { aggiornaSync(statoRete()); window.addEventListener('atelier-sync', e => aggiornaSync(e.detail)); }
  const vista = localStorage.getItem('atelier-ver-vista');
  if (vista && vista !== APP_VER) setTimeout(() => toast(`App aggiornata alla versione ${APP_VER} · novità in Account`, true), 600);
  localStorage.setItem('atelier-ver-vista', APP_VER);
})();
