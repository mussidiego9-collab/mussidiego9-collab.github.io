// Barbatos Atelier — Convertitore: trasforma una foto in disegno per la Home.
// Tutto nel browser, nessun servizio esterno. Produce sempre un quadrato con il soggetto al centro,
// così ogni disegno si centra da solo nella Home.
//  - "linee": contorni sottili (metodo Canny: bordi assottigliati a 1 pixel + soglia doppia), poi ispessiti a piacere
//  - "colori": le stesse linee con i colori originali, più una velatura dei colori forti (ali, aureole, occhi)
//  - "scribble": tanti tratti corti a mano libera che seguono le forme
//  - occhi al neon: punti luminosi aggiunti dove dici tu

const LATO = 1000;           // lato del quadrato finale
const LAVORO = 900;          // dimensione di lavoro (le immagini piccole vengono ingrandite)

function tela(w, h) { const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }); return c; }
const ctx2 = c => c.getContext('2d', { willReadFrequently: true });

// carica e ritaglia (ritaglio in frazioni 0..1: [x0, y0, x1, y1])
async function prepara(src, ritaglio) {
  const img = src instanceof Blob ? await createImageBitmap(src) : src;
  const [x0, y0, x1, y1] = ritaglio || [0, 0, 1, 1];
  const sx = img.width * x0, sy = img.height * y0, sw = img.width * (x1 - x0), sh = img.height * (y1 - y0);
  const sc = LAVORO / Math.max(sw, sh), w = Math.round(sw * sc), h = Math.round(sh * sc);
  const c = tela(w, h), g = ctx2(c); g.imageSmoothingQuality = 'high'; g.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  return { c, w, h, rgb: g.getImageData(0, 0, w, h).data };
}

function sfoca(Y, w, h, r) {   // sfocatura a scatola, 3 passate ≈ gaussiana
  let a = Float32Array.from(Y), b = new Float32Array(w * h);
  for (let p = 0; p < 3; p++) {
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) { b[o + x] = s / (2 * r + 1); s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) { a[y * w + x] = s / (2 * r + 1); s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
  }
  return a;
}

// colore di sfondo: mediana dei pixel sul bordo dell'immagine
function coloreSfondo(rgb, w, h) {
  const v = [[], [], []];
  for (let x = 0; x < w; x += 3) for (const y of [0, 1, h - 2, h - 1]) { const i = (y * w + x) * 4; v[0].push(rgb[i]); v[1].push(rgb[i + 1]); v[2].push(rgb[i + 2]); }
  for (let y = 0; y < h; y += 3) for (const x of [0, 1, w - 2, w - 1]) { const i = (y * w + x) * 4; v[0].push(rgb[i]); v[1].push(rgb[i + 1]); v[2].push(rgb[i + 2]); }
  return v.map(a => a.sort((p, q) => p - q)[a.length >> 1]);
}

// Bordi alla Canny: restituisce forza (0..1) dei bordi sottili e la direzione del gradiente
function bordi(Y, w, h, dettaglio) {
  const G = new Float32Array(w * h), D = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const gx = -Y[i - w - 1] - 2 * Y[i - 1] - Y[i + w - 1] + Y[i - w + 1] + 2 * Y[i + 1] + Y[i + w + 1];
    const gy = -Y[i - w - 1] - 2 * Y[i - w] - Y[i - w + 1] + Y[i + w - 1] + 2 * Y[i + w] + Y[i + w + 1];
    G[i] = Math.hypot(gx, gy); D[i] = Math.atan2(gy, gx);
  }
  // assottiglio: tengo solo i massimi lungo la direzione del gradiente
  const N = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, a = ((D[i] * 180 / Math.PI) + 180) % 180;
    const [o1, o2] = a < 22.5 || a >= 157.5 ? [-1, 1] : a < 67.5 ? [-w - 1, w + 1] : a < 112.5 ? [-w, w] : [-w + 1, w - 1];
    if (G[i] >= G[i + o1] && G[i] >= G[i + o2]) N[i] = G[i];
  }
  // soglia doppia sulla distribuzione: più dettaglio = soglie più basse
  const camp = []; for (let i = 0; i < N.length; i += 5) if (N[i] > 0) camp.push(N[i]); camp.sort((p, q) => p - q);
  const alta = camp[Math.floor(camp.length * (.93 - dettaglio * .28))] || 1, bassa = alta * .45;
  const E = new Float32Array(w * h), pila = [];
  for (let i = 0; i < N.length; i++) if (N[i] >= alta) { E[i] = 1; pila.push(i); }
  while (pila.length) { const i = pila.pop(); for (const o of [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1]) { const j = i + o; if (j > 0 && j < N.length && !E[j] && N[j] >= bassa) { E[j] = Math.min(1, .55 + N[j] / alta * .45); pila.push(j); } } }
  return { E, D, G };
}

