(async () => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pon = (s, t) => $$(s).forEach(e => e.textContent = t);
const y = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a.at(-1) : String(a[0]);
const foto = (n, s, alt = '') => `<img src="img/${n}-900.webp" srcset="img/${n}-480.webp 480w,img/${n}-900.webp 900w,img/${n}.webp 1600w" sizes="${s}" width="1600" height="1050" loading="lazy" decoding="async" alt="${esc(alt)}">`;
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

/* Datos: si un archivo tiene un error, lo demás sigue funcionando */
const lee = n => fetch('datos/' + n + '.json', { cache: 'no-cache' }).then(r => r.json()).catch(e => (console.error('Revisa datos/' + n + '.json:', e.message), null));
let [torneos, grupos, campeones, eventos, noticias, ucl, mundial] = await Promise.all(['torneos', 'grupos', 'campeones', 'eventos', 'noticias', 'champions', 'mundial'].map(lee));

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
  
  if ($('[data-tri]')) $('[data-tri]').innerHTML = C.slice(0, 3).map((c, i) => c.ilustracion
    ? `<button type="button" class="k tilt ilu" data-i="${i}"><img class="ilu-img" src="${esc(c.ilustracion)}" width="900" height="1200" alt="" loading="lazy" decoding="async" onerror="this.src='img/${FOTOS[i]}-900.webp';this.onerror=null;this.closest('.ilu').classList.add('sin')"><span class="ilu-tag">Ilustración creada con IA</span><div class="ilu-tx"><p>Torneo ${c.torneo}${c.apodo ? ` · ${esc(c.apodo)}` : ''}</p><h3 class="a nick">${esc(c.jugador)}</h3><span class="b">Ver torneo</span></div></button>`
    : `<button type="button" class="k tilt" data-i="${i}">${foto(FOTOS[i], '(max-width:720px) 130vw,33vw')}<p>Torneo ${c.torneo}</p><h3 class="a nick">${esc(c.jugador)}</h3><span class="b">Ver torneo</span></button>`).join('');
  /* Ficha del campeón: póster, trofeo, historia y estilo. Color, historia y estilo salen de campeones.json */
  let modo = 'campeon'; /* 'campeon' o 'trofeo': la misma ficha cuenta la historia de uno o del otro */
  const llena = () => {
    const c = C[n], otros = campeones.filter(x => x.jugador === c.jugador && x !== c).map(x => x.torneo), respaldo = `img/${FOTOS[n % 5]}-900.webp`;
    d.style.setProperty('--ac', /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#4d6bff');
    const sig = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const datos = x => `<dl>${x.filter(v => v[1]).map(v => `<div><dt>${v[0]}</dt><dd>${esc(v[1])}</dd></div>`).join('')}</dl>`, etiq = (x, n) => x?.length ? `<ul class="fx-e" aria-label="${n}">${x.map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : '';
    const esT = modo === 'trofeo' && c.trofeo && c.trofeo_historia; d.classList.toggle('es-trofeo', !!esT);
    if (esT) {
      d.querySelector('.fi').innerHTML = `<img class="fi-t" src="${esc(c.trofeo)}" width="340" height="900" decoding="async" alt="${esc(c.trofeo_nombre)}, trofeo del Torneo ${c.torneo}">`;
      d.querySelector('.fx').innerHTML = `<p class="fx-k">Trofeo · Torneo ${c.torneo}</p><h2 id="ft">${esc(c.trofeo_nombre)}</h2><p class="fx-ap">Lo que significa</p><p class="fx-h">${esc(c.trofeo_historia)}</p>${etiq(c.trofeo_detalles, 'Detalles del trofeo')}${datos([['Jugadores', c.jugadores], ['Premio', c.premio || '1 pase estelar']])}<button type="button" class="fx-l" data-ir="${c.torneo}"><img src="${esc(c.avatar || c.ilustracion || 'img/duelo-480.webp')}" width="176" height="176" alt=""><span><small>Lo ganó</small><b>${esc(c.jugador)}</b>${c.apodo ? `<em>“${esc(c.apodo)}”</em>` : ''}</span>${sig}</button>`;
    } else {
    d.querySelector('.fi').innerHTML = c.ilustracion ? `<img class="fi-ilu" src="${esc(c.ilustracion)}" width="864" height="1152" decoding="async" referrerpolicy="no-referrer" alt="Póster de ${esc(c.jugador)}, creado con IA" onerror="this.onerror=null;this.src='${respaldo}'">` : foto(FOTOS[n % 5], '520px');
    d.querySelector('.fx').innerHTML = `<div class="fx-c"><div><p class="fx-k">Torneo ${c.torneo}${c.trofeo_nombre ? ` · ${esc(c.trofeo_nombre)}` : ' · Campeón'}</p><h2 id="ft">${esc(c.jugador)}</h2>${c.apodo ? `<p class="fx-ap">“${esc(c.apodo)}”</p>` : ''}</div>${c.trofeo && !c.trofeo_historia ? `<img class="fx-tr" src="${esc(c.trofeo)}" width="340" height="900" alt="Trofeo del Torneo ${c.torneo}">` : ''}</div>`
      + (c.historia ? `<p class="fx-h">${esc(c.historia)}</p>` : '')
      + etiq(c.estilo, 'Su estilo')
      + datos([['Jugadores', c.jugadores], ['Títulos', otros.length + 1], ['Premio', c.premio || '1 pase estelar']])
      + (c.trofeo_historia ? `<button type="button" class="fx-l" data-tro="${c.torneo}"><img class="fx-lt" src="${esc(c.trofeo)}" width="340" height="900" alt=""><span><small>Se llevó la</small><b>${esc(c.trofeo_nombre)}</b><em>Ver qué significa</em></span>${sig}</button>` : '')
      + (otros.length ? `<p class="fx-o">También ganó ${otros.map(t => `<button type="button" data-ir="${t}">Torneo ${t}</button>`).join(' ')}</p>` : '');
    }
    d.querySelector('[data-f="-1"]').disabled = n === C.length - 1; d.querySelector('[data-f="1"]').disabled = n === 0;
    d.querySelector('.fx').scrollTop = 0; d.scrollTop = 0;
    d.classList.remove('cambia'); void d.offsetWidth; d.classList.add('cambia');
  };
  const ultimo = j => C.findIndex(c => c.jugador === j), colorDe = j => { const x = C[ultimo(j)].color; return /^#[0-9a-f]{6}$/i.test(x) ? x : '#4d6bff'; };
  const deTorneo = t => C.findIndex(c => c.torneo === t);
  /* Torneos finalizados (en Torneos): trofeo, número y fecha aproximada; al tocar se abre la historia del trofeo con su campeón */
  const finC = $('[data-fin]');
  if (finC) {
    const fch = f => new Date(f + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }), VE = 6, lis = $('[data-fin-l]'), mb = $('[data-fin-mas]');
    lis.innerHTML = C.map((c, i) => `<li class="fin-t${i >= VE ? ' fin-x' : ''}" style="--ac:${/^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#4d6bff'}">${c.trofeo ? `<img src="${esc(c.trofeo)}" width="340" height="900" alt="" loading="lazy" decoding="async">` : ''}<div><span class="fin-e">Finalizado</span><b>Torneo ${c.torneo}</b>${c.fin_aprox ? `<small>${fch(c.fin_aprox)}</small>` : ''}<small>${esc(c.jugadores)} jugadores</small></div><button type="button" class="fm-b" aria-haspopup="dialog" aria-label="Ver el Torneo ${c.torneo}, finalizado"></button></li>`).join('');
    lis.querySelectorAll('.fm-b').forEach((b, i) => b.onclick = () => abre(i, 'trofeo'));
    if (C.length > VE) { mb.hidden = false; const txt = mb.querySelector('span'), pon1 = ab => { finC.classList.toggle('todos', ab); mb.setAttribute('aria-expanded', ab); txt.textContent = ab ? 'Ver menos' : `Ver los ${C.length} torneos`; }; pon1(false); mb.onclick = () => { const ab = !finC.classList.contains('todos'); pon1(ab); if (!ab) finC.scrollIntoView({ block: 'start' }); }; }
    finC.hidden = false;
  }
  window.fichaCampeon = t => abre(deTorneo(t)); /* la usa portada/app.js */
  const abre = (i, m = 'campeon') => { n = i; modo = m; llena(); if (!d.open) d.showModal(); d.focus({ preventScroll: true }); d.scrollTop = 0; };
  $$('[data-i]').forEach(b => b.onclick = () => abre(+b.dataset.i));
  d.addEventListener('keydown', e => { const k = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (k && C[n + k]) { e.preventDefault(); abre(n + k, modo); } });
  /* Portada: carrusel de una sola imagen. Lámina 0 = Pase Estelar; lámina 1 = campeón actual. Alternan solas, con un fundido suave.
     El tiempo lo marca un elemento invisible (.car-b, 5 s, animationend) para poder pausarlo con CSS. Con "reducir movimiento" solo cambia al deslizar */
  const car = $('[data-car]'), via = $('[data-ini-hero]');
  if (car && via) {
    const L = 2, h = $('[data-car-h]'), txt = $('[data-car-d]'), eti = $('[data-hp-eti]'), barra = $('[data-car-b]');
    const pase0 = { h: h.innerHTML, d: txt.textContent }, hojas = [via.querySelector('.cl-pase')];
    let k = 0, turno = 0, etiPase = null, fuera = false, toque = null, desliza = false;
    /* Cada lámina se crea (y su imagen se descarga) una antes de que toque */
    const hoja = i => { i = (i % L + L) % L; if (!hojas[i]) { const c = C[i - 1], t = document.createElement('template');
        t.innerHTML = `<button type="button" class="cl${c.inicio ? ' clara' : ''}" tabindex="-1" aria-hidden="true" aria-label="${esc(c.jugador)}, campeón del torneo ${c.torneo}. Ver su póster"><picture>${c.inicio ? `<source media="(max-width:820px)" srcset="${esc(c.inicio.replace('.webp', '-m.webp') + '?v=3')}">` : ''}<img${c.inicio ? ' class="ancha"' : ''} src="${esc(c.inicio ? c.inicio + '?v=3' : c.ilustracion || 'img/duelo-900.webp')}" width="1600" height="1500" alt="" decoding="async" referrerpolicy="no-referrer" onerror="this.onerror=null;this.previousElementSibling?.remove();this.src='${esc(c.ilustracion || 'img/duelo-900.webp')}'"></picture></button>`;
        via.append(hojas[i] = t.content.firstChild); } return hojas[i]; };
    /* Los apodos largos bajan de tamaño para caber en un renglón */
    const ajusta = () => { const az = h.querySelector('.az'); az.style.fontSize = ''; const w = h.parentElement.clientWidth - parseFloat(getComputedStyle(h.parentElement).paddingLeft) * (innerWidth > 820 ? 1.9 : 2); if (az.offsetWidth > w && w > 0) az.style.fontSize = `${(w / az.offsetWidth * .98).toFixed(3)}em`; };
    const reinicia = () => { barra.style.animation = 'none'; void barra.offsetWidth; barra.style.animation = ''; };
    const textos = () => { const c = C[k - 1]; car.classList.toggle('txt-camp', !!c);
      if (c && etiPase === null) etiPase = eti.innerHTML;
      if (!c) { h.innerHTML = pase0.h; txt.textContent = pase0.d; if (etiPase !== null) { eti.innerHTML = etiPase; etiPase = null; } }
      else { eti.textContent = `Torneo ${c.torneo}`;
        h.innerHTML = `<span class="to-1">Campeón actual</span> <span class="az to-2 nom"><b>${esc(c.jugador)}</b></span>`;
        txt.textContent = `Ganó el Torneo ${c.torneo} entre ${c.jugadores} jugadores.${nTit.get(c) > 1 ? ` Es su ${{ 2: 'segundo', 3: 'tercer', 4: 'cuarto' }[nTit.get(c)] || nTit.get(c) + '.º'} título en Torneos FC.` : ''}`; }
      ajusta();
      if (anim && !calma.matches) [eti, h, txt].forEach((e, i) => e.animate([{ opacity: 0, transform: i === 1 ? 'scale(1.22) rotate(-3deg)' : 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' })); };
    const mueve = async p => { const mio = ++turno, sig = ((k + p) % L + L) % L, e = hoja(sig); k = sig;
      await Promise.race([Promise.all([...e.querySelectorAll('img')].map(x => x.decode().catch(() => { }))), new Promise(r => setTimeout(r, 1500))]);
      if (mio !== turno) return;
      car.classList.toggle('es-camp', k > 0);
      hojas.forEach(x => { const on = x === e; if (!on && x === document.activeElement) x.blur(); x.classList.toggle('on', on); x.tabIndex = on ? 0 : -1; x.setAttribute('aria-hidden', !on); });
      if (anim && !calma.matches) { const sale = [eti, h, txt].map(x => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-in', fill: 'forwards' }));
        await new Promise(r => setTimeout(r, 330)); sale.forEach(x => x.cancel()); if (mio !== turno) return; }
      textos(); reinicia(); };
    barra.onanimationend = () => mueve(1);
    via.onclick = e => { if (desliza) { desliza = false; return e.preventDefault(); } if (k && e.target.closest('.cl')) { n = k - 1; llena(); d.showModal(); } };
    via.addEventListener('touchstart', e => { toque = [e.touches[0].clientX, e.touches[0].clientY]; desliza = false; }, { passive: true });
    via.addEventListener('touchend', e => { if (!toque) return; const dx = e.changedTouches[0].clientX - toque[0], dy = e.changedTouches[0].clientY - toque[1]; toque = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { desliza = true; setTimeout(() => desliza = false, 400); mueve(dx < 0 ? 1 : -1); } }, { passive: true });
    /* Se detiene si la pestaña no se ve, si bajaste de la portada o si hay un póster abierto */
    const freno = () => car.classList.toggle('espera', document.hidden || d.open || fuera);
    new IntersectionObserver(x => { fuera = !x.at(-1).isIntersecting; freno(); }, { threshold: .25 }).observe(car);
    document.addEventListener('visibilitychange', freno); new MutationObserver(freno).observe(d, { attributes: true, attributeFilter: ['open'] });
    /* El premio y el póster se mueven un poco con el cursor */
    if (matchMedia('(hover:hover) and (min-width:821px)').matches && !calma.matches) car.addEventListener('pointermove', e => { const r = car.getBoundingClientRect(); via.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3)); via.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3)); }, { passive: true });
    addEventListener('resize', ajusta); document.fonts?.ready.then(ajusta);
    hoja(1); car.classList.add('car-on');
  }
  d.onclick = e => { const ir = e.target.closest('[data-ir]')?.dataset.ir; if (ir) return abre(C.findIndex(c => c.torneo === +ir)); const tr = e.target.closest('[data-tro]')?.dataset.tro; if (tr) return abre(C.findIndex(c => c.torneo === +tr), 'trofeo'); const f = e.target.closest('[data-f]')?.dataset.f; if (e.target === d || f === '0') d.close(); else if (f) { n = Math.max(0, Math.min(C.length - 1, n - f)); llena(); } };
  const reales = campeones.filter(c => c.jugador && !/por confirmar/i.test(c.jugador)), cuenta = {};
  reales.forEach(c => cuenta[c.jugador] = (cuenta[c.jugador] || 0) + 1);
  const cifra = { torneos: campeones.length, participaciones: campeones.reduce((s, c) => s + (+c.jugadores || 0), 0), distintos: Object.keys(cuenta).length };
  /* Números de Comunidad: un punto por participación */
  if ($('[data-nu-puntos]')) { const N = cifra.participaciones, col = [50, 48, 44, 46, 52, 42, 54, 56, 40].find(n => !(N % n)) || 48;
    $('[data-nu-puntos]').innerHTML = `<svg viewBox="0 0 ${col * 10} ${Math.ceil(N / col) * 10}"><path d="${Array.from({ length: N }, (_, i) => `M${i % col * 10 + 5} ${Math.floor(i / col) * 10 + 5}h0`).join('')}"/></svg>`; }
  $$('[data-cuenta]').forEach(b => { const k = b.dataset.cuenta; b.dataset.fin = cifra[k] ?? +k; b.textContent = (anim ? 0 : +b.dataset.fin).toLocaleString('es-MX') + (b.dataset.suf || ''); });
  /* Salón de la fama: los 5 primeros y un botón para ver a todos los campeones */
  const top = Object.entries(cuenta).sort((a, b) => b[1] - a[1] || reales.findLastIndex(c => c.jugador === b[0]) - reales.findLastIndex(c => c.jugador === a[0])), max = top[0]?.[1] || 1;
  const cuales = j => reales.filter(c => c.jugador === j).map(c => c.torneo);
  const AVA = Object.fromEntries(campeones.map(c => [c.jugador, c.avatar || c.ilustracion]));
  const ILU = Object.fromEntries(campeones.filter(c => c.ilustracion).map(c => [c.jugador, c.ilustracion]));
  /* Quien ya repitió va en grande con su póster; los demás, en tarjetas chicas. Al tocar cualquiera se abre su ficha */
  const titulos = v => `${v} título${v > 1 ? 's' : ''}`, unos = top.filter(t => t[1] === 1).length, resto = unos % 3;
  $('[data-fama]').innerHTML = top.map(([j, v], i) => { const c = C[ultimo(j)], cola = resto && i >= top.length - resto ? ` cola${resto}` : '';
    return `<li class="${v > 1 ? 'gran' : 'uno' + cola}${i >= 7 ? ' extra' : ''}" style="--ac:${colorDe(j)}">${v > 1 ? `<img class="gr-p" src="${esc(c.ilustracion || 'img/duelo-900.webp')}" width="864" height="1080" loading="lazy" decoding="async" alt="">` : `<img class="av" src="${esc(AVA[j] || 'img/duelo-480.webp')}" width="176" height="176" loading="lazy" decoding="async" alt="">`}<div class="fm-t">${v > 1 ? `<p class="fm-n">${titulos(v)}</p>` : ''}<strong>${esc(j)}</strong><small>${v > 1 ? `Torneos ${cuales(j).sort((a, b) => a - b).join(' y ')}` : `Torneo ${cuales(j)[0]}`}</small></div>${v > 1 ? `<span class="gr-c" aria-hidden="true">${C.filter(c => c.jugador === j && c.trofeo).sort((a, b) => a.torneo - b.torneo).map(c => `<img src="${esc(c.trofeo)}" width="340" height="900" alt="" loading="lazy" decoding="async">`).join('')}</span>` : ''}<button type="button" class="fm-b" aria-haspopup="dialog" aria-label="Ver la historia de ${esc(j)}"></button></li>`; }).join('');
  const fama = $('.fama'), mas = $('[data-mas]');
  if (top.length > 7) { mas.hidden = false; mas.querySelector('span').textContent = `Ver los ${top.length} campeones`; mas.onclick = () => { const ab = !fama.classList.contains('todos'); fama.classList.toggle('todos', ab); mas.setAttribute('aria-expanded', ab); mas.querySelector('span').textContent = ab ? 'Ver menos' : `Ver los ${top.length} campeones`; if (!ab) fama.scrollIntoView({ behavior: calma.matches ? 'auto' : 'smooth', block: 'nearest' }); }; }
  /* Trofeo único de cada torneo junto a su campeón */
  const hayT = typeof TROFEOS !== 'undefined', filas = $$('[data-fama] li');
  if (hayT && !document.getElementById('trofeos-defs')) document.body.insertAdjacentHTML('afterbegin', TROFEOS.defsTrofeos().replace('<svg ', '<svg id="trofeos-defs" '));
  /* Con foto ("trofeo" en campeones.json) sale la foto; si no, el dibujo de trofeos.js */
  const FT = Object.fromEntries(campeones.filter(c => c.trofeo).map(c => [c.torneo, c.trofeo]));
  const copas = (j, t) => hayT ? `<span class="tr">${cuales(j).map(n => FT[n] ? `<img class="trofeo trofeo-f" src="${esc(FT[n])}" width="34" height="80" alt="${t ? `Trofeo del Torneo ${n}` : ''}" loading="lazy" decoding="async">` : TROFEOS.trofeo(n, t ? `Trofeo del Torneo ${n}` : '')).join('')}</span>` : '';
  const vit = C.filter(c => c.trofeo);
  const trofeoLi = c => `<li style="--ac:${/^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#4d6bff'}"><img src="${esc(c.trofeo)}" width="340" height="900" alt="Trofeo del Torneo ${c.torneo}" loading="lazy" decoding="async"><b>Torneo ${c.torneo}</b>${c.trofeo_historia ? `<button type="button" class="vt-b" data-tro="${c.torneo}" aria-haspopup="dialog" aria-label="Ver la historia de ${esc(c.trofeo_nombre)}, trofeo del Torneo ${c.torneo}"></button>` : ''}</li>`;
  /* Vitrina: una sola fila en carrusel, del torneo más reciente al primero; se ven 6 a la vez en computadora */
  const flecha = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  if (vit.length) fama.insertAdjacentHTML('beforeend', `<div class="vitrina vit-car" role="group" aria-label="Nuestros trofeos"><div class="vit-cab"><p class="ceja">Nuestros trofeos</p><div class="vit-fl"><button type="button" data-vit="-1" aria-label="Trofeos más recientes">${flecha('M15 5l-7 7 7 7')}</button><button type="button" data-vit="1" aria-label="Trofeos anteriores">${flecha('M9 5l7 7-7 7')}</button></div></div><ul class="vit-l" tabindex="0" aria-label="Trofeos, desliza para ver más">${vit.map(trofeoLi).join('')}</ul><div class="vit-b" aria-hidden="true"><i></i></div></div>`);
  fama.querySelectorAll('.vt-b').forEach(b => b.onclick = () => abre(C.findIndex(c => c.torneo === +b.dataset.tro), 'trofeo'));
  const vc = fama.querySelector('.vit-car');
  if (vc) {
    const l = vc.querySelector('.vit-l'), bs = [...vc.querySelectorAll('[data-vit]')], barra = vc.querySelector('.vit-b i');
    const pinta = () => {
      const max = l.scrollWidth - l.clientWidth, x = l.scrollLeft, ancho = l.clientWidth / (l.scrollWidth || 1);
      bs[0].disabled = x < 4; bs[1].disabled = x > max - 4;
      vc.classList.toggle('ini', x < 4); vc.classList.toggle('fin', x > max - 4);
      barra.style.width = ancho * 100 + '%'; barra.style.left = (max > 0 ? x / max : 0) * (1 - ancho) * 100 + '%';
    };
    bs.forEach(b => b.onclick = () => {
      const paso = l.children[1].offsetLeft - l.children[0].offsetLeft, n = Math.max(1, Math.floor((l.clientWidth + 12) / paso));
      l.scrollBy({ left: +b.dataset.vit * n * paso, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    });
    l.addEventListener('scroll', pinta, { passive: true }); new ResizeObserver(pinta).observe(l); pinta();
  }
  filas.forEach((li, i) => { li.dataset.i = i; li.querySelector('.fm-b').onclick = () => abre(ultimo(top[i][0])); });
  /* Gráfica de pastel: una rebanada por torneo, juntas por campeón; al elegir un campeón (en la lista o en la gráfica) se resalta */
  const pastel = $('[data-pastel]');
  if (pastel && top.length) {
    const COLT = Object.fromEntries(campeones.map(c => [c.torneo, c.color]));
    const total = top.reduce((s, [, v]) => s + v, 0), R = 96, r = 60, C = 100;
    const pt = (a, d) => `${(C + d * Math.cos(a)).toFixed(2)} ${(C + d * Math.sin(a)).toFixed(2)}`;
    let k = 0; const trozos = [];
    top.forEach(([j, v], i) => cuales(j).forEach(n => { const a0 = (k / total - .25) * 2 * Math.PI, a1 = ((k + 1) / total - .25) * 2 * Math.PI; k++;
      trozos.push(`<path d="M${pt(a0, R)}A${R} ${R} 0 0 1 ${pt(a1, R)}L${pt(a1, r)}A${r} ${r} 0 0 0 ${pt(a0, r)}Z" data-i="${i}" data-t="${n}" style="fill:${/^#[0-9a-f]{6}$/i.test(COLT[n]) ? COLT[n] : '#4d6bff'};--d:${(k * .03).toFixed(2)}s"><title>Torneo ${n}: ${esc(j)}</title></path>`); }));
    const dos = top.filter(([, v]) => v > 1).length;
    pastel.innerHTML = `<div class="pastel-g"><svg viewBox="0 0 200 200" role="img" aria-label="Títulos por campeón: ${total} torneos, ${top.length} campeones; ${dos} con 2 títulos">${trozos.join('')}</svg><div class="pastel-c" aria-live="polite"></div></div><p class="pastel-l">Toca un color para ver esa copa</p>`;
    const caja = pastel.querySelector('.pastel-c'), base = `<b>${total}</b><span>torneos<br>${top.length} campeones</span>`;
    let alMarcar = () => {};
    const elige = i => { alMarcar(i); pastel.classList.toggle('sel', i != null); pastel.querySelectorAll('path').forEach(p => p.classList.toggle('on', +p.dataset.i === i)); filas.forEach(f => f.classList.toggle('on', +f.dataset.i === i));
      if (i == null) { caja.innerHTML = base; return; } const [j, v] = top[i];
      caja.innerHTML = `${copas(j)}<b>${esc(j)}</b><span>${titulos(v)}</span>`; };
    elige(null);
    const sobre = i => elige(i), fuera = () => elige(null);
    pastel.querySelectorAll('path').forEach(p => { p.addEventListener('pointerenter', () => sobre(+p.dataset.i)); p.addEventListener('click', () => abre(deTorneo(+p.dataset.t), 'trofeo')); });
    pastel.addEventListener('pointerleave', fuera);
    filas.forEach(f => { const i = +f.dataset.i; f.addEventListener('pointerenter', () => sobre(i)); f.addEventListener('pointerleave', fuera); f.addEventListener('focusin', () => sobre(i)); f.addEventListener('focusout', fuera); });
    /* Avatares de todos los campeones alrededor de la gráfica: se pueden elegir */
    let k2 = 0;
    const avs = top.map(([j, v], i) => { const a = ((k2 + v / 2) / total - .25) * 2 * Math.PI; k2 += v;
      return `<button type="button" class="pastel-av" data-i="${i}" aria-haspopup="dialog" aria-label="Ver la historia de ${esc(j)}" style="--ac:${colorDe(j)};left:${(50 + 44.5 * Math.cos(a)).toFixed(2)}%;top:${(50 + 44.5 * Math.sin(a)).toFixed(2)}%">${AVA[j] ? `<img src="${esc(AVA[j])}" width="176" height="176" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" onerror="this.onerror=null;this.removeAttribute('src')">` : ''}</button>`; }).join('');
    pastel.querySelector('.pastel-g').insertAdjacentHTML('beforeend', avs);
    /* Debajo: un póster por campeón en carrusel; al tocarlo se abre su ficha */
    const flecha = d => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${d ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    fama.insertAdjacentHTML('beforeend', `<div class="fama-carr"><div class="fc-cab"><p class="ceja">Póster de cada campeón</p><div class="vred-f"><button type="button" class="vf" data-d="-1" aria-label="Pósters anteriores">${flecha(0)}</button><button type="button" class="vf" data-d="1" aria-label="Más pósters">${flecha(1)}</button></div></div><div class="fc-riel" tabindex="0" aria-label="Pósters de los campeones">${top.map(([j], i) => {
      return `<button type="button" class="fc-p" data-i="${i}" style="--ac:${colorDe(j)}" aria-haspopup="dialog"><img src="${esc(ILU[j] || 'img/duelo-480.webp')}" width="432" height="576" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="Póster de ${esc(j)}" onerror="this.onerror=null;this.src='img/duelo-480.webp'"><span class="fc-t"><b>${esc(j)}</b></span></button>`; }).join('')}</div></div>`);
    const riel = fama.querySelector('.fc-riel'), posters = [...riel.querySelectorAll('.fc-p')], botAv = [...pastel.querySelectorAll('.pastel-av')], [ant, sig] = fama.querySelectorAll('.fama-carr .vf');
    const suave = calma.matches ? 'auto' : 'smooth';
    const tope = () => { const max = riel.scrollWidth - riel.clientWidth - 2; ant.disabled = riel.scrollLeft <= 2; sig.disabled = riel.scrollLeft >= max; };
    fama.querySelector('.fama-carr .vred-f').addEventListener('click', e => { const b = e.target.closest('button'); if (b) riel.scrollBy({ left: +b.dataset.d * riel.clientWidth * .9, behavior: suave }); });
    riel.addEventListener('scroll', tope, { passive: true }); requestAnimationFrame(tope);
    alMarcar = i => [...botAv, ...posters].forEach(b => b.classList.toggle('on', +b.dataset.i === i));
    [...botAv, ...posters].forEach(b => { const i = +b.dataset.i; b.addEventListener('click', () => abre(ultimo(top[i][0]))); b.addEventListener('pointerenter', () => sobre(i)); b.addEventListener('pointerleave', fuera); b.addEventListener('focus', () => sobre(i)); b.addEventListener('blur', fuera); });
  }
}

$$('[data-cuenta]').forEach(b => { if (b.dataset.fin) return; b.dataset.fin = +b.dataset.cuenta || 0; b.textContent = (anim ? 0 : +b.dataset.fin) + (b.dataset.suf || ''); });

/* Espacios para imágenes: datos/espacios.json → "A2": "img/espacios/a2.webp". Vacío = no se ve.
   "etiquetas": true pone el nombre y la medida a un lado de cada espacio vacío; con false desaparecen.
   Abriendo el sitio con ?espacios se marcan todos a su tamaño real. */
fetch('datos/espacios.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null).then(E => {
  if (!E) return;
  const guia = new URLSearchParams(location.search).has('espacios'), tag = E.etiquetas === true, CAB = { A1: 'torneos', B1: 'grupos', C1: 'champions', D1: 'creadores', F1: 'comunidad' };
  const marca = (n, m) => `<span class="hu-n"><b>${n}</b><i>${m}</i></span>`;
  for (const [n, id] of Object.entries(CAB)) { const cab = $(`#${id}>.cab`); if (!cab) continue;
    if (E[n]) { let im = cab.querySelector('.fd-img'); if (!im) { im = new Image(); im.className = 'fd-img'; im.alt = ''; cab.prepend(im); cab.querySelector('.fondo-v')?.remove(); cab.classList.replace('cab-video', 'cab-img'); }
      im.onerror = null; im.removeAttribute('srcset'); im.src = E[n]; cab.querySelector('.cred-g')?.remove(); }
    else if (guia || tag) cab.insertAdjacentHTML('beforeend', marca(n, '2000 × 1000')); }
  $$('[data-hueco]').forEach(f => { const n = f.dataset.hueco, v = f.classList.contains('hueco--v'), [w, a] = v ? [1080, 1350] : [1600, 600];
    if (!E[n] && !guia && !tag) return; f.hidden = false;
    f.innerHTML = E[n] ? `<img src="${esc(E[n])}" width="${w}" height="${a}" alt="" loading="lazy" decoding="async">` : marca(n, `${w} × ${a}`); f.classList.toggle('hueco--guia', !E[n] && guia); f.classList.toggle('hueco--tag', !E[n] && !guia); });
});

