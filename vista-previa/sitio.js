(async () => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pon = (s, t) => $$(s).forEach(e => e.textContent = t);
const y = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a.at(-1) : String(a[0]);
const foto = (n, s, alt = '') => `<img src="../img/${n}-900.webp" srcset="../img/${n}-480.webp 480w,img/${n}-900.webp 900w,img/${n}.webp 1600w" sizes="${s}" width="1600" height="1050" loading="lazy" decoding="async" alt="${esc(alt)}">`;
/* Imágenes propias de noticias/eventos: versión chica para celular */
const chica = u => /^img\/noticias\/[\w-]+\.webp$/.test(u) ? ` srcset="${u.replace('.webp', '-480.webp')} 480w,${u} 960w" sizes="(max-width:720px) 100vw,(max-width:1240px) 50vw,25vw"` : '';
const FOTOS = ['corona', 'equipo', 'red', 'duelo', 'celular', 'pase', 'reto'];
const calma = matchMedia('(prefers-reduced-motion:reduce)'), anim = document.documentElement.classList.contains('anim');
const fino = matchMedia('(hover:hover) and (pointer:fine)');
/* Fechas: se escriben en hora del centro de México */
const hora = f => f ? new Date(f + (f.length === 10 ? 'T00:00' : '') + ':00-06:00') : null;
const dia = d => d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }).replace('.', '');
const diaH = d => `${dia(d)}, ${d.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' }).replace(/\.$/, '')}`;
const falta = ms => { const m = Math.max(0, Math.ceil(ms / 60000)); return m >= 1440 ? `${Math.floor(m / 1440)} d ${Math.floor(m % 1440 / 60)} h` : m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };

/* Menú, encabezado, barra de avance y botón para subir */
const cab = $('header'), abre = $('#abre'), menu = v => { cab.classList.toggle('abierto', v); abre.setAttribute('aria-expanded', v); };
abre.onclick = () => menu(!cab.classList.contains('abierto')); $$('nav a').forEach(a => a.onclick = () => menu(false)); addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
{
  const barra = $('.progreso'), arriba = $('.arriba'); let pend = false;
  const pinta = () => { pend = false; const h = document.documentElement, p = h.scrollTop / Math.max(1, h.scrollHeight - innerHeight); barra.style.transform = `scaleX(${p})`; cab.classList.toggle('solido', scrollY > 20); arriba.classList.toggle('ver', scrollY > innerHeight * 1.2); };
  /* Menú: se oculta al bajar y vuelve al subir (umbral de 8 px para no temblar) */
  let yAnt = scrollY;
  const esconde = () => { const y = scrollY, abierto = cab.classList.contains('abierto') || !!$('.drop.abierto') || cab.contains(document.activeElement);
    if (Math.abs(y - yAnt) < 8) return; cab.classList.toggle('oculto', y > yAnt && y > 240 && !abierto); yAnt = y; };
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(() => { pinta(); esconde(); }); } }, { passive: true }); pinta();
}

/* Cada bloque del menú abre su apartado como una página aparte, desde arriba */
{
  const panes = $$('.panel'), navs = $$('nav#menu a[href^="#"]');
  /* Al cambiar de apartado: la página actual sale hacia arriba y la nueva entra desde abajo
     (View Transitions; donde no existe, el apartado entra con la animación .entra de siempre) */
  const vt = !!document.startViewTransition && anim;
  const abrir = (id, destino, primera) => {
    const p = panes.find(x => x.id === id) || panes[0];
    if (vt && !primera && p.hidden) { const t = document.startViewTransition(() => cambia(p, destino, true)); t.finished.catch(() => {}); }
    else cambia(p, destino, false);
  };
  const cambia = (p, destino, conVt) => {
    panes.forEach(x => { const ok = x === p; if (ok && x.hidden && !conVt) { x.classList.remove('entra'); void x.offsetWidth; x.classList.add('entra'); } x.hidden = !ok; });
    document.dispatchEvent(new CustomEvent('apartado', { detail: p }));
    const hash = p.id === 'portada' ? 'inicio' : p.id;
    navs.forEach(a => { const ok = a.getAttribute('href') === '#' + hash; a.classList.toggle('aqui', ok); ok ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    $$('.drop').forEach(d => d.querySelector('.drop-b').classList.toggle('aqui', !!d.querySelector('a.aqui')));
    if (destino && destino !== p) requestAnimationFrame(() => destino.scrollIntoView({ behavior: calma.matches ? 'auto' : 'smooth', block: 'start' }));
    else scrollTo({ top: 0, behavior: 'instant' });
    history.replaceState(null, '', destino && destino !== p && destino.id ? '#' + destino.id : hash === 'inicio' ? location.pathname + location.search : '#' + hash);
  };
  /* Busca en qué apartado está lo que se pidió */
  const ve = h => { if (!h || h === 'inicio' || h === 'contenido') return ['portada', null]; const el = document.getElementById(h); const p = el?.closest('.panel'); return p ? [p.id, el] : null; };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; if (a.classList.contains('arriba')) { e.preventDefault(); scrollTo({ top: 0, behavior: calma.matches ? 'auto' : 'smooth' }); return; } const r = ve(a.getAttribute('href').slice(1)); if (!r) return; e.preventDefault(); menu(false); abrir(r[0], r[1]); });
  const r = ve(location.hash.slice(1)) || ['portada', null]; abrir(r[0], r[1], true);
  addEventListener('hashchange', () => { const r = ve(location.hash.slice(1)); if (r) abrir(r[0], r[1]); });
}

/* Menú desplegable de Torneos (Mundial 2026, Champions y creadores) */
{
  const D = $$('.drop'), cierra = () => D.forEach(d => { d.classList.remove('abierto'); d.querySelector('.drop-b').setAttribute('aria-expanded', 'false'); });
  D.forEach(d => { const b = d.querySelector('.drop-b');
    b.onclick = e => { e.stopPropagation(); const ab = !d.classList.contains('abierto'); cierra(); d.classList.toggle('abierto', ab); b.setAttribute('aria-expanded', ab); };
    d.querySelectorAll('.drop-m a').forEach(a => a.addEventListener('click', () => { cierra(); d.classList.add('listo'); a.blur(); }));
    d.addEventListener('pointerleave', () => d.classList.remove('listo')); });
  document.addEventListener('click', e => { if (!e.target.closest('.drop')) cierra(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') cierra(); });
}

/* Portada: se desliza con el dedo, el mouse, los puntos o las flechas, y avanza sola */
{
  const riel = $('.riel'), sl = $$('.s'), n = sl.length, pts = $$('.puntos button'), pase = $('.pase'); let act = 0, x0 = null, l0 = 0, movio = false;
  const ir = i => riel.scrollTo({ left: ((i % n) + n) % n * riel.clientWidth, behavior: calma.matches ? 'auto' : 'smooth' });
  /* Si el Inicio estaba oculto al cargar (se abrió otra sección), el carrusel mide 0 de ancho: se espera a que se vea */
  const mira = () => { if (!riel.clientWidth) return; const a = Math.max(0, Math.min(n - 1, Math.round(riel.scrollLeft / riel.clientWidth))); if (a === act && sl[a].classList.contains('act')) return; act = a; pts.forEach((b, i) => b.setAttribute('aria-current', i === act)); sl.forEach((s, i) => s.classList.toggle('act', i === act)); };
  riel.addEventListener('scroll', mira, { passive: true }); act = -1; mira(); riel.classList.add('vivo');
  /* Cuando el carrusel vuelve a verse (al regresar al Inicio) se marca otra vez la foto activa, con sus letras */
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (riel.clientWidth && !riel.querySelector('.s.act')) { act = -1; mira(); } }).observe(riel);
  pts.forEach((b, i) => { b.onclick = () => ir(i); b.querySelector('i').addEventListener('animationend', () => { if (b.getAttribute('aria-current') === 'true') ir(act + 1); }); });
  /* Se detiene cuando la portada no se ve o la pestaña está oculta */
  new IntersectionObserver(e => pase.classList.toggle('quieto', !e[0].isIntersecting)).observe(pase);
  { let tt; pase.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; pase.classList.add('tocado'); clearTimeout(tt); tt = setTimeout(() => pase.classList.remove('tocado'), 6000); }, { passive: true }); }
  document.addEventListener('visibilitychange', () => pase.classList.toggle('quieto', document.hidden));
  riel.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && e.target === riel) { e.preventDefault(); ir(act + d); } };
  riel.onpointerdown = e => { if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; l0 = riel.scrollLeft; movio = false; };
  addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; if (!movio && Math.abs(d) > 6) { movio = true; riel.classList.add('jala'); } if (movio) riel.scrollLeft = l0 - d; });
  addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0, i = Math.round(l0 / riel.clientWidth); x0 = null; if (!movio) return; ir(Math.abs(d) > 60 ? Math.max(0, Math.min(n - 1, i - Math.sign(d))) : i); setTimeout(() => riel.classList.remove('jala'), calma.matches ? 0 : 600); });
  riel.addEventListener('click', e => { if (movio) { e.preventDefault(); movio = false; } }, true); riel.addEventListener('dragstart', e => e.preventDefault());
}

