// Ricostruisce le righe di testo di una pagina PDF a partire dagli "item" di pdf.js,
// come fa `pdftotext -layout`: stessi y = stessa riga, ordinati per x, spazi doppi sui salti larghi.
export function itemsToLines(items) {
  const pezzi = items
    .filter(it => it.str && it.str.trim() !== '')
    .map(it => ({ x: it.transform[4], y: it.transform[5], w: it.width || 0, h: Math.abs(it.transform[3]) || 8, s: it.str }));
  pezzi.sort((a, b) => b.y - a.y || a.x - b.x);
  const righe = [];
  for (const p of pezzi) {
    const r = righe.find(r => Math.abs(r.y - p.y) <= Math.max(2, p.h * 0.35));
    if (r) r.pezzi.push(p); else righe.push({ y: p.y, pezzi: [p] });
  }
  righe.sort((a, b) => b.y - a.y);
  return righe.map(r => {
    r.pezzi.sort((a, b) => a.x - b.x);
    let out = '', fine = null;
    for (const p of r.pezzi) {
      if (fine !== null) { const gap = p.x - fine; out += gap > p.h * 0.9 ? '   ' : (gap > p.h * 0.12 ? ' ' : ''); }
      out += p.s; fine = p.x + p.w;
    }
    return out.replace(/\s+$/, '');
  });
}
