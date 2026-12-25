// Barbatos Atelier — Guida di montaggio: metodi, colori, step e anti-panico.
// Tutto il sapere "da modellista" sta qui, separato dall'interfaccia.
import { daCatalogo } from './catalogo.js';

// Colori dell'armatura → con cosa fare il panel lining. I codici sono quelli dei prodotti che hai (o che ti mancano).
export const COLORI = {
  bianco:      { nome: 'Bianco', hex: '#ecebe6', tamiya: '87133', marker: 'GM302', fine: 'GM01', fineMeglio: 'GM02', perche: 'Sul bianco il grigio è più morbido e realistico del nero.' },
  grigio:      { nome: 'Grigio', hex: '#8e9095', tamiya: '87131', marker: 'GM301', fine: 'GM01', perche: 'Sul grigio serve il nero per far vedere le linee.' },
  antracite:   { nome: 'Antracite', hex: '#3d3e42', tamiya: '87131', marker: null, perche: 'Su parti così scure si vede pochissimo: puoi anche saltarle.' },
  nero:        { nome: 'Nero', hex: '#1b1b1d', tamiya: null, marker: null, perche: 'Sul nero non si vedrebbe niente: salta.' },
  rosso:       { nome: 'Rosso', hex: '#b5272e', tamiya: '87140', marker: 'GM303', fine: 'GM01', fineMeglio: 'GM03', perche: 'Il marrone scuro sul rosso dà profondità senza "sporcare".' },
  blu:         { nome: 'Blu', hex: '#26489c', tamiya: '87131', marker: 'GM311', fine: 'GM01', perche: 'Nero = più contrasto. Blu a colata = effetto morbido tono su tono.' },
  giallo:      { nome: 'Giallo', hex: '#e7b824', tamiya: '87209', marker: 'GM312', fine: 'GM01', fineMeglio: 'GM03', perche: 'Il nero sul giallo è troppo duro: meglio arancio-marrone.' },
  oro:         { nome: 'Oro', hex: '#c8a04a', tamiya: '87209', marker: 'GM303', fine: 'GM01', fineMeglio: 'GM03', perche: 'Sui dorati un marrone caldo fa risaltare il metallo.' },
  oliva:       { nome: 'Grigio-brunastro', hex: '#7c7559', tamiya: '87140', marker: 'GM313', fine: 'GM01', fineMeglio: 'GM03', perche: 'I toni terrosi vogliono linee marroni o oliva.' },
  trasparente: { nome: 'Trasparente', hex: '#9fd3e6', tamiya: null, marker: null, perche: 'Le parti trasparenti restano pulite. A fine lavoro ripassa occhi e sensori con il GM-501 lucido.' },
};

// Il prodotto per le linee di una parte: null = parte da saltare. Le parti già verniciate in fabbrica si saltano sempre.
const VERNICIATA = p => /verniciat/i.test(`${p.parte || ''} ${p.nota || ''}`);
export function lineaPer(parte, metodo) {
  const c = COLORI[parte.colore] || COLORI.grigio;
  return VERNICIATA(parte) ? null : c[metodo] || null;
}
export const NOTA_VERNICIATA = 'Già verniciata in fabbrica: salta. Pennarelli, alcol e X-20 possono sciogliere la vernice.';
export const notaParte = parte => VERNICIATA(parte) ? NOTA_VERNICIATA : parte.nota || (COLORI[parte.colore] || COLORI.grigio).perche;

// Prodotti citati dalla guida: nome breve + codice del tuo prodotto che lo contiene (o "trova": come riconoscerlo dal nome).
export const PRODOTTI = {
  '87131': { nome: 'Tamiya Panel Line Black', dentro: '87131' },
  '87133': { nome: 'Tamiya Panel Line Grey', dentro: '87133' },
  '87140': { nome: 'Tamiya Panel Line Dark Brown', dentro: '87140' },
  '87209': { nome: 'Tamiya Panel Line Orange-Brown', dentro: '87209' },
  GM01: { nome: 'Gundam Marker GM01 nero (punta fine)', dentro: 'GM01', trova: /\bgm-?0?1\b|\bg-?250\b/i, compra: 'Costa circa 3-4 €.', cerca: 'Gundam Marker GM01' },
  GM301: { nome: 'Gundam Marker a colata Nero (GM301)', dentro: 'GM301', compra: 'Non è nel tuo set GMS-122: costa circa 3-4 €.', cerca: 'Gundam Marker GM301' },
  GM302: { nome: 'Marker a colata Grigio', dentro: 'GM302' },
  GM303: { nome: 'Marker a colata Marrone', dentro: 'GM303' },
  GM311: { nome: 'Marker a colata Blu', dentro: 'GM311' },
  GM312: { nome: 'Marker a colata Arancio', dentro: 'GM312' },
  GM313: { nome: 'Marker a colata Oliva', dentro: 'GM313' },
  GM300: { nome: 'Gomma per Gundam Marker', dentro: 'GM300' },
  FE_NERO: { nome: 'Fine Edge Nero (ritocchi)', dentro: 'GMS-110-NERO' },
  FE_BIANCO: { nome: 'Fine Edge Bianco (ritocchi)', dentro: 'GMS-110-BIANCO' },
  'GM-501': { nome: 'Gundam Marker Gloss Clear', dentro: 'GM-501' },
  'X-20': { nome: 'Tamiya X-20 diluente enamel', dentro: 'tam80040' },
  'ST-01': { nome: 'Cotton fioc Mr. Cotton Swab', dentro: 'GunzST01' },
  DSPIAE: { nome: 'Penna DSPIAE per panel line', dentro: 'DSP-AT-PL-PRO' },
  'B-601': { nome: 'Top coat lucido B-601', dentro: 'B-601' },
  'B-603': { nome: 'Top coat opaco B-603', dentro: 'B-603' },
  SETTER: { nome: 'Mr. Mark Setter', dentro: 'HB-GSMS232' },
  SOFTER: { nome: 'Mr. Mark Softer', dentro: 'HB-GSMS231' },
  FIT: { nome: 'Tamiya Mark Fit Strong', dentro: 'Tami87135' },
  PINZETTE: { nome: 'Pinzette Mr. Precision', dentro: 'GUN-MT-202' },
  PINZETTE_CURVE: { nome: 'Pinzette curve', dentro: 'ita50813' },
  SPUGNE: { nome: 'Spugne abrasive Obscurium', dentro: 'OBS-SPUGNE' },
  SPUGNE_GROSSE: { nome: 'Spugne DSPIAE #180-#800', trova: /spugn.*180.*800/i, cerca: 'spugne abrasive modellismo 400 600 800' },
  SPUGNE_FINI: { nome: 'Spugne DSPIAE #1000-#2500', trova: /spugn.*1000.*2500/i, cerca: 'spugne abrasive modellismo 1000 2000' },
  LIMA_VETRO: { nome: 'Lima in vetro DSPIAE Siren', trova: /siren|lima in vetro/i, cerca: 'lima vetro modellismo DSPIAE' },
  SCRIBER: { nome: 'Stedi Model Scriber 0,1 mm (chisel)', trova: /scriber|chisel/i, cerca: 'scriber modellismo 0.1 mm' },
  MOLLETTE: { nome: 'Clip DSPIAE MPC-20 per i pezzi', dentro: 'MPC-20' },
  SEGHETTO: { nome: 'Seghetto Master Tools', dentro: 'Mato09909' },
  COLLA: { nome: 'Tamiya Extra-Fluid Glue', dentro: '87236' },
  CLIP: { nome: 'GT-34 clip per tenere i pezzi', dentro: 'GunzGT034' },
  PENNELLI: { nome: 'Pennelli Gold Line', dentro: 'CCH-100265' },
  TRONCHESINA: { nome: 'Tronchesina (kit HOTUT)', dentro: 'HOTUT-33' },
  TAGLIERINO: { nome: 'Taglierino da modellismo (kit HOTUT)', dentro: 'HOTUT-33' },
  TAPPETINO: { nome: 'Tappetino da taglio (kit HOTUT)', dentro: 'HOTUT-33' },
  LIME: { nome: 'Lime e carte abrasive (kit HOTUT)', dentro: 'HOTUT-33' },
  SEPARATORE: { nome: 'Separa-pezzi giallo (kit HOTUT)', dentro: 'HOTUT-33' },
};

