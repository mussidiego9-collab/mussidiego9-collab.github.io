// Barbatos Atelier — "Chiedi alla guida": domande frequenti + ricerca dentro gli step e l'anti-panico.
// Funziona senza internet: le risposte vengono dalla guida dell'app, non da un'intelligenza artificiale.
import { ANTIPANICO, passi } from './guida.js';

// a: risposta (**grassetto** consentito). passo: step a cui portare. tab: scheda se non c'è uno step preciso.
export const FAQ = [
  { q: 'Prima delle water decal devo dare un coat?', k: 'decal acqua water lucido gloss coat prima base silvering mano',
    a: 'Sì: **prima una mano leggera di lucido**, il tuo spray **B-601 Gloss**, sulle zone dove vanno le decal. Sulla superficie liscia la decal aderisce e non resta l\'alone argentato sotto (si chiama "silvering"). Aspetta **1 ora**, poi le decal, e alla fine l\'opaco **B-603** su tutto.', passo: 'dec-lucido' },
  { q: 'Come si mette una decal ad acqua?', k: 'decal acqua water slide mettere applicare come',
    a: 'Ritagliala vicino al disegno, **10-20 secondi in acqua tiepida**, poi sulla carta da cucina per 30-60 secondi. Una goccia di **Mark Setter** sul pezzo, fai scivolare la decal con le pinzette, sistemala e **tampona dal centro verso i bordi** con un cotton fioc asciutto.', passo: 'dec-acqua' },
  { q: 'Mark Setter o Mark Softer: quale uso?', k: 'setter softer differenza quale mark fit curve',
    a: 'Il **Setter va sotto**: una goccia sul pezzo prima della decal, la fa attaccare. Il **Softer va sopra**, solo su curve o linee incise: la decal si raggrinzisce, **non toccarla**, asciugando si distende. Per le curve più difficili c\'è il **Mark Fit Strong**.', passo: 'dec-softer' },
  { q: 'Quanto aspetto prima del top coat?', k: 'aspettare attendere asciugare quanto tempo prima top coat opaco spray dopo panel decal',
    a: 'Dopo il panel lining con i pennarelli **almeno 24 ore**. Dopo le decal **una notte intera**: devono essere asciutte del tutto, altrimenti lo spray le può sollevare.', passo: 'dec-asciuga' },
  { q: 'Quanto aspetto tra due passate di spray?', k: 'passate mani spray bomboletta tra una e altra minuti distanza',
    a: 'Tre **passate leggere**, con **10-15 minuti** tra una e l\'altra. Bomboletta a **20-25 cm**, inizia e finisci di spruzzare fuori dal pezzo, mai fermarti sopra. Poi lascia riposare i pezzi **24 ore** prima di rimontarli.', passo: 'tc-passate' },
  { q: 'Il pennarello è uscito dalla linea', k: 'sbavato sbavatura uscito fuori linea pennarello marker cancellare togliere gomma',
    a: 'Niente panico: passa la **gomma GM300** sulla sbavatura, nel verso della linea. Se è appena successo va bene anche un **cotton fioc asciutto**. Funziona anche se è già secco.', passo: 'pl-pulizia' },
  { q: 'Che colore uso per le linee?', k: 'colore colori quale pennarello grigio nero marrone panel lining linee parte bianco blu rosso',
    a: 'Regola semplice: **grigio sulle parti bianche**, **nero o grigio scuro sulle parti scure**, **marrone su rosso, giallo e arancio**. Nella scheda **Colori** trovi la tabella fatta per questo kit, parte per parte.', tab: 'colori' },
  { q: 'Pennarelli o liquido Tamiya?', k: 'metodo marker pennarelli liquido tamiya enamel meglio quale scegliere',
    a: 'I **pennarelli** sono più facili e sicuri: vanno bene sul kit già montato. Il **liquido Tamiya** dà linee più belle, ma va usato su **pezzi staccati** e mai sulle parti in ABS. Nella scheda **Metodo** ti dico quale ti consiglio per questo kit.', tab: 'metodo' },
  { q: 'Il liquido Tamiya va bene sull\'ABS?', k: 'abs plastica tamiya enamel liquido crepa rompe snodi',
    a: '**No**: il diluente degli enamel fa diventare fragile l\'ABS (di solito gli snodi e il frame interno) e il pezzo si può crepare. Su ABS usa i **pennarelli**.', tab: 'metodo' },
  { q: 'Come taglio i pezzi senza segni bianchi?', k: 'tagliare taglio pezzi runner gate segni bianchi tronchesina due tempi',
    a: 'Taglia **in due tempi**: prima con la tronchesina a 2-3 mm dal pezzo, poi **a filo**, con la parte piatta verso il pezzo. Il residuo lo togli col taglierino quasi piatto e poi la spugna abrasiva.', passo: 'mont-taglio' },
  { q: 'Serve la colla per montare?', k: 'colla incollare serve montare pezzi',
    a: '**No**: i pezzi si incastrano a pressione. La colla (la tua **Tamiya Extra Fluid**) serve solo per riparare un pezzo rotto. Se un pezzo non entra non forzare: controlla che sia quello giusto e che non ci sia un residuo di taglio.', passo: 'mont-gruppi' },
  { q: 'Come proteggo occhi e parti trasparenti dallo spray?', k: 'occhi sensori trasparenti proteggere coprire nastro spray opaco',
    a: 'Toglile prima di spruzzare, oppure coprile con un pezzetto di **nastro di carta**: l\'opaco le renderebbe lattiginose. Alla fine ripassa occhi e sensori con il **GM-501 Gloss Clear**.', passo: 'tc-maschera' },
  { q: 'Quando posso spruzzare il top coat?', k: 'quando giorno tempo meteo umidità temperatura spruzzare fuori balcone pioggia',
    a: '**All\'aperto** o con la finestra spalancata, tra **18 e 25 °C**, senza pioggia né umidità alta: con l\'umidità l\'opaco diventa bianco. Mascherina e guanti, sempre.', passo: 'tc-giornata' },
];