function luma(rgb, w, h) { const Y = new Float32Array(w * h); for (let i = 0; i < w * h; i++) Y[i] = .299 * rgb[i * 4] + .587 * rgb[i * 4 + 1] + .114 * rgb[i * 4 + 2]; return Y; }

// riconosce un disegno già a linee (fondo chiaro, tratti scuri)
function eLineArt(Y, rgb) { let chiari = 0, scuri = 0, colorati = 0; for (let i = 0; i < Y.length; i += 7) { if (Y[i] > 225) chiari++; else if (Y[i] < 90) scuri++; const r = rgb[i * 4], g = rgb[i * 4 + 1], b = rgb[i * 4 + 2], mx = Math.max(r, g, b); if (mx > 60 && (mx - Math.min(r, g, b)) / mx > .35) colorati++; } const n = Y.length / 7; return chiari / n > .55 && scuri / n < .2 && colorati / n < .06; }

// colore "acceso" di un pixel (più saturo e luminoso, per leggersi su fondo scuro)
function acceso(r, g, b, min = .62) {
  const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, l = (mx + mn) / 2, d = mx - mn;
  if (d < .08) { const v = Math.max(min, l) * 255; return [v, v, v]; }
  let hh = mx === r / 255 ? ((g - b) / 255 / d) % 6 : mx === g / 255 ? (b - r) / 255 / d + 2 : (r - g) / 255 / d + 4; hh *= 60; if (hh < 0) hh += 360;
  const s = Math.min(1, d / (1 - Math.abs(2 * l - 1) + 1e-6) * 1.15), L = Math.max(min, Math.min(.78, l));
  const C = (1 - Math.abs(2 * L - 1)) * s, X = C * (1 - Math.abs((hh / 60) % 2 - 1)), m = L - C / 2;
  const [rr, gg, bb] = hh < 60 ? [C, X, 0] : hh < 120 ? [X, C, 0] : hh < 180 ? [0, C, X] : hh < 240 ? [0, X, C] : hh < 300 ? [X, 0, C] : [C, 0, X];
  return [(rr + m) * 255, (gg + m) * 255, (bb + m) * 255];
}

function ingrossa(A, w, h, volte) {
  for (let k = 0; k < volte; k++) { const B = new Float32Array(A); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; B[i] = Math.max(A[i], A[i - 1], A[i + 1], A[i - w], A[i + w]); } A = B; }
  return A;
}