// Cose che hai già in casa (non si comprano nei negozi di modellismo)
export const CASA = {
  luce: 'Lampada da scrivania con luce bianca',
  scatoline: 'Scatoline o un vassoio per i pezzi piccoli',
  sapone: 'Sapone per i piatti',
  bacinella: 'Bacinella o lavandino con acqua tiepida',
  asciugamano: 'Asciugamano pulito o carta da cucina',
  ciotola: 'Ciotolina con acqua tiepida (tipo ciotola da caffè)',
  carta: 'Carta da cucina o fazzoletti',
  forbicine: 'Forbicine piccole (tipo da unghie, pulite)',
  stuzzicadenti: 'Stuzzicadenti',
  spillo: 'Spillo o ago da cucito',
  finestra: 'Finestra aperta o stanza ben aerata',
  scatolone: 'Scatolone di cartone aperto davanti (cabina spray)',
  bastoncini: 'Bastoncini da spiedino o mollette per tenere i pezzi',
  mascherina: 'Mascherina (meglio FFP2) e guanti usa e getta',
  nastro: 'Nastro di carta (da imbianchino) per coprire le parti',
  timer: 'Timer del telefono',
  manuale: 'Il manuale del kit aperto davanti',
  pennarello: 'Pennarello o post-it per segnare i runner',
  lattina_calda: 'Ciotola d\'acqua tiepida per scaldare la bomboletta',
  gomma: 'Gomma da matita bianca e morbida',
  spazzolino: 'Spazzolino da denti vecchio e morbido',
};
export const METODI = {
  fine: {
    nome: 'Pennarello a punta fine', sigla: 'GM01', icona: '✐',
    breve: 'Segui la linea con la punta, come con una penna.',
    pro: ['Il più facile da controllare: non allaga', 'Va bene anche su ABS e su kit già montati', 'Gli errori si cancellano con una gomma da matita o con la GM300'],
    contro: ['Più lento sulle linee lunghe', 'Solo su plastica nuda: mai sopra spray o vernice'],
  },
  marker: {
    nome: 'Pennarelli a colata', sigla: 'GMS-122', icona: '✎',
    breve: 'Tocchi la linea con la punta e l\'inchiostro scorre da solo.',
    pro: ['Veloce sulle linee lunghe', 'Hai cinque colori', 'Gli errori si cancellano con la gomma GM300'],
    contro: ['Se la punta è carica allaga', 'Su ABS in tensione è meglio il GM01', 'Solo su plastica nuda: mai sopra spray o vernice'],
  },
  tamiya: {
    nome: 'Liquido Tamiya Panel Line', sigla: 'Panel Line Accent', icona: '◉',
    breve: 'Appoggi il pennellino sulla linea e il liquido corre dentro da solo.',
    pro: ['Il risultato più bello e uniforme', 'Hai tutti i colori (nero, grigio, marrone, arancio)', 'L\'eccesso si toglie facilmente con X-20'],
    contro: ['È a base enamel: su ABS, snodi e pezzi in tensione può crepare la plastica', 'Va usato su pezzi staccati, meglio dopo una mano di lucido e 24 ore di attesa', 'Serve aerare la stanza'],
  },
};

// "ABS" solo se è la plastica principale (scritta per prima): molti kit in PS hanno solo gli snodi in ABS.
const ABS = k => /^\s*abs/i.test(k.materiale || daCatalogo(k)?.materiale || '');
export const giaMontato = k => ['montato', 'panel_lining', 'decal', 'top_coat'].includes(k.stato);

// Il kit segue il percorso "da smontato" finché è da montare, e ci resta fino alla fine se hai già spuntato quegli step.
export const daMontare = k => !giaMontato(k) || (k.guida?.fatti || []).some(id => /^(prep|mont)-/.test(id));

export function consiglia(k) {
  if (k.tipo === 'figure') return null;
  if (ABS(k)) return { metodo: 'fine', motivo: 'Il kit è in ABS, che col liquido Tamiya può creparsi anche giorni dopo, e il lucido sotto non basta a proteggerlo. Il GM01 lo controlli tu e su ABS è la scelta più tranquilla.' };
  if (!daMontare(k)) return { metodo: 'fine', motivo: 'Il kit è già montato: il liquido Tamiya entrerebbe negli incastri in tensione. Con il GM01 ripassi le linee senza smontare tutto. Se vuoi il Tamiya, usalo solo sulle corazze che riesci a staccare.' };
  return { metodo: 'tamiya', motivo: 'Il kit è ancora da montare: puoi fare le linee sulle corazze staccate, prima di chiuderle. È il momento giusto per il Tamiya, con il GM01 per snodi e parti in ABS. Se vuoi la strada più semplice scegli il GM01 per tutto: salti anche il lucido e il giorno di attesa.' };
}

// Tutte le fasi possibili. L'ordine vero dipende dal kit e dal metodo: lo decide fasiDi().
export const FASI = [
  { id: 'prep', nome: 'Preparazione' },
  { id: 'pezzi', nome: 'Taglio e rifinitura' },
  { id: 'incisione', nome: 'Chisel' },
  { id: 'lucido', nome: 'Lucido protettivo' },
  { id: 'panel', nome: 'Panel lining' },
  { id: 'montaggio', nome: 'Montaggio' },
  { id: 'decal', nome: 'Decal' },
  { id: 'topcoat', nome: 'Top coat' },
];

