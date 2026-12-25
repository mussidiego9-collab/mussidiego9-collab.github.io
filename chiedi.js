// Barbatos Atelier — "Chiedi alla guida": tante domande frequenti + ricerca dentro gli step e l'anti-panico.
// Funziona senza internet: le risposte vengono dalla guida dell'app, non da un'intelligenza artificiale.
// Capisce anche domande lunghe: le spezza in parti, riconosce sinonimi e risponde a ogni parte.
import { ANTIPANICO, passi } from './guida.js';

// cat: argomento. a: risposta (**grassetto** consentito). passo: step a cui portare. tab: scheda se non c'è uno step preciso.
const F = (cat, q, k, a, dove = {}) => ({ cat, q, k, a, ...dove });
export const FAQ = [
  // ---------- Taglio e montaggio ----------
  F('Taglio e montaggio', 'Come taglio i pezzi senza segni bianchi?', 'tagliare taglio pezzi runner gate segni bianchi tronchesina due tempi stress',
    'Taglia **in due tempi**: prima con la tronchesina a 2-3 mm dal pezzo, poi **a filo**, con la parte piatta della lama verso il pezzo. Il residuo lo togli col taglierino quasi piatto e poi con la spugna abrasiva. I segni bianchi vengono dalla plastica "stirata": tagliare in due tempi la stressa molto meno.', { passo: 'mont-taglio' }),
  F('Taglio e montaggio', 'Serve la colla per montare?', 'colla incollare serve montare pezzi',
    '**No**: i pezzi si incastrano a pressione. La colla (la tua **Tamiya Extra Fluid**) serve solo per riparare un pezzo rotto. Se un pezzo non entra non forzare: controlla che sia quello giusto e che non ci sia un residuo di taglio.', { passo: 'mont-sottogruppi' }),
  F('Taglio e montaggio', 'Un pezzo è troppo duro da incastrare', 'duro incastrare entra forzare stretto perno',
    'Non forzare: rischi di crepare il pezzo. Guarda se c\'è un residuo di taglio sul perno e toglilo. Se è solo stretto, **accorcia il perno di mezzo millimetro** con la tronchesina o smussalo col taglierino. Sui kit in ABS gli incastri stretti sono la prima causa di crepe.', { passo: 'mont-rifinitura' }),
  F('Taglio e montaggio', 'Come stacco due pezzi incastrati per sbaglio?', 'staccare separare smontare pezzi incastrati sbaglio aprire',
    'Usa il **separa-pezzi** del kit HOTUT (la paletta piatta): infilalo nella fessura e fai leva piano, spostandolo lungo il bordo. Mai le unghie o il taglierino: segnano la plastica.', { tab: 'panico' }),
  F('Taglio e montaggio', 'Devo lavare i runner prima di montare?', 'lavare runner sapone olio distaccante third party',
    'Sui **Bandai non serve**. Sui **third-party** sì: spesso hanno un velo d\'olio dello stampo che fa scivolare via panel lining e top coat. Acqua tiepida e sapone per i piatti, spazzolino morbido, poi asciugare all\'aria.', { passo: 'prep-lavaggio' }),
  F('Taglio e montaggio', 'Come uso la spugna abrasiva?', 'spugna abrasiva levigare carteggiare grana segni',
    'Sempre **dal numero basso al numero alto**: #400, #600, #800 per i segni di taglio, poi #1000-#2500 solo su trasparenti e parti lucide. Movimenti leggeri, e fermati appena il residuo è a filo. Nello step trovi la **tabella** che dice quale lima o spugna usare per ogni difetto.', { passo: 'mont-rifinitura' }),
  F('Taglio e montaggio', 'Quanto tempo ci vuole a montare un kit?', 'quanto tempo ore durata montare kit hg mg rg',
    'Più o meno: **HG 3-5 ore**, **RG 8-12 ore**, **MG 10-20 ore**, PG anche 40. Il panel lining aggiunge un 20-30%, le decal ad acqua di un MG anche 4-6 ore. Meglio sessioni da 1-2 ore: la fretta è la causa di quasi tutti gli errori.'),
  F('Taglio e montaggio', 'Meglio montare tutto e poi fare il panel lining, o prima?', 'ordine prima dopo montare panel lining pezzi staccati corazze sequenza fasi coating',
    '**Prima, sui pezzi staccati.** L\'ordine è: taglia, rifinisci, riapri le linee basse col chisel se serve, **panel lining**, e solo dopo monta. Con il Tamiya va una mano di **lucido** prima delle linee. Con il **GM01** puoi lavorare anche a kit montato, ma sempre prima dello spray.', { passo: 'mont-sottogruppi' }),
  F('Taglio e montaggio', 'Quale lima uso per le sbavature della plastica?', 'lima quale usare sbavature plastica bava residuo gate vetro spugna grana levigare',
    'Residuo alto: **taglierino**. Residuo basso: **lima in vetro**, piatta e leggera. Graffi: **spugna #400, #600, #800**. Bava ai lati di una linea incisa: **#800 e poi #1000**, una o due passate. Trasparenti: solo **#1000 e più fini**, mai la lima.', { passo: 'mont-rifinitura' }),
  F('Taglio e montaggio', 'Quando uso il chisel (scriber) e come?', 'chisel cisel scriber incidere incisione linee basse poco profonde riaprire stedi quando',
    '**Dopo la levigatura e prima di qualsiasi spray o inchiostro**, solo sulle linee troppo basse. Tira la punta verso di te con **2-3 passate leggerissime**, poi togli la bava con la spugna **#800 e #1000** e svuota la linea con lo spazzolino. Provalo prima su un pezzo di runner.', { passo: 'inc-incidi' }),

  // ---------- Panel lining ----------
  F('Panel lining', 'Devo dare un coating prima del Tamiya?', 'coating coat lucido gloss prima tamiya proteggere plastica b-601 protezione',
    'Sulla plastica PS nuda **non è obbligatorio, ma conviene**: una mano di **lucido B-601** aiuta la pulizia e tiene il solvente più lontano. Aspetta **24 ore** prima del Tamiya. **Mai l\'opaco** sotto: macchia. Attenzione: il lucido riduce il rischio di crepe ma **non rende sicuro l\'ABS**.', { passo: 'luc-spray' }),
  F('Panel lining', 'Il GM01 si usa prima o dopo il coating?', 'gm01 punta fine prima dopo coating top coat spray lucido ordine',
    '**Prima.** Il suo inchiostro scioglie spray e vernici: lascia aloni e la punta si intasa. Linee sulla plastica nuda, **24 ore di attesa**, poi il top coat con una prima passata leggerissima.', { passo: 'pl-stesura' }),
  F('Panel lining', 'Che colore uso per le linee?', 'colore colori quale pennarello grigio nero marrone panel lining linee parte bianco blu rosso',
    'Regola semplice: **grigio sulle parti bianche**, **nero sulle parti grigie e blu**, **marrone su rosso, giallo, arancio e oro**. Se usi solo il **GM01 nero** va bene quasi ovunque: sul bianco e sul giallo fai un tratto solo, leggero. Nella scheda **Colori** trovi la tabella di questo kit, parte per parte.', { tab: 'colori' }),
  F('Panel lining', 'Pennarelli o liquido Tamiya?', 'metodo marker pennarelli liquido tamiya enamel meglio quale scegliere gm01 punta fine',
    'Il **GM01 a punta fine** è il più facile da controllare: va bene su ABS e su kit già montati, sempre **prima** dello spray. Il **liquido Tamiya** dà linee molto uniformi, ma vuole **pezzi staccati**, meglio con il **lucido** sotto, e mai l\'ABS. Quelli **a colata** sono veloci ma allagano più facilmente.', { tab: 'metodo' }),
  F('Panel lining', 'Il liquido Tamiya va bene sull\'ABS?', 'abs plastica tamiya enamel liquido crepa rompe snodi',
    '**No**: il solvente degli enamel può rendere fragile l\'ABS (di solito snodi e telaio interno) e il pezzo si può crepare anche giorni dopo. Una mano di lucido riduce il rischio ma non lo toglie. Su ABS usa il **GM01**, sulla plastica nuda.', { tab: 'metodo' }),
  F('Panel lining', 'Devo pulire il panel lining subito o quando è secco?', 'pulire subito secco asciutto asciughi aspettare bagnato togliere toglierlo eccesso quando marker gomma',
    'Dipende. **GM01**: dopo circa un minuto, con una gomma da matita, perché poi indurisce. **A colata**: 1-2 minuti, poi gomma GM300. **Tamiya**: 15-20 minuti, poi cotton fioc appena inumidito di X-20. Sempre con passate **di traverso** alla linea.', { passo: 'pl-pulizia' }),
  F('Panel lining', 'Pulendo tolgo anche il colore dentro la linea', 'tolgo togli toglierlo toglie colore dentro linea svuota porta via pulendo marker gomma volte',
    'Succede quando il cotton fioc è **troppo bagnato** o quando passi **lungo** la linea. Strizza il cotton fioc su un foglio finché è quasi asciutto e fai passate **corte, di traverso** alla linea: la punta scivola sopra la scanalatura senza entrarci. Se svuoti una linea, ripassala: si sistema in 10 secondi.', { passo: 'pl-pulizia' }),
  F('Panel lining', 'Il pennarello è uscito dalla linea', 'sbavato sbavatura uscito fuori linea pennarello marker cancellare togliere gomma',
    'Niente panico. Con il **GM01** prova subito una **gomma da matita morbida**. Se resta un alone, o con quelli a colata, usa la **GM300**: un po\' di liquido su un cotton fioc, scaricalo sulla carta e tampona. Solo su **plastica nuda**: sul pezzo già spruzzato la GM300 scioglie il coating.', { passo: 'pl-pulizia' }),
  F('Panel lining', 'Il marker a colata allaga tutto', 'colata allaga troppo inchiostro scende macchia goccia gm302 flow',
    'Il pennarello a colata ha **troppo inchiostro in punta**. **Scaricalo su un foglio** finché la goccia è piccola, poi tocca la linea **in un punto solo**. Se continui a trovarti male, nella scheda Metodo scegli **GM01 a punta fine**: la linea la guidi tu.', { passo: 'pl-stesura' }),
  F('Panel lining', 'Le linee sono troppo scure o finte', 'troppo scuro nero finto contrasto forte duro',
    'Il nero sul bianco è troppo forte: usa il **grigio** (GM302 o Tamiya Grey). Sul rosso e sul giallo il **marrone** è più naturale del nero. Linee meno contrastate = kit più realistico.', { tab: 'colori' }),
  F('Panel lining', 'Come faccio il panel lining sulle linee poco profonde?', 'linee poco profonde basse non tiene scorre fuori incisione',
    'Prima prova il **GM01**: segui la linea con un tratto leggero. Se non basta, riaprila con lo **scriber** (il chisel): 2-3 passate leggerissime prima di qualsiasi spray, poi spugna **#800 e #1000** per togliere la bava.'),
  F('Panel lining', 'Il panel lining si toglie col top coat?', 'top coat toglie panel lining sbava spray scioglie marker',
    'Lo spray può far **sbavare i pennarelli** se la prima passata è troppo carica. Prima passata **leggerissima, quasi una nebbia**, poi aspetta 10-15 minuti: la prima mano "sigilla" e le successive sono sicure.', { passo: 'tc-passate' }),
  F('Panel lining', 'Quanto aspetto tra panel lining e top coat?', 'aspettare tempo tra panel lining top coat asciugare prima',
    'Con i **pennarelli** almeno **24 ore**. Con il **liquido Tamiya** almeno **24 ore**, meglio 48 se hai usato tanto X-20: deve evaporare tutto.', { passo: 'pl-asciuga' }),
  F('Panel lining', 'Cos\'è la penna DSPIAE e quando la uso?', 'dspiae penna pen panel line ricaricabile ago',
    'È una penna in alluminio che **riempi con il liquido Tamiya**: rilascia poco liquido, quindi è perfetta per **linee corte e punti difficili**. Riempila con la pipetta, chiudila e appoggia la punta nella linea. Dopo l\'uso pulisci la punta con X-20.', { passo: 'pl-stesura' }),

  // ---------- Pennarelli da colorare ----------
  F('Pennarelli da colorare', 'I pennarelli da colorare sbavano: come li contengo?', 'sbavano sbrodolano colorare fine edge sparge macchia contenere difficile togliere ritocco pennarello colore',
    'I Fine Edge sono **vernice**, non inchiostro da linee: sono più coprenti e più "liquidi". Per contenerli: **1)** agita 30 secondi e **scarica la punta** su un foglio finché esce poco colore; **2)** copri intorno con **nastro per mascherare** (Tamiya 6 mm); **3)** fai **due mani sottili** a 10 minuti di distanza, mai una carica; **4)** non ripassare sul colore ancora bagnato: si solleva. Se sbagli, **cotton fioc appena inumidito di alcol isopropilico** solo sull\'errore.', { passo: 'pl-ritocchi' }),
  F('Pennarelli da colorare', 'Come tolgo un pennarello da colorare dalla plastica?', 'togliere rimuovere pennarello colore vernice alcol isopropilico errore sbaglio secco',
    'Il pennarello da colorare è vernice e la gomma da matita non basta. Usa un **cotton fioc appena inumidito di alcol isopropilico** e tampona solo l\'errore. Funziona **solo su plastica nuda**: se il pezzo è già spruzzato l\'alcol rovina il coating. Sui pezzi in ABS non lasciarlo a bagno.'),
  F('Pennarelli da colorare', 'Mi conviene comprare pennarelli metallici per il Barbatos?', 'metallici oro argento barbatos ricolorare pistoni dettagli overkill vale la pena',
    '**Sì, ma solo per i dettagli piccoli.** Pistoni e cilindri del Gundam Frame in **argento GM05** fanno tantissimo effetto e richiedono 10-20 minuti. Ricolorare pezzi grandi invece è un overkill: viene a chiazze. Usa il nastro intorno e **niente opaco sopra** al metallizzato, perché lo spegne. Li trovi in **Acquisti consigliati**.'),
  F('Pennarelli da colorare', 'I metallici dopo il top coat diventano opachi', 'metallici opachi spenti top coat oro argento lucido perdono',
    'È normale: l\'opaco spegne il metallizzato. Soluzioni: **coprili col nastro** mentre spruzzi l\'opaco, oppure ripassa il metallico **dopo** il top coat, oppure dai sopra un velo di **lucido** (B-601 o GM-501).', { passo: 'tc-maschera' }),
  F('Pennarelli da colorare', 'Il pennarello non scrive più', 'pennarello non scrive secco punta asciutto',
    'Chiudi il tappo, **agita forte** 30 secondi (senti la pallina) e premi la punta su un foglio finché il colore scende. Se la punta è sporca di un altro colore, puliscila su un foglio con una goccia di alcol isopropilico.', { tab: 'panico' }),

  // ---------- Decal e adesivi ----------
  F('Decal e adesivi', 'Prima delle water decal devo dare un coat?', 'decal acqua water lucido gloss coat prima base silvering mano',
    'Sì: **prima una mano leggera di lucido**, il tuo spray **B-601 Gloss**, sulle zone dove vanno le decal. Sulla superficie liscia la decal aderisce e non resta l\'alone argentato (silvering). Aspetta **1 ora**, poi le decal, e alla fine l\'opaco **B-603** su tutto.', { passo: 'dec-lucido' }),
  F('Decal e adesivi', 'Come si mette una decal ad acqua?', 'decal acqua water slide mettere applicare come',
    'Ritagliala vicino al disegno, **10-20 secondi in acqua tiepida**, poi sulla carta da cucina per 30-60 secondi. Una goccia di **Mark Setter** sul pezzo, fai scivolare la decal con le pinzette, sistemala e **tampona dal centro verso i bordi** con un cotton fioc asciutto.', { passo: 'dec-acqua' }),
  F('Decal e adesivi', 'Mark Setter o Mark Softer: quale uso?', 'setter softer differenza quale mark fit curve',
    'Il **Setter va sotto**: una goccia sul pezzo prima della decal, la fa attaccare. Il **Softer va sopra**, solo su curve o linee incise: la decal si raggrinzisce, **non toccarla**, asciugando si distende. Per le curve più difficili c\'è il **Mark Fit Strong** (mai insieme al Softer).', { passo: 'dec-softer' }),
  F('Decal e adesivi', 'Adesivi o decal ad acqua: che differenza c\'è?', 'adesivi sticker decal acqua differenza foil quale',
    'Gli **adesivi** (sticker) si staccano e si attaccano come un normale adesivo: facili, ma si vede il bordo lucido. Le **decal ad acqua** sono sottilissime e sembrano dipinte, ma richiedono acqua, Setter e pazienza. Il top coat opaco fa sembrare migliori tutti e due.', { passo: 'dec-tipo' }),
  F('Decal e adesivi', 'La decal ha un alone argentato', 'alone argentato silvering bolla aria decal bianca',
    'C\'è aria sotto. **Bucala** con la punta di uno spillo, metti un velo di **Mark Softer** e tampona. La prossima volta: mano di lucido prima delle decal.', { tab: 'panico' }),
  F('Decal e adesivi', 'La decal si è strappata o arrotolata', 'decal strappata arrotolata piegata rotta girata',
    'Se è arrotolata, **una goccia d\'acqua** sopra e la stendi piano con uno stuzzicadenti o un pennello morbido. Se si è strappata, accosta i pezzi finché è bagnata: col Softer i bordi quasi spariscono.', { passo: 'dec-posiziona' }),
  F('Decal e adesivi', 'Quanto aspetto prima del top coat?', 'aspettare attendere asciugare quanto tempo prima top coat opaco spray dopo panel decal',
    'Dopo il panel lining con i pennarelli **almeno 24 ore**. Dopo le decal **una notte intera**: devono essere asciutte del tutto, altrimenti lo spray le può sollevare.', { passo: 'dec-asciuga' }),

  // ---------- Top coat ----------
  F('Top coat', 'Quanto aspetto tra due passate di spray?', 'passate mani spray bomboletta tra una e altra minuti distanza',
    'Tre **passate leggere**, con **10-15 minuti** tra una e l\'altra. Bomboletta a **20-25 cm**, inizia e finisci di spruzzare fuori dal pezzo, mai fermarti sopra. Poi lascia riposare **24 ore** prima di rimontare.', { passo: 'tc-passate' }),
  F('Top coat', 'Quando posso spruzzare il top coat?', 'quando giorno tempo meteo umidita temperatura spruzzare fuori balcone pioggia inverno freddo',
    '**All\'aperto** o con la finestra spalancata, tra **18 e 25 °C**, senza pioggia né umidità alta: con l\'umidità l\'opaco diventa bianco. In inverno spruzza in casa vicino alla finestra aperta, con la bomboletta intiepidita in acqua. Mascherina e guanti, sempre.', { passo: 'tc-giornata' }),
  F('Top coat', 'Come proteggo occhi e parti trasparenti dallo spray?', 'occhi sensori trasparenti proteggere coprire nastro spray opaco',
    'Toglile prima di spruzzare, oppure coprile con un pezzetto di **nastro per mascherare**: l\'opaco le renderebbe lattiginose. Alla fine ripassa occhi e sensori con il **GM-501 Gloss Clear**.', { passo: 'tc-maschera' }),
  F('Top coat', 'Opaco, lucido o satinato: quale scelgo?', 'opaco lucido satinato semi gloss flat finitura quale scegliere',
    'L\'**opaco** (B-603) è il più usato: nasconde i segni di taglio e fa sembrare il kit "vero". Il **lucido** (B-601) serve sotto le decal o per un effetto auto nuova. Il **satinato** sta a metà. Per iniziare: opaco su tutto, lucido solo su occhi e sensori.', { passo: 'tc-passate' }),
  F('Top coat', 'Il top coat è diventato bianco', 'bianco lattiginoso opaco nebbia umidita appannato',
    'È colpa dell\'**umidità**. Lascia asciugare bene e ridai **una passata leggera** in una giornata asciutta: spesso il bianco sparisce. Se resta, una passata di lucido e poi di nuovo opaco.', { tab: 'panico' }),
  F('Top coat', 'Devo smontare il kit per il top coat?', 'smontare top coat pezzi grandi spray arriva',
    'Conviene smontarlo in **pezzi grandi** (braccia, gambe, busto, testa): lo spray arriva dappertutto e non incolla gli snodi. Non serve smontarlo pezzo per pezzo.', { passo: 'tc-maschera' }),

  // ---------- Attrezzi e acquisti ----------
  F('Attrezzi e acquisti', 'Quali attrezzi mi servono davvero?', 'attrezzi servono indispensabili base comprare cosa iniziare',
    'Indispensabili: **tronchesina**, **taglierino**, **spugne abrasive**, **pinzette**, **pennarelli per panel lining** con la **gomma**. Poi: nastro per mascherare e top coat opaco. Tutto il resto è "in più". In **Acquisti consigliati** trovi cosa ti manca, perché e su quali kit lo useresti.'),
  F('Attrezzi e acquisti', 'Vale la pena una tronchesina a lama singola?', 'tronchesina lama singola godhand spn ultimate costosa vale pena',
    'Una lama singola (es. GodHand) taglia **pulitissimo** e lascia meno segni bianchi, ma è **fragile**: si usa solo sulla plastica dei pezzi, mai sul runner spesso. Con la tua tronchesina e il taglio in due tempi hai già un ottimo risultato: è un acquisto per più avanti.'),
  F('Attrezzi e acquisti', 'Che differenza c\'è tra pennarello a colata e a punta fine?', 'differenza colata punta fine flow liner gm01 gm02 gm302',
    'Il **a colata** (GM301, GM302...) ha inchiostro liquido che **scorre da solo** nelle linee: veloce sulle linee lunghe, ma allaga se ne metti troppo. Il **a punta fine** (GM01 nero, GM02 grigio) lo **guidi tu**: più preciso, ideale per linee corte e dettagli. Molti usano tutti e due.'),
  F('Attrezzi e acquisti', 'Cos\'è il nastro per mascherare e perché mi serve?', 'nastro mascherare masking tape tamiya coprire',
    'È un nastro di carta che **si toglie senza lasciare colla**. Serve a coprire quello che non vuoi colorare: con i pennarelli da colorare fa bordi dritti, con lo spray protegge occhi e trasparenti. Il Tamiya da 6 mm costa circa 3 €.'),

  // ---------- Materiali e cura ----------
  F('Materiali e cura', 'Come capisco se un pezzo è in ABS?', 'abs plastica capire riconoscere manuale ps pom',
    'Guarda il **manuale**: di solito c\'è scritto vicino al numero del runner (ABS, PS, PE, POM). Sui Bandai l\'ABS è quasi sempre nel **frame interno e negli snodi**. I kit Plaiobot e molti third-party sono quasi tutti in ABS.'),
  F('Materiali e cura', 'Come tolgo la polvere da un kit finito?', 'polvere pulire kit finito vetrina spolverare',
    'Un **pennello morbido e asciutto** (uno dei tuoi Gold Line va benissimo) o una peretta d\'aria. Niente panni bagnati né prodotti per la casa. In vetrina la polvere arriva molto meno.'),
  F('Materiali e cura', 'Uno snodo è diventato molle', 'snodo molle lento cade posa non tiene allentato',
    'Un velo di **lucido trasparente** (anche smalto per unghie trasparente) sulla sfera dello snodo, lasciato asciugare 1 ora, lo rende più duro. Non esagerare: se è troppo stretto rischi di romperlo.'),
  F('Materiali e cura', 'Ho perso un pezzo piccolo', 'perso pezzo piccolo caduto trovare ricambio',
    'Controlla per terra con una **torcia radente**. Molti kit hanno pezzi di ricambio sui runner: guarda il manuale. Altrimenti si possono ordinare i runner sostitutivi dal servizio parti Bandai o dal negozio.', { tab: 'panico' }),
];