// ---- Linee "vettoriali" (come un panel lining): bordi sottili → tracciati lisci ridisegnati, colore del pezzo ----
// contrasto: stiro la luminosità tra il 2° e il 98° percentile (le foto scure tirano fuori i pannelli)
function stira(Y) {
  const c = []; for (let i = 0; i < Y.length; i += 9) c.push(Y[i]); c.sort((a, b) => a - b);
  const lo = c[Math.floor(c.length * .02)], hi = c[Math.floor(c.length * .98)], k = 255 / Math.max(30, hi - lo);
  return Y.map(v => Math.max(0, Math.min(255, (v - lo) * k)));
}
// bordi su luminosità + colore insieme (così si vedono anche i confini tra due colori ugualmente chiari)
function bordiColore(rgb, Y, w, h, dettaglio, locale = 0) {
  const Cr = new Float32Array(w * h), Cb = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { Cr[i] = (rgb[i * 4] - Y[i]) * .8; Cb[i] = (rgb[i * 4 + 2] - Y[i]) * .8; }
  const ch = [sfoca(stira(Y), w, h, 1), sfoca(Cr, w, h, 2), sfoca(Cb, w, h, 2)];
  const Gm = new Float32Array(w * h), Dm = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x; let best = 0, bgx = 0, bgy = 0;
    for (const C of ch) {
      const gx = -C[i - w - 1] - 2 * C[i - 1] - C[i + w - 1] + C[i - w + 1] + 2 * C[i + 1] + C[i + w + 1];
      const gy = -C[i - w - 1] - 2 * C[i - w] - C[i - w + 1] + C[i + w - 1] + 2 * C[i + w] + C[i + w + 1];
      const m = gx * gx + gy * gy; if (m > best) { best = m; bgx = gx; bgy = gy; }
    }
    Gm[i] = Math.sqrt(best); Dm[i] = Math.atan2(bgy, bgx);
  }
  // soglia locale: ogni bordo conta rispetto a quelli vicini (le zone scure hanno bordi deboli ma veri)
  if (locale) {
    let tot = 0; for (let i = 0; i < Gm.length; i++) tot += Gm[i]; const media = tot / Gm.length, Lm = sfoca(Gm, w, h, Math.round(w * .02));
    for (let i = 0; i < Gm.length; i++) Gm[i] = Gm[i] / (Lm[i] + media * locale);
  }
  const N = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, a = ((Dm[i] * 180 / Math.PI) + 180) % 180;
    const [o1, o2] = a < 22.5 || a >= 157.5 ? [-1, 1] : a < 67.5 ? [-w - 1, w + 1] : a < 112.5 ? [-w, w] : [-w + 1, w - 1];
    if (Gm[i] >= Gm[i + o1] && Gm[i] >= Gm[i + o2]) N[i] = Gm[i];
  }
  const camp = []; for (let i = 0; i < N.length; i += 5) if (N[i] > 0) camp.push(N[i]); camp.sort((p, q) => p - q);
  const alta = camp[Math.floor(camp.length * (.9 - dettaglio * .25))] || 1, bassa = alta * .4;
  const E = new Uint8Array(w * h), pila = [];
  for (let i = 0; i < N.length; i++) if (N[i] >= alta) { E[i] = 1; pila.push(i); }
  while (pila.length) { const i = pila.pop(); for (const o of [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1]) { const j = i + o; if (j > 0 && j < N.length && !E[j] && N[j] >= bassa) { E[j] = 1; pila.push(j); } } }
  for (let x = 0; x < w; x++) E[x] = E[(h - 1) * w + x] = 0; for (let y = 0; y < h; y++) E[y * w] = E[y * w + w - 1] = 0;
  return E;
}
// segue i bordi pixel per pixel e li trasforma in tracciati (liste di punti)
function catene(E, w, h, minimo) {
  const vis = new Uint8Array(w * h), out = [], V = [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1];
  const vicini = i => { let n = 0; for (const o of V) if (E[i + o]) n++; return n; };
  const segui = s => {
    const p = [s]; vis[s] = 1; let c = s;
    for (;;) { let nx = -1; for (const o of V) { const j = c + o; if (E[j] && !vis[j]) { nx = j; break; } } if (nx < 0) break; vis[nx] = 1; p.push(nx); c = nx; }
    return p;
  };
  for (const soloEstremi of [true, false])
    for (let i = w; i < w * h - w; i++) if (E[i] && !vis[i] && (!soloEstremi || vicini(i) === 1)) { const p = segui(i); if (p.length >= minimo) out.push(p); }
  return out;
}
// liscia i punti (media gaussiana) e li semplifica (Douglas-Peucker): linee nette, senza scalini
function liscia(p, w, tolleranza = .9) {
  const xs = p.map(i => i % w), ys = p.map(i => (i / w) | 0), n = p.length, k = [.06, .12, .2, .24, .2, .12, .06], X = [], Yy = [];
  for (let i = 0; i < n; i++) { let sx = 0, sy = 0; for (let j = -3; j <= 3; j++) { const q = Math.min(n - 1, Math.max(0, i + j)); sx += xs[q] * k[j + 3]; sy += ys[q] * k[j + 3]; } X.push(sx); Yy.push(sy); }
  const tieni = new Uint8Array(n); tieni[0] = tieni[n - 1] = 1;
  const rdp = (a, b) => { let mx = 0, mi = -1; const dx = X[b] - X[a], dy = Yy[b] - Yy[a], L = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * X[i] - dx * Yy[i] + X[b] * Yy[a] - Yy[b] * X[a]) / L; if (d > mx) { mx = d; mi = i; } }
    if (mx > tolleranza) { tieni[mi] = 1; rdp(a, mi); rdp(mi, b); } };
  rdp(0, n - 1);
  const out = []; for (let i = 0; i < n; i++) if (tieni[i]) out.push([X[i] + .5, Yy[i] + .5]);
  return out;
}
// colore del pezzo vicino a ogni punto: media pesata verso i colori più vivi (il bianco dove non c'è colore)
function campoColore(rgb, w, h, rc = 2, chiaro = null) {   // chiaro: stessa immagine con le zone scure alzate (solo per il peso)
  const R = new Float32Array(w * h), G = new Float32Array(w * h), B = new Float32Array(w * h), P = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = rgb[i * 4], g = rgb[i * 4 + 1], b = rgb[i * 4 + 2], mx = Math.max(r, g, b), s = mx ? (mx - Math.min(r, g, b)) / mx : 0;
    const v = chiaro ? Math.max(chiaro[i * 4], chiaro[i * 4 + 1], chiaro[i * 4 + 2]) : mx;
    const p = Math.pow(s * v / 255, 1.5) + .002, [cr, cg, cb] = acceso(r, g, b, .6);
    R[i] = cr * p; G[i] = cg * p; B[i] = cb * p; P[i] = p;
  }
  const [r2, g2, b2, p2] = [R, G, B, P].map(c => sfoca(c, w, h, rc));
  return (x, y) => { const i = Math.min(h - 1, y | 0) * w + Math.min(w - 1, x | 0), p = p2[i], f = Math.min(1, p / .08);
    return `rgb(${Math.round(r2[i] / p * f + 238 * (1 - f))},${Math.round(g2[i] / p * f + 240 * (1 - f))},${Math.round(b2[i] / p * f + 242 * (1 - f))})`; };
}
// alza le zone scure (scala logaritmica): così anche le parti nere o viola scuro hanno i loro bordi, come quelle chiare
function tono(rgb, k = 14) {
  const L = new Uint8ClampedArray(256), n = Math.log1p(255 / k); for (let v = 0; v < 256; v++) L[v] = 255 * Math.log1p(v / k) / n;
  const out = new Uint8ClampedArray(rgb.length); for (let i = 0; i < rgb.length; i += 4) { out[i] = L[rgb[i]]; out[i + 1] = L[rgb[i + 1]]; out[i + 2] = L[rgb[i + 2]]; out[i + 3] = 255; }
  return out;
}
// appiattisce le superfici tenendo i bordi (filtro bilaterale): spariscono graffi, riflessi e grana, restano i confini tra le placche
function appiattisci(rgb, w, h, passate = 2, r = 3, sc = 24) {
  let R = new Float32Array(w * h), G = new Float32Array(w * h), B = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { R[i] = rgb[i * 4]; G[i] = rgb[i * 4 + 1]; B[i] = rgb[i * 4 + 2]; }
  const off = [], ws = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (dx * dx + dy * dy > r * r) continue; off.push([dx, dy]); ws.push(Math.exp(-(dx * dx + dy * dy) / (r * r))); }
  const cw = new Float32Array(3 * 256 * 3); for (let d = 0; d < cw.length; d++) cw[d] = Math.exp(-(d * d) / (2 * sc * sc * 3));
  for (let p = 0; p < passate; p++) {
    const R2 = new Float32Array(w * h), G2 = new Float32Array(w * h), B2 = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, r0 = R[i], g0 = G[i], b0 = B[i]; let sr = 0, sg = 0, sb = 0, sw = 0;
      for (let k = 0; k < off.length; k++) {
        const xx = x + off[k][0], yy = y + off[k][1]; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const j = yy * w + xx, d = Math.abs(R[j] - r0) + Math.abs(G[j] - g0) + Math.abs(B[j] - b0), q = ws[k] * cw[d | 0];
        sr += R[j] * q; sg += G[j] * q; sb += B[j] * q; sw += q;
      }
      R2[i] = sr / sw; G2[i] = sg / sw; B2[i] = sb / sw;
    }
    R = R2; G = G2; B = B2;
  }
  const out = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) { out[i * 4] = R[i]; out[i * 4 + 1] = G[i]; out[i * 4 + 2] = B[i]; out[i * 4 + 3] = 255; }
  return out;
}
// assottiglia una maschera a linee larghe 1 pixel (Zhang-Suen)
function scheletro(M, w, h) {
  const S = Uint8Array.from(M), via = [];
  for (let cambio = true, it = 0; cambio && it < 40; it++) {
    cambio = false;
    for (const fase of [0, 1]) {
      via.length = 0;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x; if (!S[i]) continue;
        const p2 = S[i - w], p3 = S[i - w + 1], p4 = S[i + 1], p5 = S[i + w + 1], p6 = S[i + w], p7 = S[i + w - 1], p8 = S[i - 1], p9 = S[i - w - 1];
        const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9; if (B < 2 || B > 6) continue;
        const A = (!p2 && p3) + (!p3 && p4) + (!p4 && p5) + (!p5 && p6) + (!p6 && p7) + (!p7 && p8) + (!p8 && p9) + (!p9 && p2); if (A !== 1) continue;
        if (fase === 0 ? (p2 * p4 * p6 || p4 * p6 * p8) : (p2 * p4 * p8 || p2 * p6 * p8)) continue;
        via.push(i);
      }
      if (via.length) { cambio = true; for (const i of via) S[i] = 0; }
    }
  }
  return S;
}
// chiude le linee: ogni estremo libero viene prolungato fino alla linea più vicina che sta "davanti" (placche chiuse, niente buchi)
function chiudiLinee(tr, w, h) {
  const R = Math.max(8, w * .03), cs = Math.ceil(R), GW = Math.ceil(w / cs), GH = Math.ceil(h / cs), griglia = new Map();
  tr.forEach((p, t) => { for (let i = 0; i < p.length; i++) {   // punti lungo i segmenti, ogni ~2 px
    const [ax, ay] = p[i], [bx, by] = p[Math.min(p.length - 1, i + 1)], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 2));
    for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n, c = ((y / cs) | 0) * GW + ((x / cs) | 0);
      (griglia.get(c) || griglia.set(c, []).get(c)).push([x, y, t, i]); } } });
  const ponti = [], legati = new Uint8Array(tr.length);
  tr.forEach((p, t) => {
    if (p.length < 2) return;
    for (const fine of [0, 1]) {
      const e = fine ? p[p.length - 1] : p[0], q = fine ? p[Math.max(0, p.length - 4)] : p[Math.min(p.length - 1, 3)];
      let dx = e[0] - q[0], dy = e[1] - q[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      const cx = (e[0] / cs) | 0, cy = (e[1] / cs) | 0; let best = null, bs = Infinity;
      for (let yy = cy - 1; yy <= cy + 1; yy++) for (let xx = cx - 1; xx <= cx + 1; xx++) {
        if (xx < 0 || yy < 0 || xx >= GW || yy >= GH) continue;
        for (const pt of griglia.get(yy * GW + xx) || []) {
          if (pt[2] === t && Math.abs(pt[3] - (fine ? p.length - 1 : 0)) < 6) continue;   // non me stesso vicino all'estremo
          const vx = pt[0] - e[0], vy = pt[1] - e[1], d = Math.hypot(vx, vy); if (d < 1.5 || d > R) continue;
          const cos = (vx * dx + vy * dy) / d; if (cos < .5) continue;   // solo "in avanti" (±60°)
          const sc = d * (2 - cos); if (sc < bs) { bs = sc; best = pt; }
        }
      }
      if (best) { ponti.push([[e[0], e[1]], [best[0], best[1]]]); legati[t] = 1; legati[best[2]] = 1; }
    }
  });
  return { ponti, legati };
}
// scritte: tante figure piccole, alte uguali e in fila (titoli, didascalie, firme) → le tolgo, il Gundam resta
function togliScritte(E, w, h) {
  const D = ingrossa(Float32Array.from(E), w, h, 2), L = new Int32Array(w * h), box = [null]; let n = 0;
  for (let i = 0; i < w * h; i++) if (D[i] && !L[i]) {
    n++; const b = [w, h, 0, 0, 0], st = [i]; L[i] = n;
    while (st.length) { const j = st.pop(), x = j % w, y = (j / w) | 0; b[4]++; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y;
      for (const o of [x > 0 ? -1 : 0, x < w - 1 ? 1 : 0, -w, w]) { const k = j + o; if (o && k >= 0 && k < w * h && D[k] && !L[k]) { L[k] = n; st.push(k); } } }
    box.push(b);
  }
  const maxH = h * .045, maxW = w * .08, cand = [], via = new Set();
  for (let l = 1; l <= n; l++) { const b = box[l], bw = b[2] - b[0] + 1, bh = b[3] - b[1] + 1;
    if (bh <= maxH && bh >= 8 && bw >= bh * 2.2 && b[4] / (bw * bh) > .38) { via.add(l); continue; }   // riga di testo: blocco basso, largo e fitto
    if (bh <= maxH && bw <= maxW && bh >= 6) cand.push({ l, x0: b[0], x1: b[2], cy: (b[1] + b[3]) / 2, h: bh }); }
  // lettere o parole in fila: centri alla stessa altezza, altezze simili, vicine tra loro
  cand.sort((a, b) => a.cy - b.cy || a.x0 - b.x0);
  const usati = new Uint8Array(cand.length);
  for (let i = 0; i < cand.length; i++) {
    if (usati[i]) continue; const riga = [i];
    for (let j = i + 1; j < cand.length && cand[j].cy - cand[i].cy < cand[i].h * .35; j++) if (Math.abs(cand[j].h - cand[i].h) <= Math.max(3, cand[i].h * .35)) riga.push(j);
    riga.sort((a, b) => cand[a].x0 - cand[b].x0);
    let gruppo = [riga[0]];
    const chiudi = () => { if (gruppo.length >= 3) gruppo.forEach(k => { via.add(cand[k].l); usati[k] = 1; }); };
    for (let k = 1; k < riga.length; k++) { const a = cand[gruppo[gruppo.length - 1]], b = cand[riga[k]]; if (b.x0 - a.x1 <= Math.max(a.h, b.h) * 1.2) gruppo.push(riga[k]); else { chiudi(); gruppo = [riga[k]]; } }
    chiudi();
  }
  if (via.size) for (let i = 0; i < w * h; i++) if (E[i] && via.has(L[i])) E[i] = 0;
  return E;
}
// la sagoma esterna (tutto quello che non è raggiungibile dal bordo dell'immagine) → tracciati da disegnare più marcati
function sagoma(mono, w, h) {
  const d = ctx2(mono).getImageData(0, 0, w, h).data, r = Math.max(3, Math.round(w * .006));
  let M = new Float32Array(w * h); for (let i = 0; i < w * h; i++) M[i] = d[i * 4 + 3] > 60 ? 1 : 0;
  M = ingrossa(M, w, h, r);
  const fuori = new Uint8Array(w * h), st = [];
  for (let x = 0; x < w; x++) for (const y of [0, h - 1]) { const i = y * w + x; if (!M[i] && !fuori[i]) { fuori[i] = 1; st.push(i); } }
  for (let y = 0; y < h; y++) for (const x of [0, w - 1]) { const i = y * w + x; if (!M[i] && !fuori[i]) { fuori[i] = 1; st.push(i); } }
  while (st.length) { const i = st.pop(), x = i % w; for (const o of [x > 0 ? -1 : 0, x < w - 1 ? 1 : 0, -w, w]) { const j = i + o; if (o && j >= 0 && j < w * h && !fuori[j] && !M[j]) { fuori[j] = 1; st.push(j); } } }
  // restringo di nuovo l'interno (la dilatazione lo aveva gonfiato) e prendo il suo bordo
  let F = new Float32Array(w * h); for (let i = 0; i < w * h; i++) F[i] = fuori[i];
  F = ingrossa(F, w, h, r - 1);
  const E = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!F[i] && (F[i - 1] || F[i + 1] || F[i - w] || F[i + w])) E[i] = 1; }
  return catene(E, w, h, Math.round(w * .04)).map(p => liscia(p, w, 1.2)).filter(p => p.length > 1);
}
function disegnaTracciati(tr, w, h, spessore, colore) {
  const c = tela(w, h), g = ctx2(c); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const p of tr) {
    g.lineWidth = (1.1 + spessore * .5) * (p.w || 1);
    if (!colore) { g.strokeStyle = 'rgb(240,240,240)'; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.stroke(); continue; }
    for (let i = 1; i < p.length; i++) {   // a pezzi, ognuno col colore del punto in cui passa
      g.strokeStyle = colore((p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2);
      g.beginPath(); g.moveTo(p[i - 1][0], p[i - 1][1]); g.lineTo(p[i][0], p[i][1]); g.stroke();
    }
  }
  return c;
}
// alfa del disegno + via i pezzetti isolati lontani (scritte, firme): per centrare bene
function alfaPulito(c, w, h) {
  const d = ctx2(c).getImageData(0, 0, w, h).data, A = new Float32Array(w * h); for (let i = 0; i < w * h; i++) A[i] = d[i * 4 + 3] / 255;
  const s = 4, W = Math.ceil(w / s), H = Math.ceil(h / s), M = new Uint8Array(W * H);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A[y * w + x] > .25) M[((y / s) | 0) * W + ((x / s) | 0)] = 1;
  const r = Math.max(2, Math.round(Math.max(W, H) * .02)), D = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (M[y * W + x]) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < H && xx >= 0 && xx < W) D[yy * W + xx] = 1; }
  const L = new Int32Array(W * H), aree = [0]; let n = 0;
  for (let i = 0; i < W * H; i++) if (D[i] && !L[i]) { n++; let a = 0; const st = [i]; L[i] = n; while (st.length) { const j = st.pop(); a++; const x = j % W;
    for (const o of [x > 0 ? -1 : 0, x < W - 1 ? 1 : 0, -W, W]) { const k = j + o; if (o && k >= 0 && k < W * H && D[k] && !L[k]) { L[k] = n; st.push(k); } } } aree.push(a); }
  const big = Math.max(...aree);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = L[((y / s) | 0) * W + ((x / s) | 0)]; if (!l || aree[l] < big * .06) A[y * w + x] = 0; }
  return A;
}