// Fasi che puoi decidere di NON fare su un kit (es. niente panel lining su un kit da esposizione veloce)
export const FASI_OPZIONALI = [
  { id: 'incisione', nome: 'Chisel', desc: 'Riaprire le linee troppo basse', conPanel: true },
  { id: 'lucido', nome: 'Lucido prima del Tamiya', desc: 'Protegge la plastica e aiuta a pulire', conPanel: true, metodo: 'tamiya' },
  { id: 'panel', nome: 'Panel lining', stato: 'panel_lining', desc: 'Ripassare le linee incise' },
  { id: 'decal', nome: 'Decal e adesivi', stato: 'decal', desc: 'Decalcomanie ad acqua e sticker' },
  { id: 'topcoat', nome: 'Top coat', stato: 'top_coat', desc: 'Spray protettivo opaco finale' },
];
// Le fasi facoltative che hanno senso per questo kit col metodo scelto
export const opzioniDi = (k, metodo) => FASI_OPZIONALI.filter(f => (!f.metodo || f.metodo === metodo) && !(f.conPanel && saltate(k).has('panel')));
export const saltate = k => new Set((k.guida?.salta || []).filter(f => FASI_OPZIONALI.some(o => o.id === f)));
// Gli stati che contano per questo kit (senza quelli delle fasi saltate; "finito" resta sempre)
export const statiDelKit = (k, STATI) => { const s = saltate(k); return STATI.filter(x => !FASI_OPZIONALI.some(o => s.has(o.id) && o.stato === x.id && x.id !== 'top_coat')); };

// I passi del kit, senza le fasi che hai scelto di saltare. Senza panel lining non servono né l'incisione né il lucido di protezione.
export function passi(k, metodo) {
  const s = saltate(k);
  if (s.has('panel')) { s.add('incisione'); s.add('lucido'); if (!daMontare(k)) s.add('prep'); }
  return tuttiIPassi(k, metodo, s).filter(p => !s.has(p.fase));
}

// Le fasi nell'ordine giusto per questo kit e questo metodo, con lo stato a cui portano.
// Da smontato le linee si fanno PRIMA di montare; su un kit già montato si parte dal pulirlo e smontare le corazze.
export function fasiDi(k, metodo) {
  const N = Object.fromEntries(FASI.map(f => [f.id, f]));
  const senzaPanel = saltate(k).has('panel');
  const ordine = daMontare(k)
    ? [['prep', 'in_montaggio'], ['pezzi', 'in_montaggio'], ['incisione', 'in_montaggio'], ['lucido', 'in_montaggio'], ['panel', 'in_montaggio'], ['montaggio', senzaPanel ? 'montato' : 'panel_lining'], ['decal', 'decal'], ['topcoat', 'top_coat']]
    : [['prep', 'montato'], ['incisione', 'montato'], ['lucido', 'montato'], ['panel', 'panel_lining'], ['decal', 'decal'], ['topcoat', 'top_coat']];
  const usate = new Set(passi(k, metodo).map(p => p.fase));
  return ordine.filter(([id]) => usate.has(id)).map(([id, stato]) => ({ ...N[id], stato }));
}

// La regola da ricordare per il metodo scelto (in cima agli step)
export const REGOLE = {
  fine: 'Con il GM01 le linee si fanno sulla plastica nuda, PRIMA di qualsiasi spray: il suo inchiostro scioglie il coating e la punta si intasa. Il top coat va dopo, a inchiostro asciutto.',
  marker: 'Con i pennarelli a colata le linee si fanno sulla plastica nuda, PRIMA di qualsiasi spray: l\'inchiostro e la gomma GM300 rovinano il coating. Il top coat va dopo, a inchiostro asciutto.',
  tamiya: 'Con il Tamiya l\'ordine è: rifinisci i pezzi, incidi se serve, lucido B-601, un giorno di attesa, Tamiya, pulizia con X-20 e solo alla fine montaggio. Il lucido riduce il rischio di crepe ma non lo azzera: su ABS, snodi e perni usa il GM01.',
};

// "Cosa vedi" → "cosa usi" → "come": che lima o spugna usare per ogni difetto
const TABELLA_LIME = [
  ['Pezzetto in rilievo dal taglio, oltre 0,5 mm', 'Tronchesina, poi taglierino', 'Taglia fette sottili con la lama quasi piatta, senza arrivare a filo in un colpo solo.'],
  ['Residuo basso, sotto 0,5 mm', 'Lima in vetro DSPIAE', 'Appoggiala piatta, passate corte e leggere. Fermati appena col dito non senti più lo scalino.'],
  ['Graffi lasciati da lima o taglierino', 'Spugna #400, poi #600, poi #800', 'Pochi secondi per grana, senza saltarne una. L\'opaco finale nasconde il resto.'],
  ['Superficie curva', 'Spugna #400-#800', 'La spugna segue la curva. La lima piatta ci farebbe una faccetta.'],
  ['Riga della fusione lungo il pezzo', 'Dorso del taglierino, poi spugna #600-#800', 'Tieni la lama in verticale e gratta piano, senza tagliare.'],
  ['Bava rialzata ai lati di una linea incisa', 'Spugna #800, poi #1000', 'Una o due passate piatte sopra la linea, poi spazzolino per svuotarla.'],
  ['Parti trasparenti o da tenere lucide', 'Spugne #1000, poi fino a #2500', 'Mai lima o grane grosse: il graffio sul trasparente resta.'],
];

