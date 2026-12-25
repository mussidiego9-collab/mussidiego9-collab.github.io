// Barbatos Atelier — Acquisti consigliati: cosa conviene comprare, perché e su quali dei tuoi kit lo useresti.
// Ogni voce sa riconoscere se ce l'hai già (dal Magazzino) e per quali kit serve (dai colori e dal materiale del kit).
// prezzo = indicativo in euro, per farti un'idea.

const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const haProdotto = (db, test) => (db.prodotti || []).find(p => p.livello !== 'finito' && test(nrm(p.codice) + ' ' + nrm(p.nome)));
const colori = (k, partiDi) => new Set(partiDi(k).map(p => p.colore));
const attivo = k => k.tipo !== 'figure' && k.stato !== 'top_coat';
const panelDaFare = k => !(k.guida?.salta || []).includes('panel');

export const PRIORITA = { essenziale: ['Essenziale', 1], utile: ['Molto utile', 2], extra: ['Extra (facoltativo)', 3] };

export const CONSIGLIATI = [
  {
    id: 'nastro-6mm', nome: 'Nastro per mascherare Tamiya 6 mm', codice: '87030', ico: 'nastro', prezzo: 3, priorita: 'essenziale',
    perche: 'È la soluzione alle sbavature dei pennarelli da colorare (i Fine Edge): copri la plastica intorno alla zona da colorare, passi il pennarello e togli il nastro dopo 10 minuti. Il bordo viene dritto e il colore non si sparge. Serve anche a proteggere occhi e sensori dal top coat.',
    ha: db => haProdotto(db, t => /87030|87031|87032|87033|masking|nastro|mascher/.test(t)),
    per: k => attivo(k) ? 'Per colorare i dettagli con i Fine Edge senza sbavare e proteggere i trasparenti dallo spray.' : null,
  },
  {
    id: 'gm01', nome: 'Gundam Marker GM01 nero, punta fine per panel lining', codice: 'GM01', ico: 'marker', col: '#161616', prezzo: 3.5, priorita: 'essenziale',
    perche: 'È un pennarello da linee, non da colorare: inchiostro sottile che entra nella linea e non copre. Con la punta fine controlli dove va, quindi sbava molto meno di quelli a colata. Il nero serve sulle parti grigie, grigio scuro e blu, dove il tuo set a colata non ha il nero.',
    ha: db => haProdotto(db, t => /\bgm-?0?1\b|\bg-?250\b|gm301/.test(t)),
    per: (k, partiDi) => { if (!attivo(k) || !panelDaFare(k)) return null; const c = colori(k, partiDi); const n = ['grigio', 'antracite', 'blu'].filter(x => c.has(x));
      return n.length ? `Ha parti ${n.map(x => ({ grigio: 'grigie', antracite: 'grigio scuro', blu: 'blu' })[x]).join(', ')}: lì il grigio non si vede, serve il nero.` : null; },
  },
  {
    id: 'gm02', nome: 'Gundam Marker GM02 grigio, punta fine per panel lining', codice: 'GM02', ico: 'marker', col: '#8C8F94', prezzo: 3.5, priorita: 'utile',
    perche: 'Il grigio a punta fine è il pennarello più usato sulle parti bianche: linee pulite e precise, ottimo per i dettagli piccoli dove il pennarello a colata (GM302) riempie troppo.',
    ha: db => haProdotto(db, t => /\bgm02\b|gm-02/.test(t)),
    per: (k, partiDi) => attivo(k) && panelDaFare(k) && colori(k, partiDi).has('bianco') ? 'Ha tanta corazza bianca: con la punta fine fai le linee piccole senza allagare.' : null,
  },
  {
    id: 'gm301', nome: 'Gundam Marker a colata GM301 nero', codice: 'GM301', ico: 'colata', col: '#161616', prezzo: 3.5, priorita: 'utile',
    perche: 'È il nero del tuo set a colata, che non ce l\'ha. Scende da solo nelle linee lunghe e profonde: veloce sulle parti grigie del frame. Si pulisce con la gomma GM300 che hai già.',
    ha: db => haProdotto(db, t => /gm301|gm-301/.test(t)),
    per: (k, partiDi) => { if (!attivo(k) || !panelDaFare(k)) return null; const c = colori(k, partiDi); return c.has('grigio') || c.has('antracite') ? 'Frame e parti grigie: il nero a colata riempie le linee lunghe in un attimo.' : null; },
  },
  {
    id: 'metallici', nome: 'Gundam Marker metallici: oro GM04 e argento GM05', codice: 'GM04 GM05', ico: 'marker', col: '#C8A04A', prezzo: 7, priorita: 'extra',
    perche: 'Per ricolorare i dettagli che nel kit sono di plastica grigia o gialla ma "dovrebbero" essere metallo: pistoni, cilindri, antenne. Non è eccessivo se lo fai solo sui pezzi piccoli (10-20 minuti); colorare interi pezzi grandi invece viene a chiazze. Usa il nastro intorno e niente top coat opaco sopra, perché spegne il metallizzato. Per un effetto cromato c\'è anche l\'argento lucido XGM02.',
    ha: db => haProdotto(db, t => /gm04|gm05|gm-04|gm-05|xgm0|marker.*\b(oro|argento|gold|silver)\b/.test(t) && !/verde/.test(t)),
    per: (k, partiDi) => { if (!attivo(k)) return null;
      if (/barbatos/i.test(k.nome)) return 'Pistoni e cilindri del Gundam Frame in argento: è il dettaglio che fa più effetto sul Barbatos.';
      return partiDi(k).some(p => /argento|pistoni|metall/i.test(p.parte)) ? 'Ha parti argento o metalliche da ritoccare.' : null; },
  },
  {
    id: 'alcol', nome: 'Alcol isopropilico (99%)', codice: 'alcol isopropilico 99', ico: 'diluente', prezzo: 6, priorita: 'utile',
    perche: 'Toglie gli errori dei pennarelli da colorare (Fine Edge e metallici), anche da secchi: un cotton fioc appena inumidito e passi solo sullo sbaglio. Funziona anche per ripulire la punta dei pennarelli sporchi. In farmacia o ferramenta.',
    ha: db => haProdotto(db, t => /isopropil|\balcol|\balcool|\bipa\b/.test(t)),
    per: k => attivo(k) ? 'Per correggere le sbavature dei pennarelli da colorare.' : null,
  },
  {
    id: 'gomma', nome: 'Gomma per Gundam Marker GM300', codice: 'GM300', ico: 'gomma', prezzo: 3, priorita: 'essenziale',
    perche: 'Cancella il panel lining fuori dalla linea senza rovinare la plastica. Si usa dopo 1-2 minuti, quando l\'inchiostro è asciutto: passa di fianco alla linea, non sopra, così non porti via il colore dentro la linea.',
    ha: db => haProdotto(db, t => /gm300|gm-300|gomma/.test(t)),
    per: k => attivo(k) && panelDaFare(k) ? 'Per pulire le linee dopo il panel lining.' : null,
  },
  {
    id: 'cotton', nome: 'Cotton fioc a punta fine', codice: 'cotton swab', ico: 'cotton', prezzo: 4, priorita: 'essenziale',
    perche: 'Con la punta stretta pulisci solo vicino alla linea. Con un po\' di liquido della GM300 per il pennarello, appena inumiditi di X-20 per il liquido Tamiya. Uno pulito ogni pochi pezzi, altrimenti spalmi lo sporco.',
    ha: db => haProdotto(db, t => /cotton|st-01|st01/.test(t)),
    per: k => attivo(k) && panelDaFare(k) ? 'Per pulire il panel lining in eccesso.' : null,
  },
];

// Le voci con i kit su cui servono (solo i tuoi kit, solo se c'è un motivo vero)
export function consigliati(db, partiDi, stato = {}) {
  return CONSIGLIATI.map(c => {
    const kit = db.kit.map(k => ({ k, motivo: c.per(k, partiDi) })).filter(x => x.motivo);
    const posseduto = c.ha(db);
    const st = stato[c.id] || (posseduto ? 'ce_l_ho' : '');
    return { ...c, kit, posseduto, stato: st };
  }).filter(c => c.kit.length || c.stato)
    .sort((a, b) => (a.stato ? 1 : 0) - (b.stato ? 1 : 0) || PRIORITA[a.priorita][1] - PRIORITA[b.priorita][1]);
}