// Sinonimi: la parola che scrivi → le parole con cui è scritta la guida
const SINONIMI = {
  sbrodol: 'sbavatura sbava macchia', sbav: 'sbavatura macchia uscito', spande: 'sbavatura', sparge: 'sbavatura sparge', macchi: 'sbavatura macchia',
  spray: 'top coat bomboletta', bombolett: 'top coat spray', vernice: 'top coat colore', opac: 'top coat opaco', lucid: 'lucido gloss',
  togli: 'pulire togliere rimuovere', pulir: 'pulire togliere', cancell: 'pulire togliere gomma', rimuov: 'togliere pulire',
  secc: 'secco asciutto', asciutt: 'secco asciutto', bagnat: 'bagnato subito', subit: 'subito bagnato',
  colorar: 'colorare colore fine edge ritocco', ritocc: 'ritocco colorare', dipinger: 'colorare colore', pittur: 'colorare colore',
  pennarell: 'pennarello marker', marker: 'pennarello marker', penna: 'pennarello dspiae',
  linee: 'linee panel lining', linea: 'linee panel lining', lining: 'panel lining', liner: 'panel lining',
  adesiv: 'adesivi sticker decal', sticker: 'adesivi decal', decal: 'decal',
  comprar: 'comprare attrezzi acquisti', compro: 'comprare attrezzi', servon: 'servono attrezzi', attrezz: 'attrezzi',
  metall: 'metallici oro argento', oro: 'metallici oro', argent: 'metallici argento', pistoni: 'pistoni metallici argento',
  rott: 'rotto crepa', crep: 'crepa rotto abs', spezz: 'rotto crepa',
  tagli: 'tagliare taglio', segni: 'segni bianchi', biancastr: 'bianco lattiginoso',
};
const STOP = new Set('il lo la i gli le un uno una di a da in con su per tra fra e o ma se che chi cosa come quando quanto quale quali devo posso prima dopo del della dei delle al alla ai alle dal dalla nel nella sul sulla mi ti si ci è e\' ho hai ha non più anche va fare faccio fatto mio mia miei mie questo questa poi magari tipo cioè quindi perché perche oppure invece sono sei siamo meglio dovrei vorrei potrei però pero allora ok'.split(' '));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s-]/g, ' ');
const parole = s => norm(s).split(/[\s-]+/).filter(w => w.length > 1 && !STOP.has(w));
const radice = w => w.length > 4 ? w.slice(0, Math.max(4, w.length - 2)) : w;
function espandi(ws) {
  const out = new Set(ws);
  for (const w of ws) for (const [r, extra] of Object.entries(SINONIMI)) if (w.startsWith(r)) parole(extra).forEach(x => out.add(x));
  return [...out];
}
function punteggio(domanda, testo, peso) {
  const ws = parole(testo); let p = 0;
  for (const q of domanda) if (ws.some(w => w.startsWith(radice(q)) || (q.length > 3 && radice(w).length > 3 && q.startsWith(radice(w))))) p += peso;
  return p;
}

