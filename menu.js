// Barbatos Atelier — barra in alto e menu a tendina delle sezioni (uguale in tutte le pagine).
import { icoSez } from './icone.js';
import { suona } from './suoni.js';

export const SEZIONI = [
  { id: 'home', ico: 'home', nome: 'Home', desc: 'La tua plancia', href: '/#/home' },
  { id: 'hangar', ico: 'hangar', nome: 'Hangar', desc: 'I tuoi kit e a che punto sei', href: '/#/hangar' },
  { id: 'guida', ico: 'guida', nome: 'Guida', desc: 'Step, colori e "chiedi alla guida"', href: '/#/guida' },
  { id: 'spesa', ico: 'lista-spesa', nome: 'Lista spesa', desc: 'Cosa ti manca per finire', href: '/#/spesa' },
  { id: 'materiali', ico: 'magazzino', nome: 'Magazzino', desc: 'Cosa hai già, con ricerca', href: '/#/materiali' },
  { id: 'acquisti', ico: 'acquisti', nome: 'Acquisti', desc: 'Ordini, fatture e spese', href: '/#/ordini' },
  { id: 'consigliati', ico: 'consigliati', nome: 'Consigliati', desc: 'Cosa comprare, perché e per quali kit', href: '/#/consigliati' },
  { id: 'desideri', ico: 'lista-desideri', nome: 'Desideri', desc: 'Kit e attrezzi, prezzi a confronto', href: '/#/desideri' },
  { id: 'impostazioni', ico: 'impostazioni', nome: 'Impostazioni', desc: 'Colori, carattere, Home, suoni', href: '/#/impostazioni' },
];

const $ = s => document.querySelector(s);
const chevron = '<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 10 L12 15 L17 10"/></svg>';

function costruisci() {
  const m = $('#menu'); if (!m || m.dataset.pronto) return;
  m.dataset.pronto = '1';
  m.innerHTML = `<div class="menu-fondo" data-chiudimenu></div>
  <nav class="menu-pan" aria-label="Sezioni">
    <div class="menu-tit"><span>SEZIONI</span><button class="menu-x" data-chiudimenu aria-label="Chiudi il menu">✕</button></div>
    <div class="menu-voci">${SEZIONI.map((s, i) => `<a href="${s.href}" data-sez="${s.id}" style="--i:${i}"><span class="mico">${icoSez(s.ico)}</span><b>${s.nome}</b><small>${s.desc}</small></a>`).join('')}</div>
    <a class="menu-acc" href="/#/account" data-account data-chiudimenu>${icoSez('account', 20)}<span>Account, sincronizzazione e novità</span></a>
  </nav>`;
}

export function sezioneAttuale() {
  if (location.pathname.startsWith('/fatture')) return 'acquisti';
  const v = (location.hash.slice(2) || 'home').split('/')[0];
  return { ordini: 'acquisti', spese: 'acquisti', account: 'home' }[v] || (SEZIONI.some(s => s.id === v) ? v : 'home');
}

export function aggiornaMenu() {
  costruisci();
  const id = sezioneAttuale(), s = SEZIONI.find(x => x.id === id) || SEZIONI[0];
  const b = $('[data-menu]');
  if (b) b.innerHTML = `<span class="sico">${icoSez(s.ico, 20)}</span><span class="snome">${s.nome}</span>${chevron}`;
  document.querySelectorAll('#menu [data-sez]').forEach(a => a.classList.toggle('on', a.dataset.sez === id));
}

export function apriMenu(apri) {
  const m = $('#menu'), b = $('[data-menu]'); if (!m) return;
  const ora = apri ?? m.hidden;
  if (m.hidden === ora) suona(ora ? 'apri' : 'chiudi');
  m.hidden = !ora; b?.setAttribute('aria-expanded', String(ora));
  document.documentElement.classList.toggle('menu-aperto', ora);
  if (ora) m.querySelector('[data-sez].on')?.focus({ preventScroll: true });
}

document.addEventListener('click', e => {
  if (e.target.closest('[data-menu]')) { e.preventDefault(); return apriMenu(); }
  if (e.target.closest('[data-chiudimenu]') || e.target.closest('#menu [data-sez]')) apriMenu(false);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') apriMenu(false); });
window.addEventListener('hashchange', () => { apriMenu(false); aggiornaMenu(); });
aggiornaMenu();
