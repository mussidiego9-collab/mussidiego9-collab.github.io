// Aggiornamenti dell'archivio: si applicano una volta sola, in ordine, ai dati già esistenti.
const r2 = n => Math.round(n * 100) / 100;

const PASSI = {
  // Passi con dati personali: online sono vuoti (il file atelier.json arriva già aggiornato dal PC).
  2() {},
  3() {},
};

export function migra(db) {
  let cambiato = false;
  const da = db.versione || 1;
  for (let v = da + 1; PASSI[v]; v++) { PASSI[v](db); db.versione = v; cambiato = true; }
  return cambiato;
}
