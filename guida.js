// Barbatos Atelier — Guida di montaggio: metodi, colori, step e anti-panico.
// Tutto il sapere "da modellista" sta qui, separato dall'interfaccia.
import { daCatalogo } from './catalogo.js';

// Colori dell'armatura → con cosa fare il panel lining. I codici sono quelli dei prodotti che hai (o che ti mancano).
export const COLORI = {
  bianco:      { nome: 'Bianco', hex: '#ecebe6', tamiya: '87133', marker: 'GM302', perche: 'Sul bianco il grigio è più morbido e realistico del nero.' },
  grigio:      { nome: 'Grigio', hex: '#8e9095', tamiya: '87131', marker: 'GM301', perche: 'Sul grigio serve il nero per far vedere le linee.' },
  antracite:   { nome: 'Antracite', hex: '#3d3e42', tamiya: '87131', marker: null, perche: 'Su parti così scure si vede pochissimo: puoi anche saltarle.' },
  nero:        { nome: 'Nero', hex: '#1b1b1d', tamiya: null, marker: null, perche: 'Sul nero non si vedrebbe niente: salta.' },
  rosso:       { nome: 'Rosso', hex: '#b5272e', tamiya: '87140', marker: 'GM303', perche: 'Il marrone scuro sul rosso dà profondità senza "sporcare".' },
  blu:         { nome: 'Blu', hex: '#26489c', tamiya: '87131', marker: 'GM311', perche: 'Nero = più contrasto. Blu a colata = effetto morbido tono su tono.' },
  giallo:      { nome: 'Giallo', hex: '#e7b824', tamiya: '87209', marker: 'GM312', perche: 'Il nero sul giallo è troppo duro: meglio arancio-marrone.' },
  oro:         { nome: 'Oro', hex: '#c8a04a', tamiya: '87209', marker: 'GM303', perche: 'Sui dorati un marrone caldo fa risaltare il metallo.' },
  oliva:       { nome: 'Grigio-brunastro', hex: '#7c7559', tamiya: '87140', marker: 'GM313', perche: 'I toni terrosi vogliono linee marroni o oliva.' },
  trasparente: { nome: 'Trasparente', hex: '#9fd3e6', tamiya: null, marker: null, perche: 'Le parti trasparenti restano pulite. A fine lavoro ripassa occhi e sensori con il GM-501 lucido.' },
};

// Prodotti citati dalla guida: nome breve + codice del tuo prodotto che lo contiene.
export const PRODOTTI = {
  '87131': { nome: 'Tamiya Panel Line Black', dentro: '87131' },
  '87133': { nome: 'Tamiya Panel Line Grey', dentro: '87133' },
  '87140': { nome: 'Tamiya Panel Line Dark Brown', dentro: '87140' },
  '87209': { nome: 'Tamiya Panel Line Orange-Brown', dentro: '87209' },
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
  spazzolino: 'Spazzolino da denti vecchio e morbido',
};
export const METODI = {
  marker: {
    nome: 'Pennarelli a colata', sigla: 'GMS-122', icona: '✎',
    breve: 'Tocchi la linea con la punta e l\'inchiostro scorre da solo.',
    pro: ['Pulito e veloce, zero odori', 'Sicuro anche su ABS e su kit già montati', 'Gli errori si cancellano con la gomma GM300'],
    contro: ['Linee un po\' meno "fini" del liquido', 'Nel tuo set manca il nero (GM301)'],
  },
  tamiya: {
    nome: 'Liquido Tamiya Panel Line', sigla: 'Panel Line Accent', icona: '◉',
    breve: 'Appoggi il pennellino sulla linea e il liquido corre dentro da solo.',
    pro: ['Il risultato più bello e uniforme', 'Hai tutti i colori (nero, grigio, marrone, arancio)', 'L\'eccesso si toglie facilmente con X-20'],
    contro: ['È a base enamel: sull\'ABS e sugli snodi può far crepare la plastica', 'Serve aerare la stanza'],
  },
};

// "ABS" solo se è la plastica principale (scritta per prima): molti kit in PS hanno solo gli snodi in ABS.
const ABS = k => /^\s*abs/i.test(k.materiale || daCatalogo(k)?.materiale || '');
export const giaMontato = k => ['montato', 'panel_lining', 'decal', 'top_coat'].includes(k.stato);