await pausa();
/* Próximo torneo: el que ya empezó se quita solo, con cuenta regresiva */
if (torneos) {
  const prox = () => torneos.filter(t => !t.fecha || hora(t.fecha) > Date.now()).sort((a, b) => (hora(a.fecha) ?? Infinity) - (hora(b.fecha) ?? Infinity));
  const caja = $('[data-prox]'), lista = prox(), t = lista[0];
  const tarjeta = t => { const f = hora(t.fecha), g = t.lugares % 4 ? '' : `${t.lugares / 4} grupos de 4`;
    return `<article class="k tor" data-n="${esc(t.numero)}"><div class="tor-arte${t.trofeo ? ' con' : ''}">${t.trofeo ? `<img class="tor-tro" src="${esc(t.trofeo)}" width="344" height="900" alt="Trofeo del Torneo ${esc(t.numero)}" loading="lazy" decoding="async">` : ''}<img class="tor-pase" src="img/premio-pase.webp" width="431" height="478" alt="" loading="lazy" decoding="async"></div><div class="top"><span class="chip on">Próximo</span><span class="chip">${f ? diaH(f) : 'Fecha por anunciar'}</span></div><h3 class="a to"><span class="to-1">Torneo</span> <span class="to-2"><b>${esc(t.numero)}</b></span></h3>${f ? `<div class="reloj" data-reloj="${esc(t.fecha)}">${['Días', 'Horas', 'Min', 'Seg'].map(x => `<div><b>00</b><span>${x}</span></div>`).join('')}</div>` : '<p class="espera"><i><span></span></i>Te avisamos en Discord</p>'}<dl>${[['Lugares', t.lugares], ['Entrada', t.entrada], ['Premio', t.premio], ['Formato', g]].filter(x => x[1]).map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl><a class="dc-btn dc-btn--chico" href="https://discord.gg/4aphfzBJG"><svg width="18" height="18" aria-hidden="true"><use href="#i-discord"/></svg>Únete a Discord</a></article>`; };
  caja.innerHTML = (t ? tarjeta(t) : '') + (lista[1] ? lista.slice(1, 2).map(tarjeta).join('') : `<div class="k aviso"><div><h3 class="a to"><span class="to-1">${t ? 'Después' : 'Pronto,'}</span> <span class="to-2"><b>${t ? 'del ' + esc(t.numero) : 'el siguiente'}</b></span></h3><p>Los torneos se anuncian primero en Discord. Activa las notificaciones para apartar tu lugar antes que nadie</p></div><a class="dc-btn dc-btn--chico" href="https://discord.gg/4aphfzBJG"><svg width="18" height="18" aria-hidden="true"><use href="#i-discord"/></svg>Únete a Discord</a></div>`);
  /* Portada: cuenta regresiva del premio cuando el torneo tiene fecha */
  /* Datos del próximo torneo: la explicación de grupos solo vale si el torneo es de 48 */
  if (t && +t.lugares !== 48) $$('[data-pd-48]').forEach(e => { e.hidden = true; });
  const hp = $('[data-hp-cuenta]'), hpE = $('[data-hp-eti]');
  if (hpE && t) hpE.innerHTML = `Torneo <span data-num>${esc(t.numero)}</span> · ${esc(t.entrada || 'Gratis')} · ${esc(t.lugares)} lugares`;
  if (t) { pon('[data-ini-lug]', t.lugares); pon('[data-ini-ent]', t.entrada || 'Gratis'); if (!(t.lugares % 4)) { pon('[data-ini-fmt]', `${t.lugares / 4} grupos de 4`); } }
  if (hp && t && hora(t.fecha)) hp.innerHTML = `<div class="reloj reloj--portada" data-reloj="${esc(t.fecha)}">${['días', 'horas', 'min', 'seg'].map(x => `<div><b>00</b><span>${x}</span></div>`).join('')}</div>`;
  const relojes = $$('[data-reloj]'), late = () => relojes.forEach(r => { let s = Math.max(0, Math.floor((hora(r.dataset.reloj) - Date.now()) / 1000)); const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60]; r.querySelectorAll('b').forEach((b, i) => { const x = String(v[i]).padStart(2, '0'); if (b.textContent !== x) { b.textContent = x; if (anim) { b.classList.remove('tic'); void b.offsetWidth; b.classList.add('tic'); } } }); });
  if (relojes.length) { late(); setInterval(late, 1000); }
  const cabeza = () => { const t = prox()[0], f = t && hora(t.fecha); pon('[data-num]', t ? t.numero : Math.max(0, ...torneos.map(t => t.numero)) + 1); pon('[data-fecha]', f && !isNaN(f) ? `${diaH(f)}. Faltan ${falta(f - Date.now())}` : 'Fecha por anunciar'); };
  cabeza(); setInterval(cabeza, 20000);
  if (t?.fecha) { const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Event', name: `Torneos FC, torneo ${t.numero} de FC Mobile`, startDate: t.fecha + ':00-06:00', eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled', location: { '@type': 'VirtualLocation', url: 'https://discord.gg/4aphfzBJG' }, organizer: { '@type': 'Organization', name: 'Torneos FC' } }); document.head.append(s); }
}