// Mette il risultato in un quadrato LATO×LATO con il soggetto centrato (in base a dove ci sono i tratti)
function centra(src, w, h, A, margine = .02) {
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (A[y * w + x] > .25) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) { x0 = 0; y0 = 0; x1 = w; y1 = h; }
  // ritaglio stretto attorno al disegno (lato lungo = LATO): nella Home riempie tutto lo spazio, senza bordi vuoti
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, m = Math.round(LATO * margine), sc = (LATO - 2 * m) / Math.max(bw, bh);
  const out = tela(Math.round(bw * sc) + 2 * m, Math.round(bh * sc) + 2 * m), g = ctx2(out); g.imageSmoothingQuality = 'high';
  g.drawImage(src, x0, y0, bw, bh, m, m, bw * sc, bh * sc);
  return out;
}

/**
 * Converte un'immagine. opz: { dettaglio .5, spessore 2, metodo 'auto'|'bordi'|'tratto', ritaglio, occhi: [{x,y,r,colore}] (frazioni dell'immagine ritagliata) }
 * Restituisce { linee, colori, scribble? } come canvas quadrati (sfondo trasparente).
 */
export async function converti(src, opz = {}) {
  const { dettaglio = .5, spessore = 2, tonoK = 14, locale = .6, sagomaW = 1.5, rdp = 1.1, fondi = 2, scritte = true, metodo = 'auto', ritaglio = null, occhi = [], scribble = false, velatura = metodo === 'luce' ? .3 : 0 } = opz;
  const { w, h, rgb } = await prepara(src, ritaglio);
  const Y = luma(rgb, w, h), bg = coloreSfondo(rgb, w, h);
  const tratto = metodo === 'tratto' || (metodo === 'auto' && eLineArt(Y, rgb));
  let A, vett = null;
  if (metodo === 'luce') {   // disegno a tratti chiari su fondo scuro (scribble): tengo i tratti così come sono
    const bl = .299 * bg[0] + .587 * bg[1] + .114 * bg[2];
    A = new Float32Array(w * h); for (let i = 0; i < w * h; i++) A[i] = Math.max(0, Math.min(1, (Y[i] - bl - 28) / 120));
    A = ingrossa(A, w, h, Math.max(0, spessore - 2));
  } else if (tratto) {   // disegno già a linee: prendo i tratti scuri così come sono
    A = new Float32Array(w * h); for (let i = 0; i < w * h; i++) A[i] = Math.max(0, Math.min(1, (200 - Y[i]) / 120));
    A = ingrossa(A, w, h, Math.max(0, spessore - 2));
  } else {   // foto o illustrazione: linee nette come un disegno vettoriale
    const piatto = appiattisci(tonoK ? tono(rgb, tonoK) : rgb, w, h), Yp = luma(piatto, w, h);
    let E = bordiColore(piatto, Yp, w, h, dettaglio, locale);
    if (fondi) {   // linee doppie vicine (i due lati di un contorno nero) → una sola linea al centro; chiude anche i buchi piccoli
      const D = ingrossa(Float32Array.from(E), w, h, fondi), B = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) B[i] = D[i] ? 1 : 0;
      E = scheletro(B, w, h);
    }
    for (let x = 0; x < w; x++) E[x] = E[(h - 1) * w + x] = 0; for (let y = 0; y < h; y++) E[y * w] = E[y * w + w - 1] = 0;
    if (scritte) E = togliScritte(E, w, h);
    let tr = catene(E, w, h, Math.round(w * .018)).map(p => liscia(p, w, rdp)).filter(p => p.length > 1);
    // via le righe dritte lungo i bordi (cornici, bordo della foto, riquadri delle schede): non fanno parte del Gundam
    const mb = Math.max(w, h) * .04, sottile = Math.max(w, h) * .015;
    tr = tr.filter(p => { let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const vert = x1 - x0 < sottile && (x1 < mb || x0 > w - 1 - mb), oriz = y1 - y0 < sottile && (y1 < mb || y0 > h - 1 - mb);
      return !(vert || oriz); });
    const { ponti, legati } = chiudiLinee(tr, w, h);
    // via i pezzetti corti rimasti isolati (grana, scritte piccole): restano le linee che formano le placche
    const lung = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
    tr = tr.filter((p, t) => legati[t] || lung(p) > w * .045).concat(ponti);
    const bozza = disegnaTracciati(tr, w, h, spessore, null);
    const contorno = sagoma(bozza, w, h).map(p => Object.assign(p, { w: sagomaW }));
    tr = tr.concat(contorno);
    const colore = campoColore(rgb, w, h, 3, tonoK ? tono(rgb, tonoK) : null);
    vett = { mono: disegnaTracciati(tr, w, h, spessore, null), col: disegnaTracciati(tr, w, h, spessore, colore) };
    A = alfaPulito(vett.mono, w, h);
  }
  // occhi al neon: bagliore sopra al disegno
  const neon = (g) => occhi.forEach(o => { const x = o.x * w, y = o.y * h, r = (o.r || .02) * Math.max(w, h);
    const gr = g.createRadialGradient(x, y, 0, x, y, r * 3.2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.12, o.colore || '#39ff88'); gr.addColorStop(.4, (o.colore || '#39ff88') + '88'); gr.addColorStop(1, (o.colore || '#39ff88') + '00');
    g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 3.2, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; });

  if (vett) {   // linee vettoriali: già disegnate, aggiungo gli occhi e centro
    neon(ctx2(vett.mono)); neon(ctx2(vett.col));
    const ris = { linee: centra(vett.mono, w, h, A), colori: centra(vett.col, w, h, A) };
    if (scribble) ris.scribble = scribbleDa(rgb, Y, w, h, A, dettaglio, neon);
    return ris;
  }
  // versione a un colore: bianco + trasparenza (l'app la colora come vuoi tu)
  const mono = tela(w, h), gm = ctx2(mono), dm = gm.createImageData(w, h);
  for (let i = 0; i < w * h; i++) { dm.data[i * 4] = dm.data[i * 4 + 1] = dm.data[i * 4 + 2] = 240; dm.data[i * 4 + 3] = A[i] * 255; }
  gm.putImageData(dm, 0, 0); neon(gm);

  // versione con i colori originali: linee colorate + velatura dei colori forti (non dello sfondo)
  const col = tela(w, h), gc = ctx2(col), dc = gc.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const r = rgb[i * 4], g = rgb[i * 4 + 1], b = rgb[i * 4 + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0, val = mx / 255;
    const lontano = Math.min(1, Math.hypot(r - bg[0], g - bg[1], b - bg[2]) / 90);
    const vel = velatura * Math.max(0, sat - .25) / .75 * Math.min(1, val * 1.4) * lontano;
    const [cr, cg, cb] = acceso(r, g, b, tratto ? .7 : .6), a = Math.max(A[i], vel);
    dc.data[i * 4] = cr; dc.data[i * 4 + 1] = cg; dc.data[i * 4 + 2] = cb; dc.data[i * 4 + 3] = a * 255;
  }
  gc.putImageData(dc, 0, 0); neon(gc);

  const ris = { linee: centra(mono, w, h, A), colori: centra(col, w, h, A) };
  if (scribble) ris.scribble = scribbleDa(rgb, Y, w, h, A, dettaglio, neon);
  return ris;
}

