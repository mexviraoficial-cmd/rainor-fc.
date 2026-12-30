/* Trofeos de Torneos FC: uno distinto por torneo, dibujado en SVG.
   Cambian la copa (4 formas), las asas (4), la base (3), el metal (8) y el emblema (5); el número del torneo va grabado en la base. */
const TROFEOS = (() => {
const METALES = {
  oro: ['#8a5a10', '#ffeaa6', '#f0b93a', '#94650f'], plata: ['#5f6675', '#ffffff', '#c5cbd6', '#6f7787'],
  bronce: ['#6a3612', '#ffd2a6', '#c87a3e', '#743f17'], azul: ['#16249a', '#cdd6ff', '#4d6bff', '#1a2ba8'],
  rosa: ['#73213c', '#ffd6e2', '#e27a9a', '#7f2c47'], esmeralda: ['#08543a', '#c8ffe6', '#2fc58a', '#0a5e40'],
  morado: ['#361a85', '#e6d6ff', '#9a6bff', '#3f1f95'], obsidiana: ['#07080c', '#7a8098', '#2c2f3b', '#07080c']
};
const ORDEN = ['oro', 'azul', 'plata', 'esmeralda', 'bronce', 'morado', 'rosa', 'obsidiana'];
const COPAS = [ // [forma, x izq del borde, y del borde, y del fondo, y del emblema]
  ['M17 8h30v9c0 13-6 22-15 24c-9-2-15-11-15-24z', 17, 8, 41, 21],
  ['M23 4h18l-2 30c-.5 6-3.5 9.5-7 10.5c-3.5-1-6.5-4.5-7-10.5z', 23, 4, 44.5, 19],
  ['M10 12h44c0 13-9 21-22 22c-13-1-22-9-22-22z', 10, 12, 34, 21],
  ['M21 4h22l5 12-8 24-8 5-8-5-8-24z', 21, 4, 45, 19]
];
const ASAS = [
  (x, y) => `<path d="M${x} ${y + 3}c-9 0-9 14 2 17M${64 - x} ${y + 3}c9 0 9 14-2 17" fill="none" stroke-width="3.2" stroke-linecap="round"/>`,
  (x, y) => `<path d="M${x} ${y + 1}c-7-1-11 3-11 8c3-2 6-2 9 0c-3 1-5 3-5 6c3-2 6-2 8-1zM${64 - x} ${y + 1}c7-1 11 3 11 8c-3-2-6-2-9 0c3 1 5 3 5 6c-3-2-6-2-8-1z" stroke="none"/>`,
  () => '',
  (x, y) => `<path d="M${x} ${y + 3}h-8v10l9 8M${64 - x} ${y + 3}h8v10l-9 8" fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`
];
const EMBLEMAS = [
  (y) => `<path d="M32 ${y - 6}l1.8 3.8 4.2.5-3.1 2.9.8 4.1-3.7-2-3.7 2 .8-4.1-3.1-2.9 4.2-.5z"/>`,
  (y) => `<circle cx="32" cy="${y}" r="5.5"/><path d="M32 ${y - 2.4}l2.3 1.7-.9 2.7h-2.8l-.9-2.7z" fill="#fff" fill-opacity=".8"/>`,
  (y) => `<path d="M25.5 ${y + 4}l-1-8 4.2 3.2L32 ${y - 5}l3.3 4.2 4.2-3.2-1 8z"/>`,
  (y) => `<path d="M33.5 ${y - 7}l-6 8h4l-2 7 7-9h-4.3z"/>`,
  (y) => `<text x="32" y="${y + 4}" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="900" font-size="12">R</text>`
];
const BASES = [
  (n, m) => `<rect x="19" y="59" width="26" height="6" rx="1.5" fill="url(#tm-${m})"/><rect x="13" y="65" width="38" height="13" rx="2.5" fill="url(#tb)"/><rect x="21" y="68" width="22" height="7" rx="1.5" fill="url(#tm-${m})"/><text x="32" y="73.6" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="900" font-size="6.2" fill="${['obsidiana', 'azul', 'morado'].includes(m) ? '#fff' : '#0b0c11'}">${n}</text>`,
  (n, m) => `<path d="M21 59h22l4 8H17z" fill="url(#tm-${m})"/><rect x="11" y="67" width="42" height="11" rx="5.5" fill="url(#tb)"/><text x="32" y="75.4" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="900" font-size="7" fill="${METALES[m][1]}">${n}</text>`,
  (n, m) => `<rect x="22" y="59" width="20" height="5" rx="1" fill="url(#tm-${m})"/><path d="M18 64h28l5 7-5 7H18l-5-7z" fill="url(#tb)" stroke="url(#tm-${m})" stroke-width="1.4"/><text x="32" y="74" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="900" font-size="7" fill="${METALES[m][1]}">${n}</text>`
];
const datosTrofeo = n => { const i = Math.max(1, n | 0) - 1, v = Math.floor(i / 16);
  return { copa: i % 4, asa: Math.floor(i / 4) % 4, base: (i + Math.floor(i / 4) + v) % 3, metal: ORDEN[(i * 3 + v * 5) % 8], emblema: (i * 2 + 1 + v) % 5 }; };
const defsTrofeos = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${Object.entries(METALES).map(([k, c]) => `<linearGradient id="tm-${k}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${c[0]}"/><stop offset=".32" stop-color="${c[1]}"/><stop offset=".55" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient>`).join('')}<linearGradient id="tb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3a3f52"/><stop offset="1" stop-color="#14161f"/></linearGradient></defs></svg>`;
const trofeo = (n, titulo) => { const d = datosTrofeo(n), [forma, x, y, fondo, ey] = COPAS[d.copa], m = d.metal, oscuro = m === 'obsidiana';
  return `<svg class="trofeo" viewBox="0 0 64 80" role="img" aria-label="${titulo || `Trofeo del Torneo ${n}`}"><ellipse cx="32" cy="78.6" rx="21" ry="1.6" fill="#000" opacity=".45"/>`
    + `<g fill="url(#tm-${m})" stroke="url(#tm-${m})">${ASAS[d.asa](x, y)}</g>`
    + `<path d="M29.4 ${fondo - 1}h5.2l-.7 ${57 - fondo}h-3.8z" fill="url(#tm-${m})"/><ellipse cx="32" cy="${(fondo + 57) / 2}" rx="4.2" ry="2.2" fill="url(#tm-${m})"/>`
    + BASES[d.base](n, m)
    + `<path d="${forma}" fill="url(#tm-${m})"/><rect x="${x - 1}" y="${y - 1.4}" width="${66 - 2 * x}" height="2.8" rx="1.4" fill="${METALES[m][1]}" opacity=".9"/>`
    + `<path d="M${x + 4.5} ${y + 4}q-1 ${(fondo - y) * .45} ${3} ${(fondo - y) * .7}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>`
    + `<g fill="${oscuro ? '#f0b93a' : '#0b0c11'}" fill-opacity="${oscuro ? 1 : .38}">${EMBLEMAS[d.emblema](ey)}</g></svg>`; };

return { trofeo, defsTrofeos, datosTrofeo };
})();