/* Datos: si un archivo tiene un error, lo demás sigue funcionando */
const lee = n => fetch('datos/' + n + '.json', { cache: 'no-cache' }).then(r => r.json()).catch(e => (console.error('Revisa datos/' + n + '.json:', e.message), null));
let [torneos, grupos, campeones, videos, eventos, noticias, ucl, mundial] = await Promise.all(['torneos', 'grupos', 'campeones', 'videos', 'eventos', 'noticias', 'champions', 'mundial'].map(lee));

/* Entre bloque y bloque se cede el turno al navegador: así la entrada de la página sigue fluida
   mientras se arman las secciones (antes se armaba todo de golpe, ~220 ms sin pintar) */
const pausa = () => new Promise(r => (window.scheduler?.yield ? scheduler.yield().then(r) : setTimeout(r, 0)));
await pausa();
/* Campeones, cifras y salón de la fama */
if (campeones?.length) {
  const C = [...campeones].reverse(), d = $('#ficha'); let n = 0;
  pon('[data-campeon]', C[0].jugador); pon('[data-campeon-num]', C[0].torneo); pon('[data-resumen]', `${C.length} torneos jugados`);
  /* Lista de campeones: el último arriba, destacado; los demás como línea de tiempo. "2.º título" sale cuando alguien repite */
  const veces = {}, nTit = new Map(); campeones.forEach(c => { veces[c.jugador] = (veces[c.jugador] || 0) + 1; nTit.set(c, veces[c.jugador]); });
  const tit = c => nTit.get(c) > 1 ? `<span class="cp-x">${nTit.get(c)}.º título</span>` : '';
  /* Recuadro del campeón elegido (con su póster de fondo) + línea de tiempo. Al tocar una fila, el recuadro cambia a ese campeón; tocar el recuadro abre el póster grande */
  const ol = $('[data-lista]');
  ol.insertAdjacentHTML('beforebegin', `<div class="cp-panel" aria-live="polite"><button type="button" class="cp-top" data-i="0"><img class="cp-cara" alt="" width="1752" height="2336" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="cp-gigante" aria-hidden="true"></span><span class="cp-rayos" aria-hidden="true"><i></i><i></i><i></i></span><img class="cp-ilu" alt="" width="1752" height="2336" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="cp-numfondo" aria-hidden="true"></span><span class="cp-firma"></span><span class="cp-nom"></span><span class="cp-info"><span class="cp-dato"></span><span class="cp-xs"></span></span></button></div>`);
  ol.innerHTML = C.map((c, i) => `<li><button type="button" data-cp="${i}" aria-pressed="${i === 0}" aria-label="${esc(c.jugador)}, torneo ${c.torneo}"><span class="cp-n">${c.torneo}</span><span class="cp-nom">${esc(c.jugador)}</span>${tit(c)}</button></li>`).join('');
  const cpPanel = $('.cp-panel'), cpTop = cpPanel.querySelector('.cp-top');
  const eligeCampeon = (i, anima) => { const c = C[i], qui = i === 0 ? 'Último campeón' : 'Campeón';
    cpTop.dataset.i = i; cpTop.setAttribute('aria-label', `${qui}: ${c.jugador}, torneo ${c.torneo}. Ver su póster`);
    cpTop.querySelector('.cp-firma').textContent = qui; cpTop.querySelector('.cp-nom').textContent = c.jugador; cpTop.querySelector('.cp-gigante').textContent = c.jugador;
    cpTop.querySelector('.cp-numfondo').textContent = c.torneo; cpTop.querySelector('.cp-xs').innerHTML = tit(c);
    cpTop.querySelector('.cp-dato').textContent = `Torneo ${c.torneo}${c.jugadores ? ` · ${c.jugadores} jugadores` : ''}`;
    cpTop.querySelectorAll('.cp-ilu,.cp-cara').forEach(im => { if (c.ilustracion) { im.src = c.ilustracion; im.hidden = false; } else im.hidden = true; });
    ol.querySelectorAll('[data-cp]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.cp === i));
    if (anima) { cpPanel.classList.remove('cambia'); void cpPanel.offsetWidth; cpPanel.classList.add('cambia'); } };
  eligeCampeon(0);
  ol.addEventListener('click', e => { const b = e.target.closest('[data-cp]'); if (b) eligeCampeon(+b.dataset.cp, true); });
  const precarga = e => { const b = e.target.closest && e.target.closest('[data-cp]'), c = b && C[+b.dataset.cp]; if (c && c.ilustracion && !c._pre) { c._pre = 1; new Image().src = c.ilustracion; } };
  ol.addEventListener('pointerover', precarga); ol.addEventListener('focusin', precarga);
  if ($('[data-tri]')) $('[data-tri]').innerHTML = C.slice(0, 3).map((c, i) => c.ilustracion
    ? `<button type="button" class="k tilt ilu" data-i="${i}"><img class="ilu-img" src="${esc(c.ilustracion)}" width="900" height="1200" alt="" loading="lazy" decoding="async" onerror="this.src='../img/${FOTOS[i]}-900.webp';this.onerror=null;this.closest('.ilu').classList.add('sin')"><span class="ilu-tag">Ilustración creada con IA</span><div class="ilu-tx"><p>Torneo ${c.torneo}${c.apodo ? ` · ${esc(c.apodo)}` : ''}</p><h3 class="a nick">${esc(c.jugador)}</h3><span class="b">Ver torneo</span></div></button>`
    : `<button type="button" class="k tilt" data-i="${i}">${foto(FOTOS[i], '(max-width:720px) 130vw,33vw')}<p>Torneo ${c.torneo}</p><h3 class="a nick">${esc(c.jugador)}</h3><span class="b">Ver torneo</span></button>`).join('');
  const llena = () => { const c = C[n], o = campeones.filter(x => x.jugador === c.jugador && x !== c).map(x => x.torneo); d.querySelector('.fi').innerHTML = c.ilustracion ? `<img class="fi-ilu" src="${esc(c.ilustracion)}" width="864" height="1152" decoding="async" referrerpolicy="no-referrer" alt="Póster de ${esc(c.jugador)}, creado con IA" onerror="this.onerror=null;this.src='../img/${FOTOS[n % 5]}-900.webp'">` : foto(FOTOS[n % 5], '520px'); $('#ft').textContent = 'Torneo ' + c.torneo; d.querySelector('dl').innerHTML = [['Campeón', c.jugador], ['Jugadores', c.jugadores], ['Premio', c.premio || '1 pase estelar'], ['También ganó', o.length && 'Torneo ' + y(o)]].filter(x => x[1]).map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join(''); d.querySelector('[data-f="-1"]').disabled = n === C.length - 1; d.querySelector('[data-f="1"]').disabled = n === 0; };
  $$('[data-i]').forEach(b => b.onclick = () => { n = +b.dataset.i; llena(); d.showModal(); });
  d.onclick = e => { const f = e.target.closest('[data-f]')?.dataset.f; if (e.target === d || f === '0') d.close(); else if (f) { n = Math.max(0, Math.min(C.length - 1, n - f)); llena(); } };
  const reales = campeones.filter(c => c.jugador && !/por confirmar/i.test(c.jugador)), cuenta = {};
  reales.forEach(c => cuenta[c.jugador] = (cuenta[c.jugador] || 0) + 1);
  const cifra = { torneos: campeones.length, participaciones: campeones.reduce((s, c) => s + (+c.jugadores || 0), 0), distintos: Object.keys(cuenta).length };
  $$('[data-cuenta]').forEach(b => { const k = b.dataset.cuenta; b.dataset.fin = cifra[k] ?? +k; b.textContent = (anim ? 0 : +b.dataset.fin).toLocaleString('es-MX') + (b.dataset.suf || ''); });
  /* Cifras: debajo de cada número, un adorno hecho con los mismos datos reales */
  { const cel = $$('.cifras>div'), orden = [...campeones].sort((a, b) => a.torneo - b.torneo), maxJ = Math.max(1, ...orden.map(c => +c.jugadores || 0));
    const copa = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5h3zM6 7v1a2 2 0 0 0 1 1.7V7zm11 0v2.7A2 2 0 0 0 18 8V7z"/></svg>';
    const pinta = (i, cls, html) => cel[i]?.insertAdjacentHTML('beforeend', `<ol class="cf-v ${cls}" aria-hidden="true">${html}</ol>`);
    pinta(0, 'cf-tor', orden.map((c, k) => `<li style="--n:${k}" title="Torneo ${c.torneo}"></li>`).join('') + `<li class="cf-prox" style="--n:${orden.length}" title="Torneo ${orden.length + 1}: fecha por anunciar"></li>`);
    pinta(1, 'cf-bar', orden.map((c, k) => `<li style="--n:${k};--h:${((+c.jugadores || 0) / maxJ).toFixed(3)}" title="Torneo ${c.torneo} · ${+c.jugadores || 0} jugadores"></li>`).join(''));
    pinta(2, 'cf-cop', Object.entries(cuenta).map(([j, v], k) => `<li style="--n:${k}"${v > 1 ? ' class="cf-oro"' : ''} title="${esc(j)}${v > 1 ? ` · ${v} títulos` : ''}">${copa}${v > 1 ? `<i>${v}</i>` : ''}</li>`).join(''));
    cel[3]?.insertAdjacentHTML('beforeend', `<ul class="cf-v cf-red" aria-label="Redes de Rainor FC">${$$('.redes.en-cab li').map((li, k) => `<li style="--n:${k}">${li.innerHTML}</li>`).join('')}</ul>`);
    const cf = $('.cifras'); if (cf && matchMedia('(hover:hover)').matches) cf.addEventListener('pointermove', e => { const d = e.target.closest('.cifras>div'); if (!d) return; const r = d.getBoundingClientRect(); d.style.setProperty('--x', e.clientX - r.left + 'px'); d.style.setProperty('--y', e.clientY - r.top + 'px'); }, { passive: true }); }
  /* Salón de la fama: los 5 primeros y un botón para ver a todos los campeones */
  const top = Object.entries(cuenta).sort((a, b) => b[1] - a[1] || reales.findLastIndex(c => c.jugador === b[0]) - reales.findLastIndex(c => c.jugador === a[0])), max = top[0]?.[1] || 1;
  const cuales = j => reales.filter(c => c.jugador === j).map(c => c.torneo);
  const ILU = Object.fromEntries(campeones.filter(c => c.ilustracion).map(c => [c.jugador, c.ilustracion]));
  $('[data-fama]').innerHTML = top.map(([j, v], i) => `<li${i >= 5 ? ' class="extra"' : ''}><span>${i + 1}</span>${ILU[j] ? `<img class="av" src="${esc(ILU[j])}" width="48" height="48" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" onerror="this.onerror=null;this.removeAttribute('src')">` : '<i class="av"></i>'}<div class="nb"><span>${esc(j)} <small>Torneo${cuales(j).length > 1 ? 's' : ''} ${y(cuales(j))}</small></span><i style="--w:${Math.max(8, v / max * 100)}%;--d:${Math.min(i, 5) * .1}s"></i></div><b>${v}</b></li>`).join('');
  const fama = $('.fama'), mas = $('[data-mas]');
  if (top.length > 5) { mas.hidden = false; mas.querySelector('span').textContent = `Ver los ${top.length} campeones`; mas.onclick = () => { const ab = !fama.classList.contains('todos'); fama.classList.toggle('todos', ab); mas.setAttribute('aria-expanded', ab); mas.querySelector('span').textContent = ab ? 'Ver menos' : `Ver los ${top.length} campeones`; if (!ab) fama.scrollIntoView({ behavior: calma.matches ? 'auto' : 'smooth', block: 'nearest' }); }; }
  /* Trofeo único de cada torneo junto a su campeón */
  const hayT = typeof TROFEOS !== 'undefined', filas = $$('[data-fama] li');
  if (hayT && !document.getElementById('trofeos-defs')) document.body.insertAdjacentHTML('afterbegin', TROFEOS.defsTrofeos().replace('<svg ', '<svg id="trofeos-defs" '));
  const copas = (j, t) => hayT ? `<span class="tr">${cuales(j).map(n => TROFEOS.trofeo(n, t ? `Trofeo del Torneo ${n}` : '')).join('')}</span>` : '';
  filas.forEach((li, i) => { li.dataset.i = i; li.tabIndex = 0; li.querySelector(':scope>b').insertAdjacentHTML('beforebegin', copas(top[i][0], 1)); });
  /* Gráfica de pastel: una rebanada por torneo, juntas por campeón; al elegir un campeón (en la lista o en la gráfica) se resalta */
  const pastel = $('[data-pastel]');
  if (pastel && top.length) {
    const total = top.reduce((s, [, v]) => s + v, 0), R = 96, r = 60, C = 100;
    const pt = (a, d) => `${(C + d * Math.cos(a)).toFixed(2)} ${(C + d * Math.sin(a)).toFixed(2)}`;
    let k = 0; const trozos = [];
    top.forEach(([j, v], i) => cuales(j).forEach(n => { const a0 = (k / total - .25) * 2 * Math.PI, a1 = ((k + 1) / total - .25) * 2 * Math.PI; k++;
      trozos.push(`<path d="M${pt(a0, R)}A${R} ${R} 0 0 1 ${pt(a1, R)}L${pt(a1, r)}A${r} ${r} 0 0 0 ${pt(a0, r)}Z" data-i="${i}" class="${v > 1 ? 'p2' : 'p1'}" style="--d:${(k * .03).toFixed(2)}s"><title>Torneo ${n}: ${esc(j)}</title></path>`); }));
    const dos = top.filter(([, v]) => v > 1).length;
    pastel.innerHTML = `<div class="pastel-g"><svg viewBox="0 0 200 200" role="img" aria-label="Títulos por campeón: ${total} torneos, ${top.length} campeones; ${dos} con 2 títulos">${trozos.join('')}</svg><div class="pastel-c" aria-live="polite"></div></div><p class="pastel-l"><span><i class="p2"></i>2 títulos</span><span><i class="p1"></i>1 título</span></p>`;
    const caja = pastel.querySelector('.pastel-c'), base = `<b>${total}</b><span>torneos<br>${top.length} campeones</span>`;
    let fijo = null;
    let alMarcar = () => {};
    const elige = i => { alMarcar(i); pastel.classList.toggle('sel', i != null); pastel.querySelectorAll('path').forEach(p => p.classList.toggle('on', +p.dataset.i === i)); filas.forEach(f => f.classList.toggle('on', +f.dataset.i === i));
      if (i == null) { caja.innerHTML = base; return; } const [j, v] = top[i];
      caja.innerHTML = `${copas(j)}<b>${esc(j)}</b><span>${v} de ${total} títulos · ${Math.round(v / total * 100)}%</span>`; };
    elige(null);
    const sobre = i => { if (fijo == null) elige(i); }, fuera = () => { if (fijo == null) elige(null); };
    const toca = i => { fijo = fijo === i ? null : i; elige(fijo); };
    pastel.querySelectorAll('path').forEach(p => { p.addEventListener('pointerenter', () => sobre(+p.dataset.i)); p.addEventListener('click', () => toca(+p.dataset.i)); });
    pastel.addEventListener('pointerleave', fuera);
    filas.forEach(f => { const i = +f.dataset.i; f.addEventListener('pointerenter', () => sobre(i)); f.addEventListener('pointerleave', fuera); f.addEventListener('focus', () => sobre(i)); f.addEventListener('blur', fuera); f.addEventListener('click', () => toca(i)); });
    /* Avatares de todos los campeones alrededor de la gráfica: se pueden elegir */
    let k2 = 0;
    const avs = top.map(([j, v], i) => { const a = ((k2 + v / 2) / total - .25) * 2 * Math.PI; k2 += v;
      return `<button type="button" class="pastel-av" data-i="${i}" aria-pressed="false" aria-label="Ver a ${esc(j)}" style="left:${(50 + 44.5 * Math.cos(a)).toFixed(2)}%;top:${(50 + 44.5 * Math.sin(a)).toFixed(2)}%">${ILU[j] ? `<img src="${esc(ILU[j])}" width="48" height="48" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" onerror="this.onerror=null;this.removeAttribute('src')">` : ''}</button>`; }).join('');
    pastel.querySelector('.pastel-g').insertAdjacentHTML('beforeend', avs);
    /* Debajo: un póster por campeón en carrusel; también se puede elegir */
    const flecha = d => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${d ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    fama.insertAdjacentHTML('beforeend', `<div class="fama-carr"><div class="fc-cab"><p class="ceja">Póster de cada campeón</p><div class="vred-f"><button type="button" class="vf" data-d="-1" aria-label="Pósters anteriores">${flecha(0)}</button><button type="button" class="vf" data-d="1" aria-label="Más pósters">${flecha(1)}</button></div></div><div class="fc-riel" tabindex="0" aria-label="Pósters de los campeones">${top.map(([j, v], i) => { const t = cuales(j);
      return `<button type="button" class="fc-p" data-i="${i}" aria-pressed="false"><img src="${esc(ILU[j] || '../img/duelo-480.webp')}" width="432" height="576" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="Póster de ${esc(j)}" onerror="this.onerror=null;this.src='../img/duelo-480.webp'"><span class="fc-t"><b>${esc(j)}</b><small>Torneo${t.length > 1 ? 's' : ''} ${y(t)}</small>${copas(j)}</span></button>`; }).join('')}</div></div>`);
    const riel = fama.querySelector('.fc-riel'), posters = [...riel.querySelectorAll('.fc-p')], botAv = [...pastel.querySelectorAll('.pastel-av')], [ant, sig] = fama.querySelectorAll('.fama-carr .vf');
    const suave = calma.matches ? 'auto' : 'smooth';
    const tope = () => { const max = riel.scrollWidth - riel.clientWidth - 2; ant.disabled = riel.scrollLeft <= 2; sig.disabled = riel.scrollLeft >= max; };
    fama.querySelector('.fama-carr .vred-f').addEventListener('click', e => { const b = e.target.closest('button'); if (b) riel.scrollBy({ left: +b.dataset.d * riel.clientWidth * .9, behavior: suave }); });
    riel.addEventListener('scroll', tope, { passive: true }); requestAnimationFrame(tope);
    alMarcar = i => { [...botAv, ...posters].forEach(b => { b.classList.toggle('on', +b.dataset.i === i); b.setAttribute('aria-pressed', +b.dataset.i === fijo); });
      const p = posters[i]; if (p && fijo === i) riel.scrollTo({ left: p.offsetLeft - (riel.clientWidth - p.clientWidth) / 2, behavior: suave }); };
    [...botAv, ...posters].forEach(b => { const i = +b.dataset.i; b.addEventListener('click', () => toca(i)); b.addEventListener('pointerenter', () => sobre(i)); b.addEventListener('pointerleave', fuera); b.addEventListener('focus', () => sobre(i)); b.addEventListener('blur', fuera); });
  }
}

$$('[data-cuenta]').forEach(b => { if (b.dataset.fin) return; b.dataset.fin = +b.dataset.cuenta || 0; b.textContent = (anim ? 0 : +b.dataset.fin) + (b.dataset.suf || ''); });

await pausa();
/* Próximo torneo: el que ya empezó se quita solo, con cuenta regresiva */
if (torneos) {
  const prox = () => torneos.filter(t => !t.fecha || hora(t.fecha) > Date.now()).sort((a, b) => (hora(a.fecha) ?? Infinity) - (hora(b.fecha) ?? Infinity));
  const caja = $('[data-prox]'), lista = prox(), t = lista[0];
  const tarjeta = t => { const f = hora(t.fecha), g = t.lugares % 4 ? '' : `${t.lugares / 4} grupos de 4`;
    return `<article class="k tor" data-n="${esc(t.numero)}"><img class="tor-pase" src="../img/premio-pase.webp" width="431" height="478" alt="" loading="lazy" decoding="async"><div class="top"><span class="chip on">Próximo</span><span class="chip">${f ? diaH(f) : 'Fecha por anunciar'}</span></div><h3 class="a">Torneo ${esc(t.numero)}</h3>${f ? `<div class="reloj" data-reloj="${esc(t.fecha)}">${['Días', 'Horas', 'Min', 'Seg'].map(x => `<div><b>00</b><span>${x}</span></div>`).join('')}</div>` : '<p class="espera"><i><span></span></i>Fecha por anunciar. Te avisamos en Discord.</p>'}<dl>${[['Lugares', t.lugares], ['Entrada', t.entrada], ['Premio', t.premio], ['Formato', g]].filter(x => x[1]).map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl><a class="dc-btn dc-btn--chico" href="https://discord.gg/4aphfzBJG"><svg width="18" height="18" aria-hidden="true"><use href="#i-discord"/></svg>Únete al Discord</a></article>`; };
  caja.innerHTML = (t ? tarjeta(t) : '') + (lista[1] ? lista.slice(1, 2).map(tarjeta).join('') : `<div class="k aviso"><div><h3 class="a">${t ? 'Después del ' + esc(t.numero) : 'Pronto, el siguiente'}</h3><p>Los torneos se anuncian primero en Discord. Activa las notificaciones para apartar tu lugar antes que nadie.</p></div><a class="dc-btn dc-btn--chico" href="https://discord.gg/4aphfzBJG"><svg width="18" height="18" aria-hidden="true"><use href="#i-discord"/></svg>Únete al Discord</a></div>`);
  /* Portada: cuenta regresiva grande en la primera diapositiva */
  const rp = $('[data-reloj-portada]');
  if (rp) rp.innerHTML = t && hora(t.fecha) ? `<div class="reloj reloj--portada" data-reloj="${esc(t.fecha)}">${['días', 'horas', 'min', 'seg'].map(x => `<div><b>00</b><span>${x}</span></div>`).join('')}</div>` : '<p class="fecha-p">Fecha por anunciar</p>';
  /* Portada: cuenta regresiva del premio cuando el torneo tiene fecha */
  const hp = $('[data-hp-cuenta]'), hpE = $('[data-hp-eti]');
  if (hpE && t) hpE.innerHTML = `Torneo <span data-num>${esc(t.numero)}</span> · ${esc(t.entrada || 'Gratis')} · ${esc(t.lugares)} lugares`;
  if (hp && t && hora(t.fecha)) hp.innerHTML = `<div class="reloj reloj--portada" data-reloj="${esc(t.fecha)}">${['días', 'horas', 'min', 'seg'].map(x => `<div><b>00</b><span>${x}</span></div>`).join('')}</div>`;
  const relojes = $$('[data-reloj]'), late = () => relojes.forEach(r => { let s = Math.max(0, Math.floor((hora(r.dataset.reloj) - Date.now()) / 1000)); const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60]; r.querySelectorAll('b').forEach((b, i) => { const x = String(v[i]).padStart(2, '0'); if (b.textContent !== x) { b.textContent = x; if (anim) { b.classList.remove('tic'); void b.offsetWidth; b.classList.add('tic'); } } }); });
  if (relojes.length) { late(); setInterval(late, 1000); }
  const cabeza = () => { const t = prox()[0], f = t && hora(t.fecha); pon('[data-num]', t ? t.numero : Math.max(0, ...torneos.map(t => t.numero)) + 1); pon('[data-fecha]', f && !isNaN(f) ? `${diaH(f)}. Faltan ${falta(f - Date.now())}` : 'Fecha por anunciar'); };
  cabeza(); setInterval(cabeza, 20000);
  if (t?.fecha) { const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Event', name: `Rainor FC, torneo ${t.numero} de FC Mobile`, startDate: t.fecha + ':00-06:00', eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled', location: { '@type': 'VirtualLocation', url: 'https://discord.gg/4aphfzBJG' }, organizer: { '@type': 'Organization', name: 'Rainor FC' } }); document.head.append(s); }
}

await pausa();
const COPA = '<svg class="ll-copa" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5h3zM6 7v1a2 2 0 0 0 1 1.7V7zm11 0v2.7A2 2 0 0 0 18 8V7z"/></svg>';
/* Grupos: la tabla sale de los marcadores */
const aviso = '<li class="av"><h3 class="a">No te pierdas <em>un partido</em></h3><p>Avisos en Discord</p><a class="dc-btn dc-btn--chico" href="https://discord.gg/4aphfzBJG"><svg width="18" height="18" aria-hidden="true"><use href="#i-discord"/></svg>Únete al Discord</a></li>';
/* Equipo con su bandera a la izquierda, como los escudos en los calendarios de esports */
const eq = n => { const m = /^([^\p{L}\s]+)\s+(.+)$/u.exec(n); return m ? `<span class="eq"><i aria-hidden="true">${m[1]}</i>${esc(m[2])}</span>` : `<span class="eq">${esc(n)}</span>`; };
$('[data-sigue]').innerHTML = aviso;
if (grupos) {
  const PARES = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]], L = Object.keys(grupos), res = m => /^\s*(\d+)\s*-\s*(\d+)\s*$/.exec(m || ''), nom = (l, i) => grupos[l].jugadores[i] || `Lugar ${l}${i + 1}`;
  $('[data-letras]').innerHTML = L.map(l => `<button type="button" aria-label="Grupo ${l}"><b>${l}</b><span aria-hidden="true">${[0, 1, 2, 3].map(i => /^[^\p{L}\s]+(?=\s)/u.exec(nom(l, i))?.[0] || '').join('')}</span></button>`).join('');
  const bl = $$('[data-letras] button'), pinta = l => {
    const t = [0, 1, 2, 3].map(i => ({ n: nom(l, i), i, pj: 0, g: 0, e: 0, d: 0, gf: 0, gc: 0, p: 0 }));
    const r = PARES.map(([a, b], k) => { const m = res(grupos[l].marcadores[k]); if (!m) return 0; const x = +m[1], z = +m[2], A = t[a], B = t[b]; A.pj++; B.pj++; A.gf += x; A.gc += z; B.gf += z; B.gc += x; if (x > z) { A.p += 3; A.g++; B.d++; } else if (z > x) { B.p += 3; B.g++; A.d++; } else { A.p++; B.p++; A.e++; B.e++; } return x + '-' + z; });
    t.sort((a, b) => b.p - a.p || (b.gf - b.gc) - (a.gf - a.gc) || b.gf - a.gf || a.i - b.i);
    pon('[data-gt]', 'Grupo ' + l);
    $('[data-tabla]').innerHTML = t.map((j, i) => { const d = j.gf - j.gc; return `<tr><td>${i + 1}</td><td>${eq(j.n)}</td><td>${j.pj}</td><td>${j.g}</td><td>${j.e}</td><td>${j.d}</td><td>${j.gf}</td><td>${j.gc}</td><td>${d > 0 ? '+' : ''}${d}</td><td class="pts">${j.p}</td></tr>`; }).join('');
    $('[data-partidos]').innerHTML = PARES.map(([a, b], k) => `${k % 2 ? '' : `<li class="jor-g">Jornada ${k / 2 + 1}</li>`}<li>${eq(nom(l, a))}<b${r[k] ? ' class="ya"' : ''}>${r[k] || 'vs'}</b>${eq(nom(l, b))}</li>`).join('');
    bl.forEach((b, i) => b.setAttribute('aria-pressed', L[i] === l));
    const par = $('#grupos .par'); par.style.setProperty('--letra', JSON.stringify(l)); if (anim) { par.classList.remove('cambia'); void par.offsetWidth; par.classList.add('cambia'); }
  };
  bl.forEach((b, i) => b.onclick = () => pinta(L[i])); pinta(L[0]);
  /* Fases eliminatorias: se llenan con datos/mundial.json → eliminatorias:
     { dieciseisavos: [{ local, visitante, marcador: "2-1", penales: "4-3" }, ...], octavos: [...], ... }
     Los ganadores pasan solos a la fase siguiente (llaves 1 y 2 se cruzan, 3 y 4, etc.); si se escribe un equipo a mano, ese manda. */
  { const F = [['dieciseisavos', 16, 'Dieciseisavos de final', '32 selecciones: los 2 primeros de cada grupo y los 8 mejores terceros.'], ['octavos', 8, 'Octavos de final', 'Los 16 ganadores de dieciseisavos.'], ['cuartos', 4, 'Cuartos de final', 'Los 8 ganadores de octavos.'], ['semifinales', 2, 'Semifinales', 'Los 4 ganadores de cuartos.'], ['final', 1, 'Final', 'El partido por el título.']];
    const E = mundial?.eliminatorias || {}, gana = m => { const r = res(m.marcador), p = res(m.penales); if (!r || !m.local || !m.visitante) return ''; const d = r[1] - r[2] || (p ? p[1] - p[2] : 0); return d > 0 ? m.local : d < 0 ? m.visitante : ''; };
    const T = {}; F.forEach(([k, n], f) => { const antes = f && T[F[f - 1][0]]; T[k] = Array.from({ length: n }, (_, i) => { const m = { ...(E[k] || [])[i] }; if (antes) { m.local ||= gana(antes[i * 2]); m.visitante ||= gana(antes[i * 2 + 1]); m.de = [i * 2 + 1, i * 2 + 2]; } return m; }); });
    const caja = $('[data-llaves-m]'), bs = $$('[data-fase-m]');
    const lado = (n, de, g) => { const [b, ...x] = (n || '').split(' '), ban = /\p{L}|\d/u.test(b) ? '' : b; return `<p class="ll-e${n ? '' : ' ll-pd'}${g ? ' ll-g' : ''}"><span class="ll-esc${ban ? ' ll-ban' : ''}" aria-hidden="true">${ban}</span>${n ? esc(ban ? x.join(' ') : n) : de ? `Ganador llave ${de}` : 'Por definir'}</p>`; };
    const ver = k => { const [, n, t, d] = F.find(f => f[0] === k); bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.faseM === k)); caja.className = `llaves llaves--${n}`;
      caja.innerHTML = `<div class="ll-cab"><h3 class="a">${t}</h3><p>${d}</p></div>` + T[k].map((m, i) => { const r = res(m.marcador), p = res(m.penales), g = gana(m);
        return `<article class="llave" style="--i:${Math.min(i, 7)}" data-n="${n === 1 ? '' : i + 1}">${n === 1 ? COPA : ''}<p class="ll-n">${n === 1 ? 'Final' : `Llave ${i + 1}`}</p>${lado(m.local, m.de?.[0], g && g === m.local)}<p class="ll-vs">${r ? `${r[1]} - ${r[2]}${p ? ` (${p[1]}-${p[2]} pen.)` : ''}` : 'vs'}</p>${lado(m.visitante, m.de?.[1], g && g === m.visitante)}</article>`; }).join(''); };
    bs.forEach(b => b.addEventListener('click', () => ver(b.dataset.faseM))); ver('dieciseisavos'); }
  const pend = []; PARES.forEach(([a, b], k) => L.forEach(l => { if (!res(grupos[l].marcadores[k])) pend.push([l, Math.floor(k / 2) + 1, nom(l, a), nom(l, b)]); }));
  /* Franja de partidos: Mundial, Champions y Torneo de creadores; cada tarjeta lleva a su competencia */
  const m = pend[0], ir = (h, t) => `<a class="pt-ir" href="${h}" aria-label="${t}"><span>${t}</span></a>`;
  const ucP = (ucl?.partidos || []).find(x => x.local && x.visitante && !/^\s*\d+\s*-\s*\d+\s*$/.test(x.marcador || ''));
  const ucE = n => { const e = (ucl?.equipos || []).find(x => x.nombre === n); return eq(e?.bandera ? `${e.bandera} ${n}` : n); };
  const tarjetas = [
    m ? `<li class="pt" data-grupo="${esc(m[0])}"><p class="liga"><b>Mundial 2026</b><span> · Grupo ${esc(m[0])}</span></p><p class="cuando">Jornada ${m[1]}</p>${eq(m[2])}${eq(m[3])}${ir('#grupos', 'Ver grupos del Mundial')}</li>`
      : `<li class="pt"><p class="liga"><b>Mundial 2026</b><span> · Grupos</span></p><p class="cuando">Todos los partidos jugados</p>${ir('#grupos', 'Ver grupos del Mundial')}</li>`,
    ucP ? `<li class="pt"><p class="liga"><b>Champions ${esc(ucl.temporada || '')}</b><span> · Fase liga</span></p><p class="cuando">Jornada ${esc(ucP.jornada || 1)}</p>${ucE(ucP.local)}${ucE(ucP.visitante)}${ir('#champions', 'Ver tabla de Champions')}</li>`
      : `<li class="pt"><p class="liga"><b>Champions ${esc(ucl?.temporada || '')}</b><span> · Fase liga</span></p><p class="cuando">Partidos por anunciar</p><p class="pt-d"><b>${(ucl?.equipos || []).length || 36} equipos</b> en una sola tabla${ucl?.final ? `, final en ${esc(ucl.final)}` : ''}</p>${ir('#champions', 'Ver tabla de Champions')}</li>`,
    `<li class="pt"><p class="liga"><b>Torneo de creadores</b><span> · Próximamente</span></p><p class="cuando">Fecha por anunciar</p><p class="pt-d"><b>Creadores de contenido</b> de FC Mobile, frente a frente</p>${ir('#creadores', 'Ver torneo de creadores')}</li>`];
  $('[data-sigue]').innerHTML = tarjetas.join('') + aviso;
  $$('[data-sigue] [data-grupo] .pt-ir').forEach(a => a.addEventListener('click', () => { const g = a.closest('[data-grupo]').dataset.grupo; setTimeout(() => $(`[data-letras] button[aria-label="Grupo ${CSS.escape(g)}"]`)?.click(), 60); }));
}

