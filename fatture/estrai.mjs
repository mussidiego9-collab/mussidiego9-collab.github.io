// Estrazione del testo da una fattura, tutto dentro il browser e senza internet:
// - PDF con testo  → pdf.js legge direttamente le parole
// - PDF scansionati, email stampate, foto e screenshot → OCR con tesseract.js
import { itemsToLines, itemsToPezzi } from './righe-pdf.mjs';
import { puliziaPerOcr, paginaDaTesseract } from './preprocess.mjs';

const V = '/vendor';
let pdfjs = null, ocrWorker = null;

async function caricaPdfjs() {
  if (!pdfjs) {
    pdfjs = await import(`${V}/pdfjs/pdf.min.mjs`);
    pdfjs.GlobalWorkerOptions.workerSrc = `${V}/pdfjs/pdf.worker.min.mjs`;
  }
  return pdfjs;
}

async function caricaOcr(avanzamento) {
  if (!ocrWorker) {
    avanzamento?.('Preparo il lettore di immagini (la prima volta ci mette qualche secondo)…');
    const mod = await import(`${V}/tesseract/tesseract.esm.min.js`);
    const createWorker = mod.createWorker || mod.default.createWorker;
    ocrWorker = await createWorker(['eng', 'ita'], 1, {
      workerPath: `${V}/tesseract/worker.min.js`, corePath: `${V}/tesseract/core`, langPath: `${V}/tesseract/lang`,
      gzip: true, cacheMethod: 'none', logger: () => {}, errorHandler: () => {},
    });
    await ocrWorker.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
  }
  return ocrWorker;
}

const sembraImmagine = (nome, tipo) => /^image\//.test(tipo || '') || /\.(png|jpe?g|webp|gif|bmp)$/i.test(nome);
const sembraPdf = (nome, tipo) => tipo === 'application/pdf' || /\.pdf$/i.test(nome);

// Restituisce {tipo:'pdf-testo'|'ocr', pagine:[...]} pronto per leggiFattura().
export async function estraiDocumento(blob, nomeFile, avanzamento = () => {}) {
  if (sembraPdf(nomeFile, blob.type)) return estraiPdf(blob, avanzamento);
  if (sembraImmagine(nomeFile, blob.type)) {
    const bmp = await createImageBitmap(blob);
    const c = document.createElement('canvas');
    const scala = bmp.width < 1600 ? 1600 / bmp.width : 1; // le immagini piccole si leggono meglio ingrandite
    c.width = Math.round(bmp.width * scala); c.height = Math.round(bmp.height * scala);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, c.width, c.height);
    avanzamento('Leggo l\'immagine…');
    return { tipo: 'ocr', pagine: [await ocrCanvas(c, avanzamento)] };
  }
  throw new Error('Formato non supportato: servono PDF o immagini (PNG, JPG, WEBP).');
}

async function estraiPdf(blob, avanzamento) {
  const lib = await caricaPdfjs();
  const doc = await lib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
  const pagine = [];
  let caratteri = 0;
  for (let i = 1; i <= doc.numPages; i++) {
    const tc = await (await doc.getPage(i)).getTextContent();
    const righe = itemsToLines(tc.items);
    caratteri += righe.join('').replace(/\s/g, '').length;
    pagine.push({ righe, pezzi: itemsToPezzi(tc.items) });
  }
  // Se il PDF ha abbastanza testo vero lo usiamo, altrimenti è una scansione/stampa: OCR pagina per pagina.
  if (caratteri > 60 * doc.numPages || caratteri > 300) return { tipo: 'pdf-testo', pagine };
  const ocr = [];
  for (let i = 1; i <= doc.numPages; i++) {
    avanzamento(`Leggo la pagina ${i} di ${doc.numPages} con l'OCR…`);
    const pg = await doc.getPage(i);
    const vp = pg.getViewport({ scale: 2.8 }); // ~200 dpi
    const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    await pg.render({ canvasContext: x, viewport: vp }).promise;
    ocr.push(await ocrCanvas(c, avanzamento));
  }
  return { tipo: 'ocr', pagine: ocr };
}

// OCR di una pagina. Se il testo esce male prova a ruotare la pagina (scansioni girate di lato).
async function ocrCanvas(src, avanzamento) {
  const w = await caricaOcr(avanzamento);
  let migliore = null;
  for (const rot of [0, 90, 270]) {
    if (rot) avanzamento('La pagina sembra girata: provo a ruotarla…');
    const c = document.createElement('canvas');
    c.width = rot % 180 ? src.height : src.width; c.height = rot % 180 ? src.width : src.height;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.translate(c.width / 2, c.height / 2); x.rotate(rot * Math.PI / 180); x.drawImage(src, -src.width / 2, -src.height / 2);
    x.setTransform(1, 0, 0, 1, 0, 0);
    const dati = x.getImageData(0, 0, c.width, c.height);
    const { lineeY } = puliziaPerOcr(dati);
    x.putImageData(dati, 0, 0);
    const r = await w.recognize(c, {}, { blocks: true, text: true });
    const pagina = paginaDaTesseract(r.data, lineeY, c.width);
    if (!migliore || pagina.confidenza > migliore.confidenza) migliore = pagina;
    if (pagina.confidenza > 75) break;
  }
  return migliore;
}