export function consiglia(k) {
  if (k.tipo === 'figure') return null;
  if (ABS(k) && giaMontato(k)) return { metodo: 'marker', motivo: 'Il kit è già montato ed è in ABS: il liquido enamel entra negli incastri in tensione e può creparli. Con i pennarelli a colata vai sul sicuro.' };
  if (ABS(k)) return { metodo: 'marker', motivo: 'Il kit è in ABS, che teme i liquidi enamel. Se vuoi usare il Tamiya fallo solo sulle corazze staccate e con pochissimo liquido.' };
  return { metodo: 'tamiya', motivo: 'Il kit è ancora da montare: puoi fare il panel lining sui pezzi staccati, prima di chiuderli. È il momento perfetto per il liquido Tamiya, che dà il risultato più bello.' };
}

// Gli step: ogni fase, quando la completi, porta il kit allo stato indicato.
export const FASI = [
  { id: 'prep', nome: 'Preparazione', stato: 'in_montaggio' },
  { id: 'montaggio', nome: 'Montaggio', stato: 'montato' },
  { id: 'panel', nome: 'Panel lining', stato: 'panel_lining' },
  { id: 'decal', nome: 'Decal', stato: 'decal' },
  { id: 'topcoat', nome: 'Top coat', stato: 'top_coat' },
];

// Fasi che puoi decidere di NON fare su un kit (es. niente panel lining su un kit da esposizione veloce)
export const FASI_OPZIONALI = [
  { id: 'panel', nome: 'Panel lining', stato: 'panel_lining', desc: 'Ripassare le linee incise' },
  { id: 'decal', nome: 'Decal e adesivi', stato: 'decal', desc: 'Decalcomanie ad acqua e sticker' },
  { id: 'topcoat', nome: 'Top coat', stato: 'top_coat', desc: 'Spray protettivo opaco finale' },
];
export const saltate = k => new Set((k.guida?.salta || []).filter(f => FASI_OPZIONALI.some(o => o.id === f)));
// Gli stati che contano per questo kit (senza quelli delle fasi saltate; "finito" resta sempre)
export const statiDelKit = (k, STATI) => { const s = saltate(k); return STATI.filter(x => !FASI_OPZIONALI.some(o => s.has(o.id) && o.stato === x.id && x.id !== 'top_coat')); };

// Gli step del kit, senza le fasi che hai scelto di saltare
export function passi(k, metodo) { const s = saltate(k); return tuttiIPassi(k, metodo).filter(p => !s.has(p.fase)); }