await pausa();
/* Champions: tabla de la fase liga calculada con los marcadores */
if (ucl?.equipos?.length) {
  pon('[data-ucl-temp]', ucl.temporada || ''); if (ucl.final) pon('[data-ucl-final]', ucl.final);
  const T = new Map(ucl.equipos.map((e, i) => [e.nombre, { ...e, i, pj: 0, g: 0, e: 0, d: 0, gf: 0, gc: 0, p: 0 }])), res = m => /^\s*(\d+)\s*-\s*(\d+)\s*$/.exec(m || '');
  const nombre = n => { const e = T.get(n); return e ? `${e.bandera ? e.bandera + ' ' : ''}${esc(e.nombre)}` : esc(n); };
  (ucl.partidos || []).forEach(m => { const r = res(m.marcador), A = T.get(m.local), B = T.get(m.visitante); if (!r || !A || !B) return; const x = +r[1], z = +r[2]; A.pj++; B.pj++; A.gf += x; A.gc += z; B.gf += z; B.gc += x; if (x > z) { A.p += 3; A.g++; B.d++; } else if (z > x) { B.p += 3; B.g++; A.d++; } else { A.p++; B.p++; A.e++; B.e++; } });
  const jug = [...T.values()].some(e => e.pj);
  const L = [...T.values()].sort((a, b) => jug ? (b.p - a.p || (b.gf - b.gc) - (a.gf - a.gc) || b.gf - a.gf || a.nombre.localeCompare(b.nombre, 'es')) : a.i - b.i);
  $('[data-ucl-tabla]').innerHTML = L.map((j, i) => { const d = j.gf - j.gc, z = i < 8 ? 'z1' : i < 24 ? 'z2' : 'z3'; return `<tr class="${z}"><td>${i + 1}</td><td>${nombre(j.nombre)}</td><td>${j.pj}</td><td>${j.g}</td><td>${j.e}</td><td>${j.d}</td><td>${j.gf}</td><td>${j.gc}</td><td>${d > 0 ? '+' : ''}${d}</td><td class="pts">${j.p}</td></tr>`; }).join('');
  const P = (ucl.partidos || []).filter(m => m.local && m.visitante), J = [...new Set(P.map(m => m.jornada || 1))].sort((a, b) => a - b);
  $('[data-ucl-partidos]').innerHTML = P.length ? J.map(j => `<h4 class="jor">Jornada ${j}</h4><ul class="ucl-m">${P.filter(m => (m.jornada || 1) === j).map(m => { const r = res(m.marcador); return `<li><span>${nombre(m.local)}</span><b${r ? ' class="ya"' : ''}>${r ? r[1] + '-' + r[2] : 'vs'}</b><span>${nombre(m.visitante)}</span></li>`; }).join('')}</ul>`).join('') : '<p class="vacio">Los partidos y resultados salen aquí en cuanto se carguen. Te avisamos en Discord cuando empiece.</p>';
  /* Fases eliminatorias: cada botón muestra sus llaves; sin equipos todavía, se ven como "Por definir".
     Se llenan con datos/champions.json → eliminatorias: { playoffs: [{ local, visitante, marcador }], octavos: [...], ... } */
  const FASES = {
    playoffs: { n: 8, t: 'Playoffs', d: '16 equipos: del 9.º al 24.º de la tabla. Los 8 ganadores pasan a octavos.' },
    octavos: { n: 8, t: 'Octavos de final', d: 'Los 8 primeros de la tabla y los 8 ganadores de los playoffs.' },
    cuartos: { n: 4, t: 'Cuartos de final', d: 'Los 8 ganadores de octavos.' },
    semifinales: { n: 2, t: 'Semifinales', d: 'Los 4 ganadores de cuartos.' },
    final: { n: 1, t: 'Final', d: `El partido por el título${ucl.final ? `, en ${esc(ucl.final)}` : ''}.` }
  };
  const caja = $('[data-llaves]'), bFase = $$('#champions .camino [data-fase]');
  const equipo = n => `<p class="ll-e${n ? '' : ' ll-pd'}"><span class="ll-esc" aria-hidden="true"></span>${n ? nombre(n) : 'Por definir'}</p>`;
  const verFase = k => {
    const f = FASES[k], M = (ucl.eliminatorias?.[k] || []);
    bFase.forEach(b => b.setAttribute('aria-pressed', b.dataset.fase === k ? 'true' : 'false'));
    caja.className = `llaves llaves--${f.n}`;
    caja.innerHTML = `<div class="ll-cab"><h3 class="a">${f.t}</h3><p>${f.d}</p></div>` + Array.from({ length: f.n }, (_, i) => { const m = M[i] || {}, r = res(m.marcador);
      return `<article class="llave" style="--i:${i}" data-n="${f.n === 1 ? '' : i + 1}">${f.n === 1 ? COPA : ''}<p class="ll-n">${f.n === 1 ? `Final${ucl.final ? ' · ' + esc(ucl.final) : ''}` : `Llave ${i + 1}`}</p>${equipo(m.local)}<p class="ll-vs">${r ? `${r[1]} - ${r[2]}` : 'vs'}</p>${equipo(m.visitante)}</article>`; }).join('');
  };
  bFase.forEach(b => b.addEventListener('click', () => verFase(b.dataset.fase)));
  verFase('playoffs');
  $('[data-ucl-bombos]').innerHTML = [1, 2, 3, 4].map(b => `<div><p class="bom">Bombo ${b}</p><ul>${ucl.equipos.filter(e => e.bombo === b).map(e => `<li>${nombre(e.nombre)}</li>`).join('')}</ul></div>`).join('');
}