// Stile scribble: ripasso i contorni con tanti tratti corti e un po' storti (come uno schizzo a penna),
// più qualche filo lungo libero. Segue i bordi puliti, così il soggetto resta riconoscibile.
function scribbleDa(rgb, Y, w, h, A, dettaglio, neon) {
  const { E, D } = bordi(sfoca(Y, w, h, 1), w, h, Math.min(1, dettaglio + .1));
  const c = tela(w, h), g = ctx2(c); g.lineCap = 'round';
  let seme = 7; const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
  const punti = []; for (let i = 0; i < E.length; i++) if (E[i] > .3) punti.push(i);
  for (let pass = 0; pass < 3; pass++) {
    for (const i of punti) {
      if (caso() > .16) continue;
      const x = i % w, y = (i / w) | 0, ang = D[i] + Math.PI / 2 + (caso() - .5) * .45, L = 8 + caso() * 20;
      const ox = (caso() - .5) * 3.5, oy = (caso() - .5) * 3.5;
      g.strokeStyle = `rgba(240,240,238,${(.35 + caso() * .5).toFixed(2)})`; g.lineWidth = .6 + caso() * 1;
      g.beginPath(); g.moveTo(x + ox - Math.cos(ang) * L / 2, y + oy - Math.sin(ang) * L / 2);
      g.quadraticCurveTo(x + ox + (caso() - .5) * 5, y + oy + (caso() - .5) * 5, x + ox + Math.cos(ang) * L / 2, y + oy + Math.sin(ang) * L / 2); g.stroke();
    }
  }
  // tratteggio leggero nelle zone scure del soggetto
  const bl = Y.reduce((s, v) => s + v, 0) / Y.length;
  for (let k = 0; k < w * h * .004; k++) {
    const x = caso() * w, y = caso() * h, i = (y | 0) * w + (x | 0); if (Y[i] > bl * .7 || A[i] > .2 || caso() > .5) continue;
    g.strokeStyle = 'rgba(240,240,238,.16)'; g.lineWidth = .6; g.beginPath(); g.moveTo(x - 6, y + 6); g.lineTo(x + 6, y - 6); g.stroke();
  }
  for (let k = 0; k < 18; k++) {
    let x = w * (.2 + caso() * .6), y = h * (.2 + caso() * .6); g.strokeStyle = `rgba(235,235,235,${(.1 + caso() * .18).toFixed(2)})`; g.lineWidth = .6; g.beginPath(); g.moveTo(x, y);
    for (let st = 0; st < 5; st++) { const nx = x + (caso() - .5) * w * .3, ny = y + (caso() - .5) * h * .3; g.quadraticCurveTo(x + (caso() - .5) * 100, y + (caso() - .5) * 100, nx, ny); x = nx; y = ny; }
    g.stroke();
  }
  neon(g);
  return centra(c, w, h, A, .04);
}

// Per salvarlo: webp (o png se il browser non sa fare webp)
export async function inWebp(c) {
  if (c.convertToBlob) return c.convertToBlob({ type: 'image/webp', quality: .9 });
  return new Promise(ok => c.toBlob(ok, 'image/webp', .9));
}

