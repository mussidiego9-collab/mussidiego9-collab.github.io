// Barbatos Atelier — Mecha originale a linee per la Home, con la "manata" animata.
// Disegno nostro (non preso da nessun anime): testa con cresta singola e occhi severi, spalle squadrate,
// e un braccio che carica, colpisce verso lo schermo con il palmo aperto e resta fermo lì.
// Le parti si animano con il CSS (classi .mk-*), il colore è currentColor (segue lo stile delle linee).

const dito = (x, top, w = 20) => {
  const base = -30, len = base - top;
  return `<path class="mk-pz" d="M${x},${base} L${x},${top + 6} L${x + 4},${top} L${x + w - 4},${top} L${x + w},${top + 6} L${x + w},${base} Z"/>
    <path d="M${x},${(base - len * .42).toFixed(1)} H${x + w} M${x},${(base - len * .74).toFixed(1)} H${x + w}"/>`;
};
const specchio = d => `<g transform="translate(400 0) scale(-1 1)">${d}</g>`;

const TESTA = `
  <path class="mk-pz" d="M148,96 L164,92 L166,134 L152,138 Z"/><path d="M152,104 L162,102 M152,112 L163,110 M153,120 L164,118"/>
  ${specchio('<path class="mk-pz" d="M148,96 L164,92 L166,134 L152,138 Z"/><path d="M152,104 L162,102 M152,112 L163,110 M153,120 L164,118"/>')}
  <path class="mk-pz" d="M160,120 L166,80 L184,64 L216,64 L234,80 L240,120 L236,148 L222,170 L178,170 L164,148 Z"/>
  <path d="M178,170 L184,160 L216,160 L222,170"/>
  <path class="mk-pz" d="M193,68 L200,6 L207,68 Z"/><path d="M200,14 V64"/>
  <path class="mk-pz" d="M187,74 L146,36 L152,52 L181,84 Z"/>${specchio('<path class="mk-pz" d="M187,74 L146,36 L152,52 L181,84 Z"/>')}
  <path class="mk-pz" d="M164,96 L200,112 L236,96 L232,90 L200,102 L168,90 Z"/>
  <path class="mk-pz" d="M171,104 L229,104 L225,120 L175,120 Z"/>
  <path class="mk-occhio" d="M177,108 L196,113 L194,117 L179,115 Z"/>${specchio('<path class="mk-occhio" d="M177,108 L196,113 L194,117 L179,115 Z"/>')}
  <path class="mk-pz" d="M182,128 L218,128 L212,157 L188,157 Z"/><path d="M193,133 V151 M200,133 V153 M207,133 V151"/>
  <path class="mk-pz" d="M168,126 L178,130 L180,147 L172,151 Z"/>${specchio('<path class="mk-pz" d="M168,126 L178,130 L180,147 L172,151 Z"/>')}
  <path d="M176,86 L188,74 L212,74 L224,86"/>`;

const CORPO = `
  <path d="M188,168 V180 M212,168 V180"/>
  <path class="mk-pz" d="M140,182 L260,182 L276,230 L256,300 L200,318 L144,300 L124,230 Z"/>
  <path d="M166,182 L180,171 L220,171 L234,182"/>
  <path class="mk-pz" d="M158,204 L190,206 L186,234 L156,229 Z"/>${specchio('<path class="mk-pz" d="M158,204 L190,206 L186,234 L156,229 Z"/>')}
  <circle class="mk-pz" cx="200" cy="252" r="13"/><circle class="mk-nucleo" cx="200" cy="252" r="5"/>
  <path d="M144,262 L176,276 L200,318 M256,262 L224,276 L200,318"/>
  <path class="mk-pz" d="M170,318 L230,318 L224,372 L176,372 Z"/><path d="M174,336 H226 M176,354 H224"/>
  <path class="mk-pz" d="M150,372 L250,372 L262,420 L138,420 Z"/><path d="M200,372 V420 M164,384 L170,410 M236,384 L230,410"/>
  <path class="mk-pz" d="M262,178 L322,168 L344,196 L334,242 L282,246 L268,214 Z"/><path d="M276,192 L330,184 M286,232 L330,228"/>
  <path class="mk-pz" d="M292,246 L322,246 L324,304 L294,306 Z"/><path d="M296,268 H322"/>
  <path class="mk-pz" d="M290,308 L328,304 L334,376 L298,382 Z"/><path d="M296,330 L330,326 M300,360 L332,356"/>
  <path class="mk-pz" d="M298,384 L332,379 L337,408 L303,413 Z"/><path d="M306,392 L332,388 M308,401 L334,397"/>`;

const SPALLA_DX = `<path class="mk-pz" d="M138,178 L78,168 L56,196 L66,242 L118,246 L132,214 Z"/><path d="M124,192 L70,184 M114,232 L70,228"/>`;

// Il braccio che colpisce: disegnato attorno a (0,0), il CSS lo sposta, lo ruota e lo ingrandisce
const BRACCIO = `
  <path class="mk-pz" d="M-38,50 L38,50 L46,96 L-30,112 Z"/><path d="M-34,72 L40,64"/>
  <path class="mk-pz" d="M-30,112 L46,96 L30,170 L-44,176 Z"/><path d="M-36,140 L38,128"/>
  <path class="mk-pz" d="M-40,46 L40,46 L34,70 L-34,70 Z"/>
  ${dito(-46, -104)}${dito(-22, -118)}${dito(2, -113)}${dito(26, -96, 18)}
  <path class="mk-pz" d="M-54,-40 L48,-40 L50,-26 L-56,-26 Z"/><path d="M-30,-40 V-26 M-6,-40 V-26 M20,-40 V-26"/>
  <path class="mk-pz" d="M50,8 L84,-26 L94,-16 L74,22 L52,42 Z"/><path d="M66,-8 L78,4"/>
  <path class="mk-pz" d="M-52,-30 L48,-30 L54,40 L32,60 L-34,60 L-56,40 Z"/>
  <circle cx="-2" cy="14" r="17"/><circle class="mk-nucleo" cx="-2" cy="14" r="6"/>
  <path d="M-44,-18 L-24,-8 M40,-18 L22,-6 M-40,40 L-20,30 M36,44 L18,32"/>`;

const SCIA = `<path d="M70,214 L150,300 M60,232 L132,322 M84,204 L170,286 M48,250 L112,338"/>`;
const CREPE = `<path d="M150,300 L96,262 L70,270 M150,300 L118,226 L124,196 M150,300 L210,246 L236,250 M150,300 L230,318 L262,346 M150,300 L176,384 L168,420 M150,300 L80,352 L50,350 M150,300 L104,402"/>`;

export const MECHA_SVG = `<svg class="mecha" viewBox="0 0 400 440" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
  <g class="mk-crepe">${CREPE}</g>
  <g class="mk-corpo">${CORPO}${SPALLA_DX}<g class="mk-testa">${TESTA}</g></g>
  <g class="mk-scia">${SCIA}</g>
  <g class="mk-braccio">${BRACCIO}</g>
</svg>`;