await pausa();
/* Eventos de FC Mobile: activos, próximos y los que terminaron en el último mes */
const ahora = Date.now(), vivos = [], DIA = 864e5;
if (eventos) {
  const fuente = u => /ea\.com/.test(u) ? 'Ver en EA' : 'Ver fuente';
  const E = eventos.map(e => { const i = hora(e.inicio), f = hora(e.fin), fin = e.estado === 'terminado' || (f && f <= ahora); return { ...e, i, f, fin, ya: !fin && i && i <= ahora }; })
    .filter(e => !e.fin || (ahora - (e.f || e.i || 0)) < 45 * DIA);
  const act = E.filter(e => !e.fin).sort((a, b) => (b.ya - a.ya) || ((a.i ?? Infinity) - (b.i ?? Infinity))), pas = E.filter(e => e.fin).sort((a, b) => (b.f || b.i) - (a.f || a.i));
  /* Imágenes de EA en alta resolución: el navegador elige 960, 1440 o 1920 según el tamaño de la tarjeta */
  const grande = (u, ancho) => /^https:\/\/drop-assets\.ea\.com\/images\//.test(u) ? ` srcset="${[960, 1440, 1920].map(w => `${esc(u.split('?')[0])}?im=Resize=(${w}) ${w}w`).join(',')}" sizes="(max-width:720px) 100vw,${ancho ? '100vw' : '(max-width:1240px) 100vw,50vw'}"` : '';
  const tarjeta = (e, k, todos) => { const ancho = todos && todos.length % 2 === 1 && k === todos.length - 1;
    if (e.ya) vivos.push(e);
    const cuando = e.cuando || (e.i && e.f ? `${dia(e.i)} al ${dia(e.f)}` : e.i ? `Desde el ${dia(e.i)}` : 'Fecha por confirmar');
    const estado = e.fin ? '<span class="chip">Terminado</span>' : e.ya ? '<span class="chip on">En curso</span>' : '<span class="chip">Próximamente</span>';
    const cu = e.fin ? (e.f ? `Terminó el ${dia(e.f)}` : '') : e.ya ? (e.f ? `Termina en ${falta(e.f - ahora)}` : 'Activo ahora') : e.i ? `Empieza en ${falta(e.i - ahora)}` : '';
    const p = e.ya && e.f ? Math.round((ahora - e.i) / (e.f - e.i) * 100) : e.fin ? 100 : 0;
    const loc = FOTOS.includes(e.imagen) ? e.imagen : 'corona', fondo = e.imagen_url ? `<img class="ev-f" src="${esc(e.imagen_url)}"${chica(e.imagen_url) || grande(e.imagen_url, ancho)} data-local="${loc}" referrerpolicy="no-referrer" width="960" height="540" alt="" loading="lazy" decoding="async"><small class="cred-e">Imagen: ${esc(e.credito || 'EA')}</small>` : `<img class="ev-f" src="../img/${loc}-900.webp" srcset="../img/${loc}-480.webp 480w,img/${loc}-900.webp 900w" sizes="(max-width:720px) 100vw,40vw" width="900" height="591" alt="" loading="lazy" decoding="async">`;
    return `<article class="k ev${e.ya ? ' ya' : ''}${e.fin ? ' paso' : ''}">${fondo}<div class="top">${estado}<span class="tipo">${esc(e.tipo || '')}</span></div><h3 class="a">${esc(e.titulo)}</h3><p>${esc(e.resumen || '')}</p><div class="ev-abajo">${cu ? `<p class="cu">${esc(cu)}</p>` : ''}${p ? `<div class="barra" role="img" aria-label="Avance del evento: ${p}%"><i style="--p:${p}%"></i></div>` : ''}<div class="pie"><span>${esc(cuando)}</span>${e.enlace ? `<a href="${esc(e.enlace)}">${fuente(e.enlace)}</a>` : ''}</div></div></article>`;
  };
  $('[data-eventos]').innerHTML = act.map(tarjeta).join('') || '<p class="nota">No hay eventos activos por ahora.</p>';
  if (pas.length) $('[data-eventos]').insertAdjacentHTML('afterend', `<h3 class="a sub">Terminaron en el último mes</h3><div class="evs pasados">${pas.map(tarjeta).join('')}</div>`);
  $$('.ev-f[data-local]').forEach(im => im.addEventListener('error', () => { im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.src = `../img/${im.dataset.local}-900.webp`; im.removeAttribute('data-local'); im.nextElementSibling?.remove(); }, { once: true }));
}