// Spezza una domanda lunga nelle sue parti ("...? E poi...", "inoltre", "e in più")
export function spezza(testo) {
  const parti = String(testo).split(/[?\n]+|[.;!]\s+|\b(?:inoltre|in più|in piu|oltre a questo|un'altra cosa|altra domanda)\b/i).map(s => s.trim()).filter(s => parole(s).length >= 2);
  return parti.length ? parti.slice(0, 4) : [String(testo)];
}

// Restituisce le risposte migliori per la domanda, per un kit (anche nessuno) e un metodo
export function cerca(testo, k, metodo, contesto = '') {
  const d0 = parole(testo); if (!d0.length) return [];
  const d = espandi(d0), dc = contesto ? espandi(parole(contesto)).filter(w => !d.includes(w)) : [];
  const steps = k ? passi(k, metodo) : [];
  const ris = [];
  for (const f of FAQ) ris.push({ tipo: 'faq', f, p: punteggio(d, f.q, 3) + punteggio(d, f.k, 2) + punteggio(d0, f.q, 1) + punteggio(dc, f.q + ' ' + f.k, .6) });
  for (const s of steps) ris.push({ tipo: 'passo', s, p: punteggio(d, s.titolo, 2.5) + punteggio(d, [s.testo, ...s.come, ...s.errori.flat()].join(' '), .8) });
  for (const a of ANTIPANICO.filter(a => !metodo || a.per.includes(metodo))) ris.push({ tipo: 'panico', a, p: punteggio(d, a.titolo, 2.5) + punteggio(d, a.soluzione, .8) });
  return ris.filter(r => r.p >= 3).sort((a, b) => b.p - a.p).slice(0, 4);
}
export const CATEGORIE = [...new Set(FAQ.map(f => f.cat))];
