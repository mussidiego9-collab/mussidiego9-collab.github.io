// Pulizia immagine prima dell'OCR (funziona su qualsiasi oggetto {data,width,height} tipo ImageData).
// 1) scala di grigi  2) cancella le righe/colonne lunghe delle tabelle (confondono l'OCR)
// e restituisce la posizione delle righe orizzontali: servono a capire dove inizia e finisce
// ogni riga di una tabella.
export function puliziaPerOcr(img) {
  const { data, width: w, height: h } = img;
  const g = new Uint8ClampedArray(w * h);
  for (let i = 0, j = 0; j < g.length; i += 4, j++) {
    const a = data[i + 3] / 255; // trasparenza → bianco
    g[j] = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) * a + 255 * (1 - a);
  }
  const scuro = v => v < 215;
  const righe = new Uint8Array(h), colonne = new Uint8Array(w);
  for (let y = 0; y < h; y++) { let run = 0, max = 0; for (let x = 0; x < w; x++) { if (scuro(g[y * w + x])) { if (++run > max) max = run; } else run = 0; } righe[y] = max > w * 0.25 ? 1 : 0; }
  for (let x = 0; x < w; x++) { let run = 0, max = 0; for (let y = 0; y < h; y++) { if (scuro(g[y * w + x])) { if (++run > max) max = run; } else run = 0; } colonne[x] = max > h * 0.08 && max > 60 ? 1 : 0; }
  for (let i = 0; i < data.length; i += 4) {
    const j = i >> 2, y = (j / w) | 0, x = j % w;
    const v = (righe[y] || colonne[x]) ? 255 : g[j];
    data[i] = data[i + 1] = data[i + 2] = v; data[i + 3] = 255;
  }
  const lineeY = [];
  for (let y = 0; y < h; y++) if (righe[y] && (y === 0 || !righe[y - 1])) lineeY.push(y);
  return { img, lineeY };
}

// Converte il risultato di tesseract.js (output "blocks") in una pagina semplice.
export function paginaDaTesseract(data, lineeY, larghezza) {
  const parole = [], righe = [];
  let nl = 0;
  for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) {
    righe.push({ testo: l.text.trim(), y: (l.bbox.y0 + l.bbox.y1) / 2 });
    for (const w of l.words || []) parole.push({ t: w.text, x0: w.bbox.x0, y0: w.bbox.y0, x1: w.bbox.x1, y1: w.bbox.y1, l: nl });
    nl++;
  }
  righe.sort((a, b) => a.y - b.y);
  return { righe: righe.map(r => r.testo).filter(Boolean), parole, lineeY, larghezza, confidenza: data.confidence };
}