await pausa();
/* Noticias al estilo de EA: imagen arriba, etiqueta, fecha, título y resumen. Abren la nota original */
if (noticias?.length) {
  /* Los avisos de Rainor FC van en Torneos; lo demás, en Eventos y noticias */
  const esAviso = n => n.categoria === 'Rainor FC', AV = noticias.filter(esAviso);
  if (AV.length) { $('[data-avisos-c]').hidden = false; $('[data-avisos]').innerHTML = AV.map((n, i) => { const loc = FOTOS.includes(n.imagen) ? n.imagen : FOTOS[i % FOTOS.length], ext = /^https?:/.test(n.enlace || ''); return `<a class="k aviso-k" href="${esc(n.enlace || '#torneos')}"${ext ? ' target="_blank" rel="noopener"' : ''}><img src="${esc(n.imagen_url || `../img/${loc}-900.webp`)}" alt="" loading="lazy"><div><p class="me"><span class="chip on">Aviso</span>${n.fecha ? `<time datetime="${esc(n.fecha)}">${dia(hora(n.fecha))}</time>` : ''}</p><h4>${esc(n.titulo)}</h4><p>${esc(n.resumen || '')}</p></div></a>`; }).join(''); }
  noticias = noticias.filter(n => !esAviso(n));
  const N = [...noticias].sort((a, b) => (hora(b.fecha) ?? 0) - (hora(a.fecha) ?? 0)), cats = ['Todas', ...new Set(N.map(n => n.categoria).filter(Boolean))], VER = 8;
  const fechaL = f => hora(f).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  $('[data-noticias]').innerHTML = N.map((n, i) => { const ext = /^https?:/.test(n.enlace || ''), loc = FOTOS.includes(n.imagen) ? n.imagen : FOTOS[i % FOTOS.length];
    const im = n.imagen_url ? `<img src="${esc(n.imagen_url)}"${chica(n.imagen_url)} width="960" height="540" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-local="${loc}">` : `<img src="../img/${loc}-900.webp" srcset="../img/${loc}-480.webp 480w,img/${loc}-900.webp 900w" sizes="(max-width:720px) 100vw,25vw" width="900" height="591" alt="" loading="lazy" decoding="async">`;
    return `<a class="k nt" data-cat="${esc(n.categoria || '')}" href="${esc(n.enlace || '#noticias')}"${ext ? ' target="_blank" rel="noopener"' : ''}><div class="im">${im}</div><div class="tx"><span class="chip">${esc(n.categoria || 'Noticia')}</span>${n.fecha ? `<time datetime="${esc(n.fecha)}">${fechaL(n.fecha)}</time>` : ''}<h3>${esc(n.titulo)}</h3><p>${esc(n.resumen || '')}</p><span class="ir">${ext ? (/ea\.com/.test(n.enlace) ? 'Leer en EA' : 'Leer nota completa') : 'Ver'}</span></div></a>`; }).join('');
  /* Si una imagen de internet no carga, se usa la del sitio */
  $$('.nt [data-local]').forEach(im => im.addEventListener('error', () => { const n = im.dataset.local; im.removeAttribute('data-local'); im.referrerPolicy = ''; im.src = `../img/${n}-900.webp`; }, { once: true }));
  const caja = $('[data-noticias]'), mas = $('[data-mas-not]'), fb = $('[data-filtros]');
  let cat = 'Todas', todas = false;
  const muestra = () => { const vis = $$('.nt').filter(t => cat === 'Todas' || t.dataset.cat === cat); $$('.nt').forEach(t => t.hidden = true); vis.forEach((t, i) => t.hidden = !todas && i >= VER); mas.hidden = vis.length <= VER; mas.querySelector('span').textContent = todas ? 'Ver menos' : `Ver más noticias (${vis.length - VER})`; mas.setAttribute('aria-expanded', todas); };
  fb.innerHTML = cats.map((c, i) => `<button type="button" aria-pressed="${i === 0}">${esc(c)}</button>`).join('');
  fb.onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.textContent; todas = false; fb.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); caja.classList.add('sale'); setTimeout(() => { muestra(); caja.classList.remove('sale'); }, anim ? 220 : 0); };
  mas.onclick = () => { todas = !todas; muestra(); if (!todas) caja.scrollIntoView({ behavior: calma.matches ? 'auto' : 'smooth', block: 'start' }); };
  muestra();
  N.slice(0, 4).forEach(n => vivos.push({ titulo: n.titulo, enlace: '#noticias', etiqueta: n.categoria }));
}