function tuttiIPassi(k, metodo) {
  const daMontare = !giaMontato(k);
  const abs = ABS(k);
  const P = [];
  // add(fase, id, titolo, testo, attrezzi, tempo, casa)
  const add = (fase, id, titolo, testo, attrezzi = [], tempo = '', casa = []) => P.push({ fase, id, titolo, testo, attrezzi, tempo, casa });

  if (daMontare) {
    add('prep', 'prep-postazione', 'Prepara la postazione',
      'Libera un tavolo stabile e mettici sopra il tappetino da taglio (protegge il tavolo e i pezzi non scivolano). Luce bianca forte, meglio da davanti che da dietro. Tieni vicino delle scatoline: ogni volta che stacchi pezzi piccoli mettili lì, così non si perdono.',
      ['TAPPETINO'], '10 min', ['luce', 'scatoline']);
    add('prep', 'prep-runner', 'Controlla i runner col manuale',
      'I "runner" sono i telai di plastica con i pezzi attaccati. Ognuno ha una lettera stampata (A, B, C...). Confrontali con la lista nelle prime pagine del manuale: se ne manca uno te ne accorgi subito e puoi chiederlo al negozio. Se vuoi, scrivi la lettera su un post-it attaccato a ogni runner.',
      [], '10 min', ['manuale', 'pennarello']);
    if (/third|xunxin|in era/i.test(`${k.linea} ${k.marca}`))
      add('prep', 'prep-lavaggio', 'Lava i runner (kit third-party)',
        'I kit third-party a volte hanno un velo d\'olio dello stampo, che fa "scivolare via" inchiostro e colori. Riempi la bacinella con acqua tiepida (non calda: la plastica si può deformare) e un goccio di sapone per piatti. Immergi i runner, passa lo spazzolino morbido, sciacqua e lasciali asciugare in piedi su un asciugamano per qualche ora.',
        [], '30 min + asciugatura', ['bacinella', 'sapone', 'spazzolino', 'asciugamano']);
    add('prep', 'prep-attrezzi', 'Prepara gli attrezzi',
      'Sul tappetino: tronchesina per staccare i pezzi, taglierino per i residui, spugne e lime per rifinire, pinzette per i pezzi piccoli e per gli adesivi. Il seghetto serve solo per tagli speciali (es. rimuovere un perno).',
      ['TRONCHESINA', 'TAGLIERINO', 'SPUGNE', 'LIME', 'PINZETTE', 'SEGHETTO']);

    add('montaggio', 'mont-taglio', 'Taglia i pezzi in due tempi',
      'Il punto dove il pezzo è attaccato al runner si chiama "gate". Primo taglio: con la tronchesina lontano dal pezzo, a 2-3 mm. Secondo taglio: a filo del pezzo, con la parte piatta della tronchesina rivolta verso il pezzo. Così la plastica non si stressa e non diventa bianca. Stacca solo i pezzi del passaggio che stai facendo.',
      ['TRONCHESINA'], '', ['scatoline']);
    add('montaggio', 'mont-rifinitura', 'Rifinisci i punti di taglio',
      'Se resta un pezzetto in rilievo, taglialo con il taglierino tenendo la lama quasi piatta, poi passa la spugna abrasiva sempre nello stesso verso con poca pressione: prima la grana più grossa, poi la più fine. Con le dita senti se è liscio.',
      ['TAGLIERINO', 'SPUGNE', 'LIME']);
    if (metodo === 'tamiya')
      add('montaggio', 'mont-sottogruppi', 'Monta il frame, lascia staccate le corazze',
        'Monta lo scheletro interno seguendo il manuale, ma NON chiudere ancora le corazze esterne: il liquido Tamiya si usa sui pezzi staccati, così non entra negli incastri. Tieni le corazze divise per parte del corpo, una scatolina per braccio, gamba, ecc.',
        ['CLIP'], '', ['scatoline', 'manuale']);
    add('montaggio', 'mont-gruppi', metodo === 'tamiya' ? 'Prova a secco e rimetti da parte' : 'Monta per gruppi', metodo === 'tamiya'
      ? 'Prova che le corazze entrino bene sul frame, poi staccale di nuovo usando il separa-pezzi (non le unghie). Le chiuderai dopo il panel lining.'
      : 'Segui il manuale una parte alla volta: testa, busto, braccia, gambe, zaino. Niente colla: i pezzi si incastrano a pressione. Se un pezzo non entra, non forzare: controlla che sia quello giusto e che non ci sia un residuo di taglio.',
      ['SEPARATORE'], '', ['manuale']);
  }

  // Panel lining
  if (metodo === 'marker') {
    if (!daMontare) add('panel', 'pl-pulisci', 'Spolvera il kit', 'Passa un pennello morbido asciutto su tutto il kit: polvere e ditate fanno "saltare" l\'inchiostro.', ['PENNELLI'], '5 min');
    add('panel', 'pl-prova', 'Fai una prova',
      'Togli il tappo e premi la punta su un foglio di carta finché esce l\'inchiostro. Poi prova su un pezzo di runner avanzato che abbia una scanalatura: così prendi la mano senza rischi.',
      ['GM302'], '5 min', ['carta']);
    add('panel', 'pl-colori', 'Scegli i colori dalla tabella', 'Apri la scheda "Colori": per ogni parte dell\'armatura ti dico quale pennarello usare. Prepara solo quelli.', []);
    add('panel', 'pl-stesura', 'Tocca la linea e lascia scorrere',
      'Appoggia la punta dentro la linea incisa senza premere e senza "disegnare": l\'inchiostro scorre da solo lungo la scanalatura. Lavora un pezzo e un colore alla volta, tenendo il pezzo fermo con le pinzette o con le dita in un punto già fatto.',
      ['GM302', 'GM303', 'PINZETTE']);
    add('panel', 'pl-pulizia', 'Pulisci le sbavature da asciutte',
      'Aspetta 1-2 minuti, finché l\'inchiostro fuori dalla linea diventa opaco: se pulisci quando è ancora bagnato lo trascini e lo tiri fuori anche dalla linea. Poi passa la gomma GM300 o un cotton fioc a punta fine SOLO sulla sbavatura, con passate corte che vanno di traverso rispetto alla linea: la punta scivola sopra la scanalatura senza entrarci, così il colore dentro resta. Funziona anche ore dopo.',
      ['GM300', 'ST-01']);
    add('panel', 'pl-ritocchi', 'Ritocchi di colore (facoltativo)',
      'Se un dettaglio piccolo è senza colore (es. un sensore o una presa d\'aria), puoi colorarlo con i Fine Edge. Per non sbavare: agita bene, scarica la punta su un foglio finché esce poco colore, copri la plastica intorno con nastro per mascherare e fai due mani sottili a 10 minuti di distanza, invece di una carica. Se sbagli, cotton fioc appena inumidito di alcol isopropilico solo sull\'errore.',
      ['FE_NERO', 'FE_BIANCO'], '');
    add('panel', 'pl-asciuga', 'Lascia asciugare', 'Almeno 1 ora prima di maneggiare troppo il kit, 24 ore prima del top coat.', [], '1-24 h', ['timer']);
  } else {
    if (abs && !daMontare)
      add('panel', 'pl-smonta', 'Smonta le corazze da lavorare', 'Sul kit già montato in ABS: stacca con il separa-pezzi le corazze che vuoi fare e lavora solo su quelle. Mai liquido su snodi e incastri.', ['SEPARATORE', 'PINZETTE'], '', ['scatoline']);
    add('panel', 'pl-aria', 'Arieggia e prepara',
      'Apri la finestra: il liquido Tamiya ha un odore forte. Agita la boccetta per un minuto intero (il colore si deposita sul fondo). Metti carta da cucina sotto ai pezzi.',
      [], '5 min', ['finestra', 'carta']);
    add('panel', 'pl-colori', 'Scegli i colori dalla tabella', 'Apri la scheda "Colori": per ogni parte ti dico quale boccetta usare. Tieni aperta una boccetta alla volta.', []);
    add('panel', 'pl-stesura', 'Tocca la linea con il pennellino',
      'Il tappo ha un pennellino. Scaricalo un po\' sul bordo della boccetta, poi appoggia la punta in un punto della linea: il liquido corre da solo per capillarità. Un tocco per linea, niente pennellate. Per le linee corte e i punti difficili usa la penna DSPIAE, che rilascia meno liquido.',
      ['87133', 'DSPIAE', 'PINZETTE']);
    add('panel', 'pl-attesa', 'Aspetta 10-15 minuti', 'Il liquido deve asciugare un po\' prima di pulire, altrimenti lo togli anche dalle linee. Metti un timer.', [], '15 min', ['timer']);
    add('panel', 'pl-pulizia', 'Pulisci l\'eccesso',
      'Bagna appena un cotton fioc nell\'X-20 e strizzalo su un pezzo di carta: deve essere quasi asciutto. Passalo nella stessa direzione delle linee, senza strofinare e senza tornare indietro. Cambia cotton fioc spesso.',
      ['X-20', 'ST-01'], '', ['carta']);
    add('panel', 'pl-asciuga', 'Lascia asciugare', '2-3 ore prima di rimontare, 24 ore prima del top coat.', [], '3-24 h', ['timer']);
    if (daMontare) add('panel', 'pl-chiudi', 'Monta le corazze', 'Ora chiudi tutte le corazze sul frame seguendo il manuale. Il kit è montato e con le linee fatte!', [], '', ['manuale']);
  }

  // Decal ad acqua
  add('decal', 'dec-tipo', 'Capisci che decal hai',
    'Guarda il foglio delle decal: se sono adesivi (si staccano come uno sticker) salta allo step "Adesivi". Se sono decal ad acqua (foglio di carta lucida, con scritto "water slide" o istruzioni con l\'acqua) segui gli step qui sotto. Nel manuale c\'è lo schema con il numero di ogni decal e dove va.',
    [], '5 min', ['manuale']);
  add('decal', 'dec-lucido', 'Una mano di lucido prima',
    'Le decal ad acqua su plastica opaca lasciano un alone argentato. Una passata leggera di B-601 lucido rende la superficie liscia e la decal "sparisce". Segui le regole dello spray della fase Top coat (fuori, a 20-25 cm, passate leggere). Aspetta 1 ora.',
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
    'Tieni la bomboletta a 20-25 cm. Inizia a spruzzare FUORI dal pezzo, passaci sopra con un movimento continuo e finisci fuori dal pezzo: mai fermarsi sopra. Gira il pezzo e ripeti. 3 passate leggere, 10-15 minuti tra una e l\'altra. ' + (metodo === 'marker' ? 'Coi pennarelli la prima passata deve essere velocissima, quasi una nebbia: così l\'inchiostro non si muove.' : ''),
    ['B-603', 'CLIP'], '45 min', ['timer']);
  add('topcoat', 'tc-asciuga', 'Asciugatura completa', 'Asciutto al tatto in 30 minuti, ma lascia riposare i pezzi 24 ore prima di rimontarli. Mettili in un posto senza polvere (anche dentro lo scatolone chiuso).', [], '24 h', ['scatolone']);
  add('topcoat', 'tc-sensori', 'Occhi e sensori lucidi',
    'Rimonta tutto e le parti trasparenti. Ripassa occhi e sensori con il GM-501 Gloss Clear: il contrasto lucido/opaco fa sembrare il kit "vivo". Hai finito!',
    ['GM-501'], '10 min');
  return P;
}