const STOP = new Set('il lo la i gli le un uno una di a da in con su per tra fra e o ma se che chi cosa come quando quanto quale quali devo posso prima dopo del della dei delle al alla ai alle dal dalla nel nella sul sulla mi ti si ci è e\' ho hai ha non più anche va fare faccio fatto mio mia miei mie questo questa'.split(' '));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s-]/g, ' ');
const parole = s => norm(s).split(/[\s-]+/).filter(w => w.length > 1 && !STOP.has(w));
const radice = w => w.length > 4 ? w.slice(0, Math.max(4, w.length - 2)) : w;
function punteggio(domanda, testo, peso) {
  const ws = parole(testo); let p = 0;
  for (const q of domanda) if (ws.some(w => w.startsWith(radice(q)) || (q.length > 3 && radice(w).length > 3 && q.startsWith(radice(w))))) p += peso;
  return p;
}

// Restituisce le risposte migliori per la domanda, per un kit e un metodo
export function cerca(testo, k, metodo) {
  const d = parole(testo); if (!d.length) return [];
  const steps = k ? passi(k, metodo) : [];
  const ris = [];
  for (const f of FAQ) ris.push({ tipo: 'faq', f, p: punteggio(d, f.q, 3) + punteggio(d, f.k, 2) });
  for (const s of steps) ris.push({ tipo: 'passo', s, p: punteggio(d, s.titolo, 2.5) + punteggio(d, s.testo, 1) });
  for (const a of ANTIPANICO.filter(a => a.per.includes(metodo))) ris.push({ tipo: 'panico', a, p: punteggio(d, a.titolo, 2.5) + punteggio(d, a.soluzione, 1) });
  return ris.filter(r => r.p >= 2).sort((a, b) => b.p - a.p).slice(0, 4);
}