/* Si el enlace apunta a una parte dentro de un apartado (como #noticias), bajar ahí cuando ya cargaron los datos */
{ const h = location.hash.slice(1), el = h && document.getElementById(h); if (el && !el.classList.contains('panel') && !el.closest('[hidden]')) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' })); }

/* Imágenes de internet del bloque de Comunidad: si no cargan, se usan las del sitio */
$$('.lado[data-local]').forEach(im => { const f = () => { im.src = `../img/${im.dataset.local}-900.webp`; im.removeAttribute('data-local'); $('.fondo-v .cred')?.remove(); }; if (im.complete && !im.naturalWidth) f(); else im.addEventListener('error', f, { once: true }); });

$$('.cab-img .fd-img[data-local]').forEach(im => { const f = () => { im.src = `../img/${im.dataset.local}-900.webp`; im.removeAttribute('data-local'); im.nextElementSibling?.remove(); }; if (im.complete && !im.naturalWidth) f(); else im.addEventListener('error', f, { once: true }); });

await pausa();
/* Videos de YouTube: al tocarlos abren el short en YouTube */
if (videos) {
  const V = ['celular', 'duelo', 'red', 'corona', 'reto', 'equipo', 'celular', 'duelo'];
  $('[data-videos]').innerHTML = videos.slice(0, 8).map((x, i) => { const id = encodeURIComponent(x.id); return `<a href="https://www.youtube.com/shorts/${id}" target="_blank" rel="noopener"><span class="k"><span class="brillo" aria-hidden="true"></span><span class="vk-red" aria-hidden="true"><svg width="20" height="20"><use href="#i-youtube"/></svg></span>${x.vistas ? `<span class="vk-vistas">${esc(x.vistas)} vistas</span>` : ''}<img src="https://i.ytimg.com/vi/${id}/oar2.jpg" width="1080" height="1920" loading="lazy" alt="" decoding="async" onerror="this.src='../img/${V[i]}-480.webp';this.onerror=null"><span class="vplay" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg></span></span>${esc(x.titulo)}</a>`; }).join('');
}

/* Videos de TikTok e Instagram: tarjeta con portada propia; al tocarla abre el video en la red */
const PLAY = '<span class="vplay" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg></span>';
const FONDOS = ['celular', 'corona', 'duelo', 'equipo', 'red', 'reto'];
/* Tarjetas de video: se inclinan un poco siguiendo el mouse (solo con mouse y si no pediste menos movimiento) */
const inclina = raiz => { if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  raiz.querySelectorAll('.vids .k').forEach(k => {
    k.addEventListener('pointermove', e => { const r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      k.style.transform = `perspective(900px) translateY(-6px) rotateX(${((.5 - y) * 6).toFixed(2)}deg) rotateY(${((x - .5) * 6).toFixed(2)}deg)`;
      k.style.setProperty('--bx', (x * r.width).toFixed(0) + 'px'); k.style.setProperty('--by', (y * r.height).toFixed(0) + 'px'); });
    k.addEventListener('pointerleave', () => { k.style.transform = ''; });
  }); };
inclina(document.getElementById('videos') || document);
lee('videos-redes').then(r => {
  const caja = $('[data-videos-redes]'); if (!r || !caja) return;
  const tarjeta = (x, i, red, enlace) => { const f = FONDOS.includes(x.fondo) ? x.fondo : FONDOS[i % FONDOS.length], lineas = (x.portada || []).slice(0, 3), largo = Math.max(4, ...lineas.map(l => l.length));
    return `<a href="${enlace}" target="_blank" rel="noopener"><span class="k vk vk--${red}"><span class="brillo" aria-hidden="true"></span><img src="../img/${f}-480.webp" srcset="../img/${f}-480.webp 480w,img/${f}-900.webp 900w,img/${f}-1200.webp 1200w" sizes="(max-width:720px) 90vw,40vw" width="480" height="315" loading="lazy" decoding="async" alt="" style="object-position:${/^\d{1,3}%$/.test(x.pos || '') ? x.pos : '50%'} 50%"><span class="vk-red" aria-hidden="true"><svg width="20" height="20"><use href="#i-${red}"/></svg></span>${x.vistas ? `<span class="vk-vistas">${esc(x.vistas)} vistas</span>` : ''}<span class="vk-txt" aria-hidden="true" style="--t:${Math.min(13, 84 / (largo * .9)).toFixed(2)}cqw">${x.chip ? `<small>${esc(x.chip)}</small>` : ''}${lineas.map(l => `<b>${esc(l)}</b>`).join('')}</span>${red === 'instagram' ? `<img class="vk-portada" src="https://www.instagram.com/p/${x.codigo}/media/?size=l" srcset="https://www.instagram.com/p/${x.codigo}/media/?size=m 320w,https://www.instagram.com/p/${x.codigo}/media/?size=l 640w" sizes="(max-width:720px) 46vw,330px" width="640" height="1136" loading="lazy" decoding="async" alt="" onerror="this.remove()">` : ''}${PLAY}</span>${esc(x.titulo)}</a>`; };
  const fila = (nombre, red, perfil, txt, lista, enlace) => lista.length ? `<div class="vred"><h3 class="vred-t"><svg width="26" height="26" aria-hidden="true"><use href="#i-${red}"/></svg>${nombre}</h3><a class="vred-a" href="${perfil}" target="_blank" rel="noopener">${txt} <span aria-hidden="true">→</span></a></div><div class="vids">${lista.slice(0, 8).map((x, i) => tarjeta(x, i, red, enlace(x))).join('')}</div>` : '';
  caja.innerHTML =
    fila('TikTok', 'tiktok', 'https://www.tiktok.com/@rainorhols4360', 'Ver más en TikTok', (r.tiktok || []).filter(x => /^\d+$/.test(x.id)), x => `https://www.tiktok.com/@rainorhols4360/video/${x.id}`) +
    fila('Instagram', 'instagram', 'https://www.instagram.com/fcrainor', 'Ver más en Instagram', (r.instagram || []).filter(x => /^[\w-]+$/.test(x.codigo)), x => `https://www.instagram.com/reel/${x.codigo}/`);
  inclina(caja);
  caja.querySelectorAll('.vids').forEach(carrusel);
});

/* Carrusel por red: se ven 4 (2 en celular) y las flechas avanzan de página en página */
const FLECHA = d => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${d ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const carrusel = fila => { if (!fila || fila.dataset.carr) return; fila.dataset.carr = 1; fila.classList.add('carr');
  const cab = fila.previousElementSibling; if (!cab?.classList.contains('vred')) return;
  const red = cab.querySelector('.vred-t')?.textContent.trim() || 'videos', nav = document.createElement('div');
  nav.className = 'vred-f';
  nav.innerHTML = `<button type="button" class="vf" data-d="-1" aria-label="Videos anteriores de ${red}">${FLECHA(0)}</button><button type="button" class="vf" data-d="1" aria-label="Más videos de ${red}">${FLECHA(1)}</button>`;
  cab.append(nav);
  const [a, b] = nav.querySelectorAll('button'), suave = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const marca = () => { const max = fila.scrollWidth - fila.clientWidth - 2; a.disabled = fila.scrollLeft <= 2; b.disabled = fila.scrollLeft >= max; nav.hidden = max <= 0; };
  nav.addEventListener('click', e => { const x = e.target.closest('button'); if (x) fila.scrollBy({ left: +x.dataset.d * fila.clientWidth, behavior: suave }); });
  fila.addEventListener('scroll', marca, { passive: true }); addEventListener('resize', marca, { passive: true }); requestAnimationFrame(marca);
};
carrusel($('[data-videos]'));

/* Imágenes: aparecen con un fundido corto al terminar de cargar, en vez de saltar de golpe */
if (anim) {
  const suave = img => { if (img.complete || img.dataset.fundido) return; img.dataset.fundido = 1; if (img.closest('.e-hero,.pase .s,.cab-img,.lu,.fc-p')) return; img.classList.add('carga'); const listo = () => { img.classList.remove('carga'); img.classList.add('llega'); }; img.addEventListener('load', listo, { once: true }); img.addEventListener('error', () => img.classList.remove('carga'), { once: true }); };
  $$('img').forEach(suave);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && (n.tagName === 'IMG' ? suave(n) : n.querySelectorAll?.('img').forEach(suave))))).observe(document.body, { childList: true, subtree: true });
}