await pausa();
/* Grupos: la tabla sale de los marcadores */
/* Título de fase en letras de póster: primera palabra suelta y el resto sobre papel */
const tituloP = t => { const [a, ...b] = t.split(' '); return `${b.length ? `<span class="to-1">${esc(a)}</span> ` : ''}<span class="to-2"><b>${esc(b.join(' ') || a)}</b></span>`; };
/* Equipo con su bandera a la izquierda, como los escudos en los calendarios de esports */
const eq = n => { const m = /^([^\p{L}\s]+)\s+(.+)$/u.exec(n); return m ? `<span class="eq"><i aria-hidden="true">${m[1]}</i>${esc(m[2])}</span>` : `<span class="eq">${esc(n)}</span>`; };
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
      caja.innerHTML = `<div class="ll-cab"><h3 class="a to">${tituloP(t)}</h3><p>${d}</p></div>` + T[k].map((m, i) => { const r = res(m.marcador), p = res(m.penales), g = gana(m);
        return `<article class="llave" style="--i:${Math.min(i, 7)}" data-n="${n === 1 ? '' : i + 1}">${n === 1 ? '<img class="ll-copa ll-tro" src="img/trofeos/torneo-16.webp" width="344" height="900" alt="Trofeo del Torneo 16" loading="lazy" decoding="async">' : ''}<p class="ll-n">${n === 1 ? 'Final' : `Llave ${i + 1}`}</p>${lado(m.local, m.de?.[0], g && g === m.local)}<p class="ll-vs">${r ? `${r[1]} - ${r[2]}${p ? ` (${p[1]}-${p[2]} pen.)` : ''}` : 'vs'}</p>${lado(m.visitante, m.de?.[1], g && g === m.visitante)}</article>`; }).join(''); };
    bs.forEach(b => b.addEventListener('click', () => ver(b.dataset.faseM))); ver('dieciseisavos'); }
  /* Tablero del Inicio: tabla corta del primer grupo que aún tiene partidos por jugar */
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
    caja.innerHTML = `<div class="ll-cab"><h3 class="a to">${tituloP(f.t)}</h3><p>${f.d}</p></div>` + Array.from({ length: f.n }, (_, i) => { const m = M[i] || {}, r = res(m.marcador);
      return `<article class="llave" style="--i:${i}" data-n="${f.n === 1 ? '' : i + 1}">${f.n === 1 ? '<img class="ll-copa ll-tro ll-ucl" src="img/trofeos/champions.webp" width="480" height="900" alt="Trofeo de la Champions" loading="lazy" decoding="async">' : ''}<p class="ll-n">${f.n === 1 ? `Final${ucl.final ? ' · ' + esc(ucl.final) : ''}` : `Llave ${i + 1}`}</p>${equipo(m.local)}<p class="ll-vs">${r ? `${r[1]} - ${r[2]}` : 'vs'}</p>${equipo(m.visitante)}</article>`; }).join('');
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
  /* Solo los 2 eventos activos: primero los que terminan antes y luego los más nuevos. Los próximos y terminados siguen en eventos.json, pero no se muestran */
  const act = E.filter(e => e.ya).sort((a, b) => ((a.f ?? Infinity) - (b.f ?? Infinity) || 0) || b.i - a.i).slice(0, 2);
  /* Imágenes de EA en alta resolución: el navegador elige 960, 1440 o 1920 según el tamaño de la tarjeta */
  const grande = (u, ancho) => /^https:\/\/drop-assets\.ea\.com\/images\//.test(u) ? ` srcset="${[960, 1440, 1920].map(w => `${esc(u.split('?')[0])}?im=Resize=(${w}) ${w}w`).join(',')}" sizes="(max-width:720px) 100vw,${ancho ? '100vw' : '(max-width:1240px) 100vw,50vw'}"` : '';
  const tarjeta = (e, k, todos) => { const ancho = todos && todos.length % 2 === 1 && k === todos.length - 1;
    if (e.ya) vivos.push(e);
    const cuando = e.cuando || (e.i && e.f ? `${dia(e.i)} al ${dia(e.f)}` : e.i ? `Desde el ${dia(e.i)}` : 'Fecha por confirmar');
    const estado = e.fin ? '<span class="chip">Terminado</span>' : e.ya ? '<span class="chip on">En curso</span>' : '<span class="chip">Próximamente</span>';
    const cu = e.fin ? (e.f ? `Terminó el ${dia(e.f)}` : '') : e.ya ? (e.f ? `Termina en ${falta(e.f - ahora)}` : 'Activo ahora') : e.i ? `Empieza en ${falta(e.i - ahora)}` : '';
    const p = e.ya && e.f ? Math.round((ahora - e.i) / (e.f - e.i) * 100) : e.fin ? 100 : 0;
    const loc = FOTOS.includes(e.imagen) ? e.imagen : 'corona', fondo = e.imagen_url ? `<img class="ev-f" src="${esc(e.imagen_url)}"${chica(e.imagen_url) || grande(e.imagen_url, ancho)} data-local="${loc}" referrerpolicy="no-referrer" width="960" height="540" alt="" loading="lazy" decoding="async"><small class="cred-e">Imagen: ${esc(e.credito || 'EA')}</small>` : `<img class="ev-f" src="img/${loc}-900.webp" srcset="img/${loc}-480.webp 480w,img/${loc}-900.webp 900w" sizes="(max-width:720px) 100vw,40vw" width="900" height="591" alt="" loading="lazy" decoding="async">`;
    return `<article class="k ev${e.ya ? ' ya' : ''}${e.fin ? ' paso' : ''}">${fondo}<div class="top">${estado}<span class="tipo">${esc(e.tipo || '')}</span></div><h3 class="a">${esc(e.titulo)}</h3><p>${esc(e.resumen || '')}</p><div class="ev-abajo">${cu ? `<p class="cu">${esc(cu)}</p>` : ''}${p ? `<div class="barra" role="img" aria-label="Avance del evento: ${p}%"><i style="--p:${p}%"></i></div>` : ''}<div class="pie"><span>${esc(cuando)}</span>${e.enlace ? `<a href="${esc(e.enlace)}">${fuente(e.enlace)}</a>` : ''}</div></div></article>`;
  };
  $('[data-eventos]').innerHTML = act.map(tarjeta).join('') || '<p class="nota">No hay eventos activos por ahora.</p>';
  $$('.ev-f[data-local]').forEach(im => im.addEventListener('error', () => { im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.src = `img/${im.dataset.local}-900.webp`; im.removeAttribute('data-local'); im.nextElementSibling?.remove(); }, { once: true }));
}

