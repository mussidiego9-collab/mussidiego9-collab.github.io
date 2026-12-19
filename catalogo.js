// Barbatos Atelier — Catalogo dei colori dei kit più diffusi.
// Quando un kit entra nell'app (a mano o dalla fattura, arrivato o no), la guida trova qui i suoi colori:
// così la tabella del panel lining è pronta subito. Se il kit non è nel catalogo usa la mappa "tipica"
// di un Gundam, che puoi correggere con un tocco nella scheda Colori.
// colore = una chiave di COLORI in guida.js.

const P = (parte, colore, nota) => (nota ? { parte, colore, nota } : { parte, colore });
const VERNICIATO = 'Parti già verniciate in fabbrica: solo marker con un tocco leggero, niente liquidi e niente strofinare.';

export const CATALOGO = [
  { id: 'barbatos', cerca: /barbatos/i, serie: 'Iron-Blooded Orphans', parti: [
    P('Corazza di braccia, gambe e spalle (bianco)', 'bianco'),
    P('Petto, gonnellino e piedi (blu)', 'blu'),
    P('Mento, sensori e dettagli rossi', 'rosso'),
    P('Antenna a V e prese d\'aria (giallo)', 'giallo'),
    P('Gundam Frame (grigio scuro)', 'antracite', 'Il frame scuro si vede poco: ripassa solo le linee più profonde, se vuoi.'),
    P('Pistoni e parti argento', 'grigio'),
    P('Mazza e armi (grigio scuro)', 'antracite'),
  ] },
  { id: 'calibarn', cerca: /calibarn/i, serie: 'The Witch from Mercury', parti: [
    P('Corazza principale (bianco)', 'bianco'),
    P('Dettagli blu scuro', 'blu'),
    P('Frame interno e giunture (grigio)', 'grigio'),
    P('Parti scure del frame', 'antracite'),
    P('Coperture trasparenti delle linee Permet', 'trasparente', 'Sotto ci vanno gli adesivi Permet: mettili prima di chiudere, e sulle parti trasparenti niente panel lining.'),
  ] },
  { id: 'aerial', cerca: /aerial/i, serie: 'The Witch from Mercury', parti: [
    P('Corazza principale (bianco)', 'bianco'),
    P('Petto e dettagli blu', 'blu'),
    P('Dettagli rossi', 'rosso'),
    P('Antenna e dettagli gialli', 'giallo'),
    P('Frame e armi (grigio)', 'grigio'),
    P('Coperture Permet e sensori', 'trasparente'),
  ] },
  { id: 'lazengann', cerca: /lazengan|razengan/i, serie: 'Sfondamento dei cieli Gurren Lagann', materiale: 'ABS (Plaiobot)', parti: [
    P('Corpo blu scuro / viola', 'antracite', 'Colore molto scuro: il panel lining si vede appena, puoi saltarlo.'),
    P('Decorazioni dorate', 'oro', VERNICIATO),
    P('Dettagli rossi', 'rosso'),
    P('Faccia sul petto e testa (verniciate)', 'oro', VERNICIATO),
  ] },
  { id: 'gurren-lagann', cerca: /gurren|lagann/i, serie: 'Sfondamento dei cieli Gurren Lagann', materiale: 'ABS (Plaiobot)', parti: [
    P('Corpo, braccia e gambe (rosso)', 'rosso'),
    P('Occhiali sul petto e dettagli gialli', 'giallo', VERNICIATO),
    P('Testa Lagann (blu)', 'blu'),
    P('Mani, giunture e parti scure', 'nero'),
    P('Parti grigie', 'grigio'),
  ] },
  { id: 'strike-freedom', cerca: /strike\s*freedom/i, serie: 'Gundam SEED Destiny', parti: [
    P('Testa, braccia, gambe e spalle (bianco)', 'bianco'), P('Petto e ali (blu)', 'blu'), P('Addome e dettagli rossi', 'rosso'),
    P('Antenna e dettagli gialli', 'giallo'), P('Frame e giunture dorate', 'oro'), P('Mani, snodi e armi (grigio)', 'grigio'), P('Occhi e sensori', 'trasparente'),
  ] },
  { id: 'freedom', cerca: /freedom/i, serie: 'Gundam SEED', parti: [
    P('Corazza principale (bianco)', 'bianco'), P('Petto e ali (blu)', 'blu'), P('Addome, scudo e dettagli rossi', 'rosso'),
    P('Antenna e dettagli gialli', 'giallo'), P('Frame, armi e snodi (grigio)', 'grigio'),
  ] },
  { id: 'banshee', cerca: /banshee/i, serie: 'Gundam Unicorn', parti: [
    P('Corazza nera', 'nero'), P('Dettagli e corna dorate', 'oro'), P('Frame interno (grigio)', 'grigio'), P('Psicoframe trasparente', 'trasparente'),
  ] },
  { id: 'unicorn', cerca: /unicorn/i, serie: 'Gundam Unicorn', parti: [
    P('Corazza bianca', 'bianco'), P('Frame interno e armi (grigio)', 'grigio'), P('Psicoframe trasparente (rosso o verde)', 'trasparente'), P('Antenna e dettagli gialli', 'giallo'),
  ] },
  { id: 'wing-zero', cerca: /\bwing\b/i, serie: 'Gundam Wing', parti: [
    P('Corazza e ali (bianco)', 'bianco'), P('Petto e dettagli blu', 'blu'), P('Dettagli rossi', 'rosso'), P('Antenna e dettagli gialli', 'giallo'), P('Frame e armi (grigio)', 'grigio'),
  ] },
  { id: 'exia', cerca: /exia/i, serie: 'Gundam 00', parti: [
    P('Corazza bianca', 'bianco'), P('Petto, braccia e gambe (blu)', 'blu'), P('Dettagli rossi', 'rosso'), P('Frame e spada (grigio)', 'grigio'), P('Sensori e cristalli GN verdi', 'trasparente'),
  ] },
  { id: 'nu', cerca: /\bnu\s*gundam|ν\s*gundam|hi-?nu/i, serie: 'Il contrattacco di Char', parti: [
    P('Corazza bianca', 'bianco'), P('Petto, braccia e gambe (blu scuro/nero)', 'antracite'), P('Dettagli gialli', 'giallo'), P('Dettagli rossi', 'rosso'), P('Frame e armi (grigio)', 'grigio'),
  ] },
  { id: 'sazabi', cerca: /sazabi/i, serie: 'Il contrattacco di Char', parti: [
    P('Corazza rossa', 'rosso'), P('Frame e giunture (grigio)', 'grigio'), P('Parti scure', 'antracite'), P('Monocchio e sensori', 'trasparente'),
  ] },
  { id: 'zaku-char', cerca: /char.*zaku|zaku.*char|\bms-06s\b/i, serie: 'Mobile Suit Gundam', parti: [
    P('Corazza rosa-rossa chiara', 'rosso'), P('Parti rosso scuro', 'rosso'), P('Tubi e giunture (grigio)', 'grigio'), P('Monocchio', 'trasparente'),
  ] },
  { id: 'zaku', cerca: /zaku/i, serie: 'Mobile Suit Gundam', parti: [
    P('Corazza verde chiaro', 'oliva'), P('Parti verde scuro', 'oliva'), P('Tubi e giunture (grigio)', 'grigio'), P('Monocchio', 'trasparente'),
  ] },
  { id: 'rx-78', cerca: /rx-?78|gundam\s*(ver\.?\s*)?(2\.0|3\.0)|\bfirst\s*gundam/i, serie: 'Mobile Suit Gundam', parti: [
    P('Testa, braccia e gambe (bianco)', 'bianco'), P('Petto e piedi (blu)', 'blu'), P('Addome, mento e scudo (rosso)', 'rosso'),
    P('Antenna e prese d\'aria del petto (giallo)', 'giallo'), P('Frame interno e armi (grigio)', 'grigio'),
  ] },
];

// Mappa "tipica" di un Gundam: vale come punto di partenza quando il kit non è nel catalogo.
export const TIPICA = [
  P('Corazza bianca', 'bianco'), P('Parti blu', 'blu'), P('Dettagli rossi', 'rosso'), P('Antenna e dettagli gialli', 'giallo'), P('Frame interno e armi (grigio)', 'grigio'),
];

const testo = k => [k.nome, k.serie, k.linea, k.marca].filter(Boolean).join(' ');
export const daCatalogo = k => CATALOGO.find(c => c.cerca.test(testo(k))) || null;