/* Animación al bajar: cada bloque aparece cuando entra a la pantalla */
if (anim && 'IntersectionObserver' in window) {
  /* Las fotos de cada bloque se piden dos pantallas antes de llegar, y el bloque espera a que estén listas
     (como máximo 0.6 s) para entrar: así no se anima un recuadro vacío ni llega la foto a media animación */
  const fotosDe = el => [...(el.tagName === 'IMG' ? [el] : el.querySelectorAll('img'))].filter(i => i.getAttribute('src') && !i.hidden && !i.closest('.s:not(.act),.lista ol'));
  const pide = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; pide.unobserve(e.target); fotosDe(e.target).forEach(i => { i.loading = 'eager'; }); }), { rootMargin: '0px 0px 200% 0px' });
  const conFotos = (el, entra) => { const f = fotosDe(el).filter(i => !i.complete || i.naturalWidth); if (!f.length) return entra();
    f.forEach(i => { i.loading = 'eager'; }); let ya = false; const va = () => { if (!ya) { ya = true; requestAnimationFrame(entra); } };
    Promise.all(f.map(i => i.decode().catch(() => {}))).then(va); setTimeout(va, 600); };
  /* Bloques que se activan una vez: líneas, barras y números */
  const una = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; una.unobserve(el); conFotos(el, () => { el.classList.add('vista');
    el.querySelectorAll?.('[data-cuenta]').forEach(b => { const fin = +b.dataset.fin, suf = b.dataset.suf || '', t0 = performance.now(), paso = t => { const k = Math.max(0, Math.min(1, (t - t0) / 600)); b.textContent = Math.round(fin * (1 - (1 - k) ** 4)).toLocaleString('es-MX') + suf; if (k < 1) requestAnimationFrame(paso); }; b.textContent = '0' + suf; requestAnimationFrame(paso); });
    if (el.matches('[data-resumen]')) { const fin = parseInt(el.textContent) || 0, t0 = performance.now(), paso = t => { const k = Math.max(0, Math.min(1, (t - t0) / 500)); el.textContent = `${Math.round(fin * (1 - (1 - k) ** 3))} torneos jugados`; if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); } }); }), { rootMargin: '0px 0px -6% 0px' });
  $$('.cab,.pasos,.ev,.fama,.cifras,[data-resumen],#campeones,#portada .mos>.pr,#portada .explora .tile,#portada .e-cta').forEach(el => { pide.observe(el); una.observe(el); });
  const io = new IntersectionObserver(es => { let k = 0; es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; io.unobserve(el); const d = Math.min(k++, 5) * .05 + 's'; conFotos(el, () => { el.style.setProperty('--d', d); el.classList.add('vis'); /* Al terminar se quitan las clases (también si la tarjeta tiene su propio movimiento, como las que se inclinan) */
    let listo = false; const fin = () => { if (listo) return; listo = true; el.classList.remove('rev', 'vis', 'zoom'); el.style.removeProperty('--d'); };
    el.addEventListener('transitionend', ev => { if (ev.target === el && (ev.propertyName === 'transform' || ev.propertyName === 'opacity')) fin(); }); setTimeout(fin, 1400); }); }); }, { rootMargin: '0px 0px -4% 0px' });
  /* Se preparan solo los bloques que están abajo de la pantalla. Los apartados ocultos se preparan
     la primera vez que se abren (antes no se animaban porque al cargar no se veían) */
  /* Incluye los bloques del Inicio (carrusel, tarjetas, mosaico, patrocinadores y Discord) para que todas las secciones entren igual */
  const SEL = '.cifras>div,.cab,.prox>*,.pasos li,.sub,.tri>.k,.banda,.letras,.par>.k,.nota,.ev,.filtros,.nt,.com>a,.fama,.vids>a,details,footer>div>*,#portada .mos>.pase,#portada .mos>.lista,#portada .mos>.pr,#portada .explora .tile,#portada .patro,#portada .e-cta';
  /* Bloques de los apartados nuevos que no tienen regla propia: entran completos */
  const generico = el => el.matches('.sec.panel>*') && !el.matches(SEL) && !el.querySelector(SEL);
  const prepara = raiz => $$(SEL + ',.sec.panel>*').filter(el => raiz.contains(el) && !el.closest('[hidden]') && (el.matches(SEL) || generico(el))).forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight || r.left >= el.parentElement.getBoundingClientRect().right - 8) return; /* los que están a la derecha de un carrusel ya quedan visibles */ el.classList.add('rev'); if (el.matches('.nt,.ev,.com>a,.tri>.k')) el.classList.add('zoom'); pide.observe(el); io.observe(el); });
  prepara(document.body);
  const listos = new WeakSet();
  document.addEventListener('apartado', e => { const p = e.detail; if (listos.has(p)) return; listos.add(p); requestAnimationFrame(() => requestAnimationFrame(() => prepara(p))); });
} else $$('.pasos,.ev,.fama,.cab').forEach(el => el.classList.add('vista'));
})();

/* Patrocinadores: la franja aparece sola cuando datos/patrocinadores.json tiene alguno */
fetch('datos/patrocinadores.json').then(r => r.ok ? r.json() : null).then(d => {
  const l = ((d && d.patrocinadores) || []).filter(x => x && x.nombre), caja = document.querySelector('[data-patro]');
  if (!caja || !l.length) return;
  const e = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uno = l.map(x => `<a href="${e(x.enlace || '#')}" target="_blank" rel="noopener">${x.logo ? `<img src="${e(x.logo)}" alt="${e(x.nombre)}" height="40" loading="lazy">` : e(x.nombre)}</a>`).join('');
  caja.querySelector('[data-patro-riel]').innerHTML = uno + uno.replace(/<a /g, '<a aria-hidden="true" tabindex="-1" ');
  caja.hidden = false;
}).catch(() => {});