export const ANTIPANICO = [
  { id: 'marker-fuori', per: ['marker'], titolo: 'Il pennarello è uscito dalla linea', soluzione: 'Niente panico: passa la gomma GM300 sulla sbavatura. Se non hai la gomma, un cotton fioc asciutto o una gomma da matita morbida.', attrezzi: ['GM300', 'ST-01'] },
  { id: 'liquido-ovunque', per: ['tamiya'], titolo: 'Il liquido Tamiya si è sparso ovunque', soluzione: 'Aspetta 10 minuti che si asciughi un po\', poi cotton fioc appena inumidito di X-20 e passalo con delicatezza. Mai strofinare forte e mai inzuppare il pezzo.', attrezzi: ['X-20', 'ST-01'] },
  { id: 'crepa-abs', per: ['tamiya'], titolo: 'Un pezzo in ABS si è crepato', soluzione: 'Fermati e asciuga subito il liquido. Non usare più enamel su quel pezzo. Per incollarlo serve una colla cianoacrilica (tipo Attak) a punta fine: la colla Tamiya per polistirolo sull\'ABS tiene poco.', attrezzi: [] },
  { id: 'segni-bianchi', per: ['marker', 'tamiya'], titolo: 'Segni bianchi dove ho tagliato', soluzione: 'Passa la spugna abrasiva fine con leggerezza. Il top coat opaco alla fine li nasconde quasi del tutto.', attrezzi: ['SPUGNE', 'B-603'] },
  { id: 'opaco-bianco', per: ['marker', 'tamiya'], titolo: 'Il top coat è diventato bianco o lattiginoso', soluzione: 'È colpa dell\'umidità. Lascia asciugare bene e rispruzza una passata leggera in una giornata asciutta: spesso il bianco sparisce.', attrezzi: ['B-603'] },
  { id: 'colature', per: ['marker', 'tamiya'], titolo: 'Il top coat ha fatto colature', soluzione: 'Eri troppo vicino. Non toccare! Lascia asciugare 24 ore, leviga la goccia con la spugna più fine e ridai una passata leggera.', attrezzi: ['SPUGNE', 'B-603'] },
  { id: 'marker-sbava-topcoat', per: ['marker'], titolo: 'Il top coat ha fatto sbavare i pennarelli', soluzione: 'La prima passata era troppo carica. Lascia asciugare, ripassa la linea col pennarello e poi solo nebbie leggere.', attrezzi: ['GM302', 'B-603'] },
  { id: 'decal-argentata', per: ['marker', 'tamiya'], titolo: 'La decal ha un alone argentato', soluzione: 'C\'è aria sotto. Bucala con la punta di uno spillo, metti un velo di Mark Softer e tampona. Ricorda la mano di lucido prima delle decal.', attrezzi: ['SOFTER', 'B-601'] },
  { id: 'decal-storta', per: ['marker', 'tamiya'], titolo: 'La decal si è messa storta', soluzione: 'Se è ancora bagnata, una goccia d\'acqua o di Setter e la sposti con le pinzette. Se è asciutta, un velo di Setter la riammorbidisce.', attrezzi: ['SETTER', 'PINZETTE'] },
  { id: 'pezzo-perso', per: ['marker', 'tamiya'], titolo: 'Ho perso un pezzo piccolo', soluzione: 'Controlla per terra con una torcia radente. Molti kit hanno pezzi di ricambio sui runner: guarda il manuale. Altrimenti si possono ordinare i runner sostitutivi.', attrezzi: [] },
  { id: 'pennarello-secco', per: ['marker'], titolo: 'Il pennarello non scrive più', soluzione: 'Agitalo forte col tappo chiuso e premi la punta su un foglio finché l\'inchiostro scende.', attrezzi: [] },
];

export const FIGURE = [
  { titolo: 'È già finita', testo: 'Le Metal Robot Spirits arrivano montate e dipinte in fabbrica, con parti in metallo. Non servono montaggio, panel lining o top coat.' },
  { titolo: 'Niente liquidi', testo: 'Non usare panel liner, X-20 o top coat: potrebbero rovinare la vernice di fabbrica.' },
  { titolo: 'Pose con calma', testo: 'Gli snodi in metallo sono duri: muovi un pezzo alla volta tenendolo vicino allo snodo, mai dalla punta.' },
  { titolo: 'Polvere', testo: 'Un pennello morbido e asciutto (anche uno dei tuoi Gold Line) basta per spolverarla.' },
  { titolo: 'Esposizione', testo: 'Lontano dal sole diretto: i colori sbiadiscono e il PVC ingiallisce.' },
];