function tuttiIPassi(k, metodo, salta) {
  const nuovo = daMontare(k), abs = ABS(k), enamel = metodo === 'tamiya', fine = metodo === 'fine';
  const conLucido = enamel && !salta.has('lucido');
  const terzi = /third|xunxin|in era/i.test(`${k.linea} ${k.marca}`);
  const P = [];
  // p(fase, id, titolo, testo, { come: [istruzioni in ordine], errori: [[problema, rimedio]], tabella, attrezzi, casa, tempo })
  const p = (fase, id, titolo, testo, x = {}) => P.push({ fase, id, titolo, testo, come: [], errori: [], tabella: null, attrezzi: [], casa: [], tempo: '', ...x });

  // ---------- Preparazione ----------
  if (nuovo) {
    p('prep', 'prep-postazione', 'Prepara la postazione', 'Tavolo stabile, luce forte e un posto per ogni pezzo: metà degli errori nasce da qui.', {
      come: ['Metti il tappetino da taglio sul tavolo.', 'Punta la lampada di lato: la luce radente fa vedere graffi e residui.', 'Prepara una scatolina per ogni parte del corpo: testa, busto, braccia, gambe, zaino, armi.'],
      attrezzi: ['TAPPETINO'], casa: ['luce', 'scatoline'], tempo: '10 min' });
    p('prep', 'prep-runner', 'Controlla i runner col manuale', 'I runner sono i telai di plastica con i pezzi attaccati, ognuno con una lettera.', {
      come: ['Confronta le lettere con la lista all\'inizio del manuale: se manca un runner, scrivi subito al negozio.', 'Cerca sul runner o nel manuale la sigla della plastica: PS o ABS.', 'Segna con un post-it i runner in ABS: su quei pezzi il liquido Tamiya non va mai.'],
      errori: [['Non trovo la sigla della plastica', 'Nel dubbio tratta come ABS snodi, perni e telaio interno, e lì usa solo il pennarello.']],
      casa: ['manuale', 'pennarello'], tempo: '10 min' });
    if (terzi) p('prep', 'prep-lavaggio', 'Lava i runner (kit third-party)', 'I kit third-party possono avere un velo d\'olio dello stampo che fa scivolare via inchiostro e spray.', {
      come: ['Riempi la bacinella con acqua tiepida, non calda, e un goccio di sapone per piatti.', 'Passa lo spazzolino morbido sui runner e sciacqua.', 'Lasciali asciugare in piedi finché non resta acqua negli angoli.'],
      errori: [['Un pezzetto si è staccato nel lavandino', 'Lava sempre dentro la bacinella e filtra l\'acqua con un colino prima di buttarla.']],
      casa: ['bacinella', 'sapone', 'spazzolino', 'asciugamano'], tempo: '30 min + asciugatura' });

    // ---------- Taglio e rifinitura ----------
    p('pezzi', 'mont-sottogruppi', 'Dividi i pezzi: telaio e corazze', 'Le linee si ripassano sulle corazze da staccate. Il telaio e gli snodi seguono una strada più semplice.', {
      come: ['Scegli una parte del corpo e lavora solo su quella, per esempio un braccio.', 'Sul manuale segna quali pezzi sono corazze esterne (si vedono) e quali telaio o snodi (restano dentro).', 'Metti le corazze in una scatolina con un\'etichetta col numero del pezzo.'],
      errori: [['Ho tagliato tutto e non so più che pezzo è', 'Confronta la forma con il disegno dei runner nel manuale. Dalla prossima volta taglia una sezione alla volta.']],
      casa: ['manuale', 'scatoline', 'pennarello'] });
    p('pezzi', 'mont-taglio', 'Taglia i pezzi in due tempi', 'Il punto che unisce il pezzo al runner si chiama gate. Due tagli stressano la plastica molto meno di uno.', {
      come: ['Primo taglio lontano dal pezzo, a 2-3 mm, per liberarlo dal runner.', 'Secondo taglio con la parte piatta della tronchesina verso il pezzo, lasciando circa mezzo millimetro.', 'Il mezzo millimetro che resta lo togli nel prossimo step.'],
      errori: [['È rimasto un segno bianco', 'La plastica si è stirata. Passa la spugna #600 e poi #800: di solito si riduce molto e l\'opaco finale lo copre.'], ['Ho tagliato dentro il pezzo', 'Se il buco è piccolo leviga intorno. Se è profondo serve dello stucco per modellismo.']],
      attrezzi: ['TRONCHESINA'], casa: ['scatoline'] });
    p('pezzi', 'mont-rifinitura', 'Togli residui e sbavature', 'Guarda che difetto hai e scegli l\'attrezzo dalla tabella. Si va sempre dalla grana grossa (numero basso) a quella fine (numero alto).', {
      tabella: TABELLA_LIME,
      errori: [['Ho levigato troppo e lo spigolo è tondo', 'Non si torna indietro: fermati lì. La prossima volta appoggia la lima piatta e controlla col dito ogni 3-4 passate.'], ['Restano graffi visibili', 'Hai saltato una grana. Torna alla #400 e risali: #600, #800.'], ['Ho cancellato una linea incisa', 'La riapri nella fase Chisel con lo scriber.']],
      attrezzi: ['TAGLIERINO', 'LIMA_VETRO', 'SPUGNE_GROSSE', 'SPUGNE_FINI'] });
    p('pezzi', 'mont-gruppi', 'Prova a secco gli incastri', 'Un incastro troppo stretto tiene la plastica in tensione, ed è lì che si formano le crepe.', {
      come: ['Unisci le corazze senza spingerle fino in fondo e controlla che combacino.', 'Se un perno è durissimo, accorcialo di mezzo millimetro o smussa la punta.', 'Riapri tutto con il separa-pezzi.'],
      errori: [['Non riesco più ad aprirli', 'Infila il separa-pezzi nella fessura e fai leva poco alla volta lungo tutto il bordo, mai in un punto solo.']],
      attrezzi: ['SEPARATORE', 'TRONCHESINA', 'TAGLIERINO'] });
  } else {
    p('prep', 'pl-pulisci', 'Spolvera e sgrassa il kit', 'Polvere e ditate fanno saltare l\'inchiostro.', {
      come: ['Passa un pennello morbido asciutto su tutto il kit.', 'Sulle corazze che lavorerai passa un cotton fioc appena umido d\'acqua e lascia asciugare.'],
      attrezzi: ['PENNELLI', 'ST-01'], tempo: '10 min' });
    p('prep', 'pl-smonta', enamel ? 'Stacca le corazze (obbligatorio col Tamiya)' : 'Stacca le corazze che vengono via facilmente', enamel ? 'Su un kit montato il liquido entra negli incastri in tensione e può creparli anche giorni dopo.' : 'Da staccate arrivi meglio alle linee. Con il pennarello però puoi lavorare anche sul kit montato.', {
      come: ['Apri con il separa-pezzi, facendo leva poco alla volta.', 'Metti ogni gruppo nella sua scatolina.', enamel ? 'Quello che non si stacca lo ripassi col GM01, non col Tamiya.' : 'Se una corazza oppone resistenza lasciala dov\'è.'],
      errori: [['Un perno si è spezzato', 'Su plastica PS incollalo con la Tamiya Extra Fluid e aspetta 24 ore. Su ABS serve la colla cianoacrilica.']],
      attrezzi: ['SEPARATORE', 'PINZETTE'], casa: ['scatoline'] });
  }

  // ---------- Chisel ----------
  p('incisione', 'inc-decidi', 'Decidi quali linee riaprire', 'Il chisel (o scriber) è una punta che incide la plastica. Serve solo dove la linea è troppo bassa per tenere l\'inchiostro. È una fase facoltativa.', {
    come: ['Guarda il pezzo con la luce di lato: se la linea fa un\'ombra netta va bene così.', 'Segna con una matita quelle quasi piatte o cancellate dalla levigatura.', 'Se non ne trovi, spunta questi step e vai avanti, oppure togli la fase dalla scheda Metodo.'],
    errori: [['Voglio incidere linee nuove inventate da me', 'Aspetta: servono nastro guida e molta pratica. Per ora approfondisci solo quelle che esistono già.']],
    casa: ['luce'] });
  p('incisione', 'inc-prova', 'Allenati su un pezzo di runner', 'Un\'incisione non si cancella: dieci minuti di prova valgono un kit.', {
    come: ['Incidi una riga su un runner avanzato tirando la punta verso di te.', 'Ripeti finché ottieni una riga dritta con 3-5 passate leggere.'],
    errori: [['La punta salta', 'Stai premendo troppo. La prima passata deve quasi solo accarezzare la plastica.']],
    attrezzi: ['SCRIBER'], tempo: '10 min' });
  p('incisione', 'inc-incidi', 'Approfondisci le linee', 'Si passa dentro la linea che c\'è già, prima di qualsiasi spray o inchiostro.', {
    come: ['Appoggia il pezzo sul tappetino e tienilo fermo, con le dita mai davanti alla punta.', 'Metti la punta nella linea e tirala verso di te, quasi dritta, senza spingerla di lato.', 'Fai 2-3 passate leggerissime, poi controlla con la luce di lato prima di farne altre.', 'Fermati poco prima dell\'angolo, gira il pezzo e arrivaci dall\'altra parte.'],
    errori: [['La punta è scappata e ha graffiato il pezzo', 'Graffio leggero: spugna #600, #800, #1000. Graffio profondo: stucco, asciugatura completa, levigatura e poi rifai la linea.'], ['La linea è diventata troppo larga', 'Hai spinto di lato. Non allargare le altre per pareggiare: dopo il panel lining si nota poco.'], ['La punta da 0,1 mm si è rotta', 'È molto sottile: non fare leva e non farla cadere. Rimetti il cappuccio subito dopo l\'uso.']],
    attrezzi: ['SCRIBER', 'TAPPETINO'], casa: ['luce'] });
  p('incisione', 'inc-bave', 'Togli la bava e i trucioli', 'Lo scriber solleva un bordino ai lati della linea. Se resta, l\'inchiostro ci si aggrappa e la linea viene sporca.', {
    come: ['Passa la spugna #800 piatta sopra la linea, una o due volte.', 'Ripeti con la #1000.', 'Svuota la linea con lo spazzolino asciutto, senza soffiarci sopra.'],
    errori: [['La linea è sparita di nuovo', 'Hai levigato troppo: una passata leggera di scriber e poi solo la #1000.'], ['L\'inchiostro si ferma a metà linea', 'C\'è un truciolo dentro: spazzolino, oppure una passata a vuoto con la punta.']],
    attrezzi: ['SPUGNE_GROSSE', 'SPUGNE_FINI'], casa: ['spazzolino'] });

  // ---------- Lucido prima del Tamiya ----------
  if (enamel) {
    p('lucido', 'luc-lava', 'Lava via la polvere', 'Lo spray blocca per sempre polvere e ditate sul pezzo.', {
      come: ['Lava le corazze in acqua tiepida con una goccia di sapone.', 'Sciacqua e asciuga bene, soprattutto dentro le linee.', 'Da qui in poi tocca i pezzi solo dal lato interno.'],
      casa: ['bacinella', 'sapone', 'spazzolino', 'asciugamano'], tempo: '15 min + asciugatura' });
    p('lucido', 'luc-abs', 'Metti da parte quello che non va spruzzato', 'Perni, fori e snodi devono restare nudi: lo spray li ingrossa e gli incastri diventano duri.', {
      come: ['Togli dal gruppo snodi, telaio, pezzi in ABS e parti trasparenti.', 'Fissa ogni corazza a una clip prendendola dal lato interno.', 'Copri con un pezzetto di nastro i perni che si vedono dal lato da spruzzare.'],
      attrezzi: ['MOLLETTE', 'CLIP'], casa: ['nastro'] });
    p('lucido', 'luc-spray', 'Spruzza il lucido B-601', 'Il lucido fa scorrere meglio il Tamiya, rende facile la pulizia e tiene il solvente più lontano dalla plastica.', {
      come: ['All\'aperto o con la finestra spalancata, 18-25 °C e niente umidità. Mascherina e guanti.', 'Agita la bomboletta 2 minuti e prova sul cartone.', 'Da 20-25 cm, inizia e finisci di spruzzare fuori dal pezzo.', 'Due passate leggere, con 10-15 minuti tra una e l\'altra. Le linee non devono riempirsi.'],
      errori: [['Ho riempito le linee di lucido', 'Troppo spray da troppo vicino. Quando è asciutto, una passata leggera di scriber riapre la linea.'], ['La superficie è ruvida come carta vetrata', 'Eri troppo lontano e lo spray è arrivato secco. Leviga con la #2000 e ridai una mano leggera.'], ['Ho usato l\'opaco per sbaglio', 'Non passare il Tamiya sull\'opaco: macchia tutto e non si pulisce. Dai prima una mano di lucido sopra.']],
      attrezzi: ['B-601', 'MOLLETTE'], casa: ['scatolone', 'mascherina', 'finestra'], tempo: '45 min' });
    p('lucido', 'luc-attesa', 'Aspetta un giorno intero', 'Il B-601 è a base d\'acqua: da fresco l\'X-20 lo può sciogliere. Asciutto al tatto non vuol dire pronto.', {
      come: ['Lascia i pezzi 24 ore al riparo dalla polvere.', 'Prova l\'X-20 con un cotton fioc in un punto nascosto: se il lucido diventa appiccicoso aspetta un altro giorno.'],
      errori: [['Sono rimaste le impronte delle dita', 'Non era asciutto. Aspetta 24 ore, leviga piano con la #2000 e ridai una mano leggera.']],
      attrezzi: ['X-20', 'ST-01'], casa: ['scatolone', 'timer'], tempo: '24 h' });
  }

  // ---------- Panel lining ----------
  if (enamel) {
    p('panel', 'pl-aria', 'Arieggia e prepara', conLucido ? 'I pezzi sono staccati, lucidi e asciutti da un giorno: è il momento giusto.' : 'Hai scelto di non dare il lucido: sulla plastica PS nuda si può fare, ma con pochissimo liquido.', {
      come: ['Apri la finestra e tieni lontane fiamme e sigarette: è un solvente.', 'Agita la boccetta per un minuto: il colore si deposita sul fondo.', 'Metti carta da cucina sotto ai pezzi.', 'Apri la scheda Colori e prepara una boccetta alla volta.'],
      casa: ['finestra', 'carta'], tempo: '5 min' });
    p('panel', 'pl-stesura', 'Tocca la linea con il pennellino', 'Il liquido corre da solo dentro la linea. Tu devi solo toccarla.', {
      come: ['Scarica il pennellino sul bordo della boccetta: non deve gocciolare.', 'Tocca la linea in un punto, meglio in un angolo, e guarda il liquido correre.', 'Se si ferma, tocca di nuovo dove è arrivato.', 'Per linee corte e dettagli usa la penna DSPIAE, che ne rilascia meno.'],
      errori: [['Si è allargata una macchia', 'Lasciala stare: si toglie nella pulizia. Se provi subito col dito la spalmi.'], ['Il liquido non corre', 'La linea è troppo bassa o piena di polvere. Puliscila; se è bassa ripassala col GM01, ma solo dove la plastica è nuda.'], ['È finito su un perno o in un incastro', 'Asciuga subito con la carta e non montare il pezzo fino al giorno dopo.']],
      attrezzi: ['87133', 'DSPIAE', 'PINZETTE'], casa: ['carta'] });
    p('panel', 'pl-attesa', 'Aspetta 15-20 minuti', 'Se pulisci da bagnato svuoti anche la linea.', {
      come: ['Metti un timer e intanto passa al pezzo successivo.', 'È pronto quando le macchie fuori dalla linea sono diventate opache.'],
      casa: ['timer'], tempo: '15-20 min' });
    p('panel', 'pl-pulizia', 'Pulisci l\'eccesso con l\'X-20', 'Si passa di traverso alla linea, così la punta ci scivola sopra senza svuotarla.', {
      come: ['Bagna appena il cotton fioc nell\'X-20 e strizzalo sulla carta: deve sembrare quasi asciutto.', 'Fai passate corte, di traverso alla linea, senza premere.', 'Ruota il cotton fioc a ogni passata e cambialo quando è sporco.'],
      errori: [['Ho svuotato la linea', 'Cotton fioc troppo bagnato, oppure passato lungo la linea. Ritocca la linea e aspetta altri 15 minuti.'], ['Il lucido è diventato appiccicoso o opaco', 'Troppo X-20 o lucido ancora fresco. Fermati, aspetta 24 ore e ridai una mano leggera di B-601.'], ['Ho usato la gomma GM300 o l\'alcol', 'Su un pezzo già spruzzato non usarli: sciolgono il coating. Qui si pulisce solo con l\'X-20.']],
      attrezzi: ['X-20', 'ST-01'], casa: ['carta'] });
    p('panel', 'pl-abs', 'Snodi e parti in ABS: usa il GM01', 'Sui pezzi in ABS e sul telaio che hai messo da parte il Tamiya non va mai, nemmeno sopra il lucido.', {
      come: ['Lavora sulla plastica nuda, senza spray.', 'Segui la linea con la punta del GM01, senza premere.', 'Cancella le sbavature con una gomma da matita o con la gomma GM300.'],
      attrezzi: ['GM01', 'GM300'] });
    p('panel', 'pl-asciuga', 'Lascia evaporare il solvente', 'Un pezzo montato mentre il solvente è ancora dentro può creparsi.', {
      come: ['Aspetta una notte prima di montare.', 'Aspetta almeno 24 ore prima di decal e top coat.'],
      errori: [['Ho montato subito e ora c\'è una crepa', 'Guarda la scheda Anti-panico alla voce sulla crepa.']],
      casa: ['timer'], tempo: '12-24 h' });
  } else {
    const penna = fine ? 'GM01' : 'GM302';
    p('panel', 'pl-prova', 'Fai una prova', fine ? 'Il GM01 ha la punta sottile: la linea la guidi tu, come con una penna.' : 'Il pennarello a colata scarica molto inchiostro: va domato prima di toccare il kit.', {
      come: [...(nuovo ? ['Togli la polvere della levigatura con lo spazzolino o lavando i pezzi: intasa la punta.'] : []), 'Controlla che il pezzo non sia già stato spruzzato: si lavora solo su plastica nuda.', fine ? 'Traccia qualche riga su un foglio finché il nero è pieno.' : 'Premi la punta su un foglio finché esce l\'inchiostro, poi scaricala finché la goccia è piccola.', 'Prova su un pezzo di runner avanzato.', 'Apri la scheda Colori per vedere cosa usare su ogni parte.'],
      attrezzi: [penna], casa: ['carta'], tempo: '5 min' });
    p('panel', 'pl-stesura', fine ? 'Segui la linea con la punta' : 'Tocca la linea e lascia scorrere', fine ? 'La scanalatura fa da binario: non devi premere.' : 'L\'inchiostro scorre da solo lungo la scanalatura.', fine ? {
      come: ['Appoggia la punta dentro la linea, un po\' inclinata.', 'Tira verso di te con tratti corti, senza premere.', 'Fai una linea o due, poi pulisci: l\'inchiostro asciuga in fretta.', 'Sul bianco basta un tratto solo: il nero stacca già molto.'],
      errori: [['La linea è più larga della scanalatura', 'Stai premendo o la punta è rovinata. Tratto leggero, poi gomma sui due bordi.'], ['La punta non entra nella linea', 'La linea è troppo stretta o troppo bassa: ripassala con lo scriber, togli la bava e riprova.'], ['Il pennarello non scrive più', 'La punta è sporca di polvere o vernice. Puliscila tracciando su carta e non usarlo su parti verniciate.']],
      attrezzi: ['GM01', 'PINZETTE'] } : {
      come: ['Tocca la linea in un punto solo e lascia correre l\'inchiostro.', 'Se si ferma, tocca di nuovo dove è arrivato.', 'Lavora un pezzo e un colore alla volta.', 'Su linee corte e dettagli passa al GM01, che controlli meglio.'],
      errori: [['Ha allagato tutto', 'Punta troppo carica: scaricala sul foglio prima di ogni pezzo. Se ti succede spesso passa al metodo GM01.'], ['L\'inchiostro è finito in un incastro', 'Assorbilo subito con la carta: su ABS in tensione può crepare.']],
      attrezzi: ['GM302', 'GM303', 'GM01', 'PINZETTE'] });
    p('panel', 'pl-pulizia', 'Pulisci le sbavature', fine ? 'Con il GM01 conviene pulire presto: più passa il tempo, più l\'inchiostro indurisce.' : 'Aspetta 1-2 minuti, finché l\'inchiostro fuori dalla linea è opaco.', {
      come: [fine ? 'Dopo circa un minuto passa una gomma da matita morbida, di traverso alla linea.' : 'Passa la gomma GM300 solo sulla sbavatura, di traverso alla linea.', fine ? 'Se resta un alone metti un po\' di liquido della GM300 su un cotton fioc, scaricalo sulla carta e tampona.' : 'Per i punti stretti metti il liquido della GM300 su un cotton fioc, scaricalo sulla carta e tampona.', 'Pulisci di fianco alla linea, non dentro.'],
      errori: [['Ho tolto anche la linea', 'Cotton fioc troppo bagnato o passato lungo la linea. Ripassala e pulisci solo i bordi.'], ['È rimasto un alone grigio', 'Il cotton fioc era già sporco: prendine uno pulito e tampona invece di strofinare.'], ['La superficie è diventata opaca o appiccicosa', 'Lì c\'era vernice o coating: la gomma GM300 li scioglie. Fermati e lascia asciugare.']],
      attrezzi: ['GM300', 'ST-01'], casa: ['gomma', 'carta'] });
    p('panel', 'pl-asciuga', 'Lascia asciugare', 'L\'inchiostro sembra asciutto subito, ma lo spray può scioglierlo di nuovo.', {
      come: [nuovo ? 'Aspetta almeno un\'ora prima di montare.' : 'Aspetta almeno un\'ora prima di maneggiare il kit.', 'Aspetta 24 ore prima di qualsiasi spray.'],
      casa: ['timer'], tempo: '1-24 h' });
  }
  p('panel', 'pl-ritocchi', 'Ritocchi di colore (facoltativo)', 'I Fine Edge sono vernice: servono a colorare sensori e prese d\'aria, non le linee.', {
    come: ['Agita, scarica la punta su un foglio finché esce poco colore.', 'Copri intorno con il nastro.', 'Due mani sottili a 10 minuti di distanza, poi togli il nastro.'],
    errori: [['Il colore ha sbavato', conLucido ? 'Sul pezzo già spruzzato l\'alcol rovina il lucido: lascia asciugare e coprilo con il colore giusto.' : 'Cotton fioc appena inumidito di alcol isopropilico, solo sull\'errore e lontano dalle linee.']],
    attrezzi: ['FE_NERO', 'FE_BIANCO'], casa: ['nastro'] });

  // ---------- Montaggio ----------
  if (nuovo) {
    const linee = salta.has('panel') ? '' : ' Le linee sono già fatte.';
    p('montaggio', 'mont-frame', 'Monta il telaio', `Segui il manuale nell'ordine delle pagine, senza colla.${linee}`, {
      come: ['Rifinisci anche i pezzi del telaio: basta togliere il residuo di taglio.', 'Monta una parte del corpo alla volta.', 'Muovi ogni snodo appena montato: è il momento di scoprire se è al contrario.'],
      errori: [['Un pezzo non entra', 'Non forzare. Controlla numero e verso sul manuale, poi cerca un residuo sul perno.']],
      attrezzi: ['TRONCHESINA', 'PINZETTE'], casa: ['manuale'] });
    p('montaggio', 'pl-chiudi', 'Chiudi le corazze', 'È il momento in cui i pezzi finiti si graffiano più facilmente.', {
      come: ['Lavati e asciuga le mani.', 'Prima metti dentro quello che non potrai più aggiungere: parti trasparenti e adesivi interni.', 'Premi in modo uniforme con i pollici, mai con le pinze.'],
      errori: [['Ho strisciato una linea', 'Ripassala nello stesso modo in cui l\'hai fatta: pennarello su plastica nuda, Tamiya su plastica lucidata.'], ['La plastica è sbiancata premendo', 'L\'incastro è troppo stretto. Riapri e accorcia il perno di mezzo millimetro.']],
      attrezzi: ['SEPARATORE'], casa: ['manuale'] });
  }

  // Decal e top coat: testo unico, attrezzi, tempo e cose di casa
  const add = (fase, id, titolo, testo, attrezzi = [], tempo = '', casa = []) => p(fase, id, titolo, testo, { attrezzi, tempo, casa });

  // Decal ad acqua
  add('decal', 'dec-tipo', 'Capisci che decal hai',
    'Guarda il foglio delle decal: se sono adesivi (si staccano come uno sticker) salta allo step "Adesivi". Se sono decal ad acqua (foglio di carta lucida, con scritto "water slide" o istruzioni con l\'acqua) segui gli step qui sotto. Nel manuale c\'è lo schema con il numero di ogni decal e dove va.',
    [], '5 min', ['manuale']);
  if (!conLucido) add('decal', 'dec-lucido', 'Una mano di lucido prima',
    (enamel ? '' : 'Prima controlla che il pennarello sia asciutto da 24 ore, e fai la prima passata come una nebbia: lo spray può sciogliere le linee. ') + 'Le decal ad acqua su plastica opaca lasciano un alone argentato. Una passata leggera di B-601 lucido rende la superficie liscia e la decal "sparisce". Segui le regole dello spray della fase Top coat (fuori, a 20-25 cm, passate leggere). Aspetta 1 ora.',
    ['B-601', 'CLIP'], '1 h', ['scatolone', 'mascherina', 'bastoncini']);
  add('decal', 'dec-prepara', 'Prepara il tavolo delle decal',
    'Ti servono: una ciotolina con acqua tiepida, un foglio di carta da cucina piegato, le forbicine o il taglierino, le pinzette, qualche cotton fioc e il Mark Setter. Lavora su un pezzo alla volta.',
    ['PINZETTE', 'ST-01', 'SETTER'], '5 min', ['ciotola', 'carta', 'forbicine']);
  add('decal', 'dec-ritaglia', 'Ritaglia la decal',
    'Ritaglia la decal stando il più vicino possibile al disegno: la pellicola trasparente intorno si vede. Le forbicine vanno bene per le forme semplici, il taglierino sul tappetino per quelle piccole.',
    ['TAGLIERINO', 'TAPPETINO'], '', ['forbicine']);
  add('decal', 'dec-acqua', 'In acqua 10-20 secondi',
    'Prendi la decal con le pinzette e immergila nella ciotolina. Dopo 10-20 secondi toglila e appoggiala sulla carta da cucina. Aspetta 30-60 secondi: quando la decal scivola sul foglio se la spingi piano, è pronta.',
    ['PINZETTE'], '1 min', ['ciotola', 'carta']);
  add('decal', 'dec-setter', 'Mark Setter sul punto',
    'Con il pennellino del tappo metti una goccia di Mark Setter nel punto del pezzo dove andrà la decal. Il Setter fa attaccare meglio la decal.',
    ['SETTER']);
  add('decal', 'dec-posiziona', 'Fai scivolare e posiziona',
    'Avvicina il foglio al pezzo e fai scivolare la decal dal foglio al pezzo con la punta delle pinzette o con un cotton fioc bagnato. Sistemala spostandola piano: finché è bagnata si muove. Se si gira o si piega, una goccia d\'acqua e la stendi con lo stuzzicadenti.',
    ['PINZETTE', 'ST-01'], '', ['stuzzicadenti']);
  add('decal', 'dec-tampona', 'Tampona l\'acqua',
    'Con un cotton fioc asciutto premi delicatamente dal centro verso i bordi: così esce l\'acqua e le bolle d\'aria. Rotola il cotton fioc, non strofinarlo.',
    ['ST-01']);
  add('decal', 'dec-softer', 'Mark Softer sulle curve e incisioni',
    'Se la decal è su una superficie curva o sopra una linea incisa, passa un velo di Mark Softer sopra. All\'inizio si raggrinzisce: è normale, NON toccarla! Asciugando si distende e "si stampa" sulla plastica. Per le curve molto difficili usa il Mark Fit Strong al posto del Softer (mai tutti e due insieme).',
    ['SOFTER', 'FIT'], '10 min');
  add('decal', 'dec-asciuga', 'Lascia asciugare una notte',
    'Le decal devono essere completamente asciutte prima del top coat. Poi passa un cotton fioc appena umido d\'acqua per togliere eventuali residui di colla lucidi intorno.',
    ['ST-01'], '12-24 h', ['timer']);
  add('decal', 'dec-adesivi', 'Adesivi (se il kit li ha)',
    'Staccali con la punta del taglierino o le pinzette, appoggiali e premi dal centro verso i bordi con un cotton fioc. Il top coat opaco li fa sembrare meno "plasticosi".',
    ['TAGLIERINO', 'PINZETTE', 'ST-01']);

  // Top coat
  add('topcoat', 'tc-maschera', 'Proteggi le parti trasparenti',
    'Togli occhi, sensori e parti trasparenti, oppure coprili con un pezzetto di nastro di carta: l\'opaco le renderebbe lattiginose. Smonta il kit in pezzi grandi (braccia, gambe, busto) così lo spray arriva dappertutto.',
    ['PINZETTE', 'SEPARATORE'], '15 min', ['nastro', 'scatoline']);
  add('topcoat', 'tc-supporti', 'Prepara supporti e cabina',
    'Infila ogni pezzo su una clip GT-34 o su uno stecchino da spiedino, così lo tieni senza toccarlo. Apri uno scatolone davanti a te come "cabina": lo spray non si sparge in giro.',
    ['CLIP'], '10 min', ['bastoncini', 'scatolone']);
  add('topcoat', 'tc-giornata', 'Scegli il posto e il giorno giusti',
    'All\'aperto (balcone) o con la finestra spalancata, tra 18 e 25 °C, niente pioggia o umidità alta: con l\'umidità l\'opaco diventa bianco. Mascherina e guanti, sempre.',
    [], '', ['finestra', 'mascherina']);
  add('topcoat', 'tc-bomboletta', 'Prepara la bomboletta',
    'Se fa freddo, tieni la bomboletta 5 minuti in una ciotola d\'acqua tiepida (non calda!): spruzza più fine. Agitala per 2 minuti: devi sentire la pallina che batte. Fai una spruzzata di prova sul cartone.',
    ['B-603'], '5 min', ['lattina_calda']);
  add('topcoat', 'tc-passate', 'Tre passate leggere',
    'Tieni la bomboletta a 20-25 cm. Inizia a spruzzare FUORI dal pezzo, passaci sopra con un movimento continuo e finisci fuori dal pezzo: mai fermarsi sopra. Gira il pezzo e ripeti. 3 passate leggere, 10-15 minuti tra una e l\'altra. ' + (!enamel ? 'Coi pennarelli la prima passata deve essere velocissima, quasi una nebbia: così l\'inchiostro non si muove.' : ''),
    ['B-603', 'CLIP'], '45 min', ['timer']);
  add('topcoat', 'tc-asciuga', 'Asciugatura completa', 'Asciutto al tatto in 30 minuti, ma lascia riposare i pezzi 24 ore prima di rimontarli. Mettili in un posto senza polvere (anche dentro lo scatolone chiuso).', [], '24 h', ['scatolone']);
  add('topcoat', 'tc-sensori', 'Occhi e sensori lucidi',
    'Rimonta tutto e le parti trasparenti. Ripassa occhi e sensori con il GM-501 Gloss Clear: il contrasto lucido/opaco fa sembrare il kit "vivo". Hai finito!',
    ['GM-501'], '10 min');
  return P;
}