await pausa();
/* Noticias al estilo de EA: imagen arriba, etiqueta, fecha, título y resumen. Abren la nota original */
if (noticias?.length) {
  /* Los avisos de Torneos FC van en Torneos; lo demás, en Eventos y noticias */
  const esAviso = n => n.categoria === 'Torneos FC', AV = noticias.filter(esAviso);
  if (AV.length) { $('[data-avisos-c]').hidden = false; $('[data-avisos]').innerHTML = AV.map((n, i) => { const loc = FOTOS.includes(n.imagen) ? n.imagen : FOTOS[i % FOTOS.length], ext = /^https?:/.test(n.enlace || ''); return `<a class="k aviso-k" href="${esc(n.enlace || '#torneos')}"${ext ? ' target="_blank" rel="noopener"' : ''}><img src="${esc(n.imagen_url || `img/${loc}-900.webp`)}" alt="" loading="lazy"><div><p class="me"><span class="chip on">Aviso</span>${n.fecha ? `<time datetime="${esc(n.fecha)}">${dia(hora(n.fecha))}</time>` : ''}</p><h4>${esc(n.titulo)}</h4><p>${esc(n.resumen || '')}</p></div></a>`; }).join(''); }
  noticias = noticias.filter(n => !esAviso(n));
  const N = [...noticias].sort((a, b) => (hora(b.fecha) ?? 0) - (hora(a.fecha) ?? 0)), cats = ['Todas', ...new Set(N.map(n => n.categoria).filter(Boolean))], VER = 8;
  const fechaL = f => hora(f).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  $('[data-noticias]').innerHTML = N.map((n, i) => { const ext = /^https?:/.test(n.enlace || ''), loc = FOTOS.includes(n.imagen) ? n.imagen : FOTOS[i % FOTOS.length];
    const im = n.imagen_url ? `<img src="${esc(n.imagen_url)}"${chica(n.imagen_url)} width="960" height="540" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-local="${loc}">` : `<img src="img/${loc}-900.webp" srcset="img/${loc}-480.webp 480w,img/${loc}-900.webp 900w" sizes="(max-width:720px) 100vw,25vw" width="900" height="591" alt="" loading="lazy" decoding="async">`;
    return `<a class="k nt" data-cat="${esc(n.categoria || '')}" href="${esc(n.enlace || '#noticias')}"${ext ? ' target="_blank" rel="noopener"' : ''}><div class="im">${im}</div><div class="tx"><span class="chip">${esc(n.categoria || 'Noticia')}</span>${n.fecha ? `<time datetime="${esc(n.fecha)}">${fechaL(n.fecha)}</time>` : ''}<h3>${esc(n.titulo)}</h3><p>${esc(n.resumen || '')}</p><span class="ir">${ext ? (/ea\.com/.test(n.enlace) ? 'Leer en EA' : 'Leer nota completa') : 'Ver'}</span></div></a>`; }).join('');
  /* Si una imagen de internet no carga, se usa la del sitio */
  $$('.nt [data-local]').forEach(im => im.addEventListener('error', () => { const n = im.dataset.local; im.removeAttribute('data-local'); im.referrerPolicy = ''; im.src = `img/${n}-900.webp`; }, { once: true }));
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
$$('.lado[data-local]').forEach(im => { const f = () => { im.src = `img/${im.dataset.local}-900.webp`; im.removeAttribute('data-local'); $('.fondo-v .cred')?.remove(); }; if (im.complete && !im.naturalWidth) f(); else im.addEventListener('error', f, { once: true }); });

$$('.cab-img .fd-img[data-local]').forEach(im => { const f = () => { im.src = `img/${im.dataset.local}-900.webp`; im.removeAttribute('data-local'); im.nextElementSibling?.remove(); }; if (im.complete && !im.naturalWidth) f(); else im.addEventListener('error', f, { once: true }); });

await pausa();
/* Imágenes: aparecen con un fundido corto al terminar de cargar, en vez de saltar de golpe */
if (anim) {
  const suave = img => { if (img.complete || img.dataset.fundido) return; img.dataset.fundido = 1; if (img.closest('.ini-h,.cab-img,.lu,.fc-p')) return; img.classList.add('carga'); const listo = () => { img.classList.remove('carga'); img.classList.add('llega'); }; img.addEventListener('load', listo, { once: true }); img.addEventListener('error', () => img.classList.remove('carga'), { once: true }); };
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
  $$('.cab,.pasos,.ev,.fama,.rs-n,.ini-tab,#portada .e-cta').forEach(el => { pide.observe(el); una.observe(el); });
  const io = new IntersectionObserver(es => { let k = 0; es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; io.unobserve(el); const d = Math.min(k++, 5) * .05 + 's'; conFotos(el, () => { el.style.setProperty('--d', d); el.classList.add('vis'); /* Al terminar se quitan las clases (también si la tarjeta tiene su propio movimiento, como las que se inclinan) */
    let listo = false; const fin = () => { if (listo) return; listo = true; el.classList.remove('rev', 'vis', 'zoom'); el.style.removeProperty('--d'); };
    el.addEventListener('transitionend', ev => { if (ev.target === el && (ev.propertyName === 'transform' || ev.propertyName === 'opacity')) fin(); }); setTimeout(fin, 1400); }); }); }, { rootMargin: '0px 0px -4% 0px' });
  /* Se preparan solo los bloques que están abajo de la pantalla. Los apartados ocultos se preparan
     la primera vez que se abren (antes no se animaban porque al cargar no se veían) */
  /* Incluye los bloques del Inicio (carrusel, tarjetas, mosaico, patrocinadores y Discord) para que todas las secciones entren igual */
  const SEL = '.cab,.prox>*,.pasos li,.sub,.tri>.k,.banda,.letras,.par>.k,.nota,.ev,.filtros,.nt,.rss>*,.fama,.vids>a,details,footer>div>*,#portada .ini-s,#portada .ini-pr>*,#portada .ini-t>h2,#portada .ib>*,#portada .patro,#portada .e-cta';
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