export const ANTIPANICO = [
  { id: 'chisel-scappato', per: ['fine', 'marker', 'tamiya'], titolo: 'Il chisel è scappato e ha graffiato', soluzione: 'Graffio leggero: spugna #600, #800 e #1000 finché non lo senti col dito. Graffio profondo: serve dello stucco per modellismo, poi levigatura e linea da rifare. Dopo una riparazione non usare il Tamiya in quel punto senza lucido.', attrezzi: ['SPUGNE_GROSSE', 'SPUGNE_FINI', 'SCRIBER'] },
  { id: 'lucido-appiccicoso', per: ['tamiya'], titolo: 'L\'X-20 ha rovinato il lucido', soluzione: 'Il lucido era ancora fresco o il cotton fioc troppo bagnato. Non strofinare. Aspetta 24 ore, leviga piano con la #2000 se è ruvido e ridai una mano leggera di B-601.', attrezzi: ['SPUGNE_FINI', 'B-601'] },
  { id: 'pennarello-su-coating', per: ['fine', 'marker', 'tamiya'], titolo: 'Ho usato il pennarello sopra lo spray', soluzione: 'L\'inchiostro scioglie il coating e può lasciare un alone che non viene via. Non usare gomma GM300 né alcol. Lascia asciugare 24 ore: se l\'alone si vede, levigalo con la #1000 e ridai lo spray.', attrezzi: ['SPUGNE_FINI', 'B-601'] },
  { id: 'marker-fuori', per: ['fine', 'marker'], titolo: 'Il pennarello è uscito dalla linea', soluzione: 'Con il GM01 basta spesso una gomma da matita morbida, meglio entro pochi minuti. Se resta un alone, un po\' di liquido della GM300 su un cotton fioc scaricato sulla carta, e tampona. Vale solo su plastica nuda.', attrezzi: ['GM300', 'ST-01'] },
  { id: 'liquido-ovunque', per: ['tamiya'], titolo: 'Il liquido Tamiya si è sparso ovunque', soluzione: 'Aspetta 15-20 minuti che si asciughi, poi cotton fioc appena inumidito di X-20 e strizzato, di traverso alla linea. Mai strofinare forte e mai inzuppare il pezzo.', attrezzi: ['X-20', 'ST-01'] },
  { id: 'crepa-abs', per: ['tamiya'], titolo: 'Un pezzo in ABS si è crepato', soluzione: 'Fermati e asciuga subito il liquido. Non usare più enamel su quel pezzo. Per incollarlo serve una colla cianoacrilica (tipo Attak) a punta fine: la colla Tamiya per polistirolo sull\'ABS tiene poco.', attrezzi: [] },
  { id: 'segni-bianchi', per: ['fine', 'marker', 'tamiya'], titolo: 'Segni bianchi dove ho tagliato', soluzione: 'Passa la spugna #600 e poi la #800 con leggerezza. Il top coat opaco alla fine li nasconde quasi del tutto.', attrezzi: ['SPUGNE_GROSSE', 'B-603'] },
  { id: 'opaco-bianco', per: ['fine', 'marker', 'tamiya'], titolo: 'Il top coat è diventato bianco o lattiginoso', soluzione: 'È colpa dell\'umidità. Lascia asciugare bene e rispruzza una passata leggera in una giornata asciutta: spesso il bianco sparisce.', attrezzi: ['B-603'] },
  { id: 'colature', per: ['fine', 'marker', 'tamiya'], titolo: 'Il top coat ha fatto colature', soluzione: 'Eri troppo vicino. Non toccare! Lascia asciugare 24 ore, leviga la goccia con la spugna più fine e ridai una passata leggera.', attrezzi: ['SPUGNE_GROSSE', 'B-603'] },
  { id: 'marker-sbava-topcoat', per: ['fine', 'marker'], titolo: 'Il top coat ha fatto sbavare i pennarelli', soluzione: 'La prima passata era troppo carica. Lascia asciugare 24 ore e continua solo con nebbie leggere. Non ripassare il pennarello sopra lo spray: lo scioglie e la punta si intasa.', attrezzi: ['B-603'] },
  { id: 'decal-argentata', per: ['fine', 'marker', 'tamiya'], titolo: 'La decal ha un alone argentato', soluzione: 'C\'è aria sotto. Bucala con la punta di uno spillo, metti un velo di Mark Softer e tampona. Ricorda la mano di lucido prima delle decal.', attrezzi: ['SOFTER', 'B-601'] },
  { id: 'decal-storta', per: ['fine', 'marker', 'tamiya'], titolo: 'La decal si è messa storta', soluzione: 'Se è ancora bagnata, una goccia d\'acqua o di Setter e la sposti con le pinzette. Se è asciutta, un velo di Setter la riammorbidisce.', attrezzi: ['SETTER', 'PINZETTE'] },
  { id: 'pezzo-perso', per: ['fine', 'marker', 'tamiya'], titolo: 'Ho perso un pezzo piccolo', soluzione: 'Controlla per terra con una torcia radente. Molti kit hanno pezzi di ricambio sui runner: guarda il manuale. Altrimenti si possono ordinare i runner sostitutivi.', attrezzi: [] },
  { id: 'pennarello-secco', per: ['fine', 'marker'], titolo: 'Il pennarello non scrive più', soluzione: 'GM01: traccia righe su un foglio per pulire la punta dalla polvere. A colata: agitalo col tappo chiuso e premi la punta su un foglio finché l\'inchiostro scende.', attrezzi: [] },
];

export const FIGURE = [
  { titolo: 'È già finita', testo: 'Le Metal Robot Spirits arrivano montate e dipinte in fabbrica, con parti in metallo. Non servono montaggio, panel lining o top coat.' },
  { titolo: 'Niente liquidi', testo: 'Non usare panel liner, X-20 o top coat: potrebbero rovinare la vernice di fabbrica.' },
  { titolo: 'Pose con calma', testo: 'Gli snodi in metallo sono duri: muovi un pezzo alla volta tenendolo vicino allo snodo, mai dalla punta.' },
  { titolo: 'Polvere', testo: 'Un pennello morbido e asciutto (anche uno dei tuoi Gold Line) basta per spolverarla.' },
  { titolo: 'Esposizione', testo: 'Lontano dal sole diretto: i colori sbiadiscono e il PVC ingiallisce.' },
];
