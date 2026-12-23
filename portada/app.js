/* ==========================================================================
   RAINOR FC · Bloques estilo esports del apartado Inicio
   JS vanilla + GSAP/ScrollTrigger. Convive con sitio.js: solo toca elementos
   con data-e-* o dentro de .esp. Todo el movimiento se apaga con
   prefers-reduced-motion.
   1) Datos  2) Pintar  3) Interacción  4) Movimiento
   ========================================================================== */
(async () => {
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = !calma && window.gsap && window.ScrollTrigger ? window.gsap : null;
const DISCORD = 'https://discord.gg/4aphfzBJG';
const EN_VIVO = 'https://www.youtube.com/@rainorfcfutbol/live';
if (!$('.esp')) return;

/* Animación de entrada del hero: arranca ya, sin esperar los datos */
partirLetras();
introHero();

/* ---------- 1. DATOS (los mismos archivos de /datos que usa sitio.js) ---------- */
const lee = n => fetch('datos/' + n + '.json').then(r => r.ok ? r.json() : Promise.reject()).catch(() => (console.error('Revisa datos/' + n + '.json'), null));
const [torneos, campeones, videos] = await Promise.all(['torneos', 'campeones', 'videos'].map(lee));

/* ---------- 2. PINTAR ---------- */
const FOTOS = ['duelo', 'corona', 'reto', 'pase', 'celular', 'red'];
const foto = (n, sizes) => `<img src="img/${n}-900.webp" srcset="img/${n}-480.webp 480w,img/${n}-900.webp 900w,img/${n}.webp 1600w" sizes="${sizes}" width="900" height="590" loading="lazy" decoding="async" draggable="false" alt="">`;
/* Ilustración del campeón (la misma de Torneos recientes); si no carga, foto del sitio */
const retrato = (c, n) => c.ilustracion
  ? `<img class="ilu" src="${esc(c.ilustracion)}" width="900" height="1200" loading="lazy" decoding="async" draggable="false" alt="" onerror="this.onerror=null;this.className='';this.removeAttribute('width');this.src='img/${n}-900.webp'">`
  : foto(n, '(max-width:719px) 50vw, 25vw');
const conocido = c => c.jugador && c.jugador !== 'Por confirmar';

/* Campeones: los 5 más recientes, sin repetir */
if (campeones?.length) {
  const C = [...campeones].reverse();
  $('[data-e-resumen]').innerHTML = `<span data-e-cuenta>${C.length}</span> torneos jugados · <span data-e-cuenta>${new Set(C.filter(conocido).map(c => c.jugador)).size}</span> campeones distintos`;
  const vistos = new Set(), top = [];
  for (const c of C) {
    if (!conocido(c) || vistos.has(c.jugador)) continue;
    vistos.add(c.jugador); top.push(c); if (top.length === 5) break;
  }
  /* Salón de campeones: 5 en fila, el más reciente al centro; al elegir uno pasa al frente */
  const orden = [3, 1, 0, 2, 4].filter(i => top[i]);
  const roster = $('[data-e-roster]');
  const pie = c => { const t = campeones.filter(x => x.jugador === c.jugador).length;
    return `<p class="lu-eti">Campeón · Torneo ${c.torneo}${c.apodo ? ` · ${esc(c.apodo)}` : ''}</p><p class="lu-nick">${esc(c.jugador)}</p><p class="lu-dato">${t > 1 ? `${t} títulos · ` : ''}${c.jugadores ? `${esc(c.jugadores)} jugadores` : 'FC Mobile'}</p>`; };
  roster.innerHTML = `<div class="lu-fila">${orden.map(i => { const c = top[i];
    return `<button type="button" class="lu" data-lu="${i}" aria-pressed="${i === 0}" aria-label="Ver a ${esc(c.jugador)}, campeón del torneo ${c.torneo}">${retrato(c, FOTOS[i])}</button>`; }).join('')}</div><div class="lu-pie" aria-live="polite">${pie(top[0])}</div>`;
  const botones = $$('.lu', roster), caja = $('.lu-pie', roster);
  botones.forEach(b => b.addEventListener('click', () => { botones.forEach(x => x.setAttribute('aria-pressed', x === b)); caja.innerHTML = pie(top[+b.dataset.lu]); }));
}

/* Próximo torneo, con cuenta regresiva (fechas en hora del centro de México) */
const ini = t => t.fecha ? new Date(t.fecha + ':00-06:00') : null;
const proximo = () => (torneos || []).filter(t => !t.fecha || ini(t) > Date.now()).sort((a, b) => (ini(a) ?? Infinity) - (ini(b) ?? Infinity))[0];
const fechaTxt = t => {
  const f = t && ini(t);
  if (!f || isNaN(f)) return 'Fecha por anunciar';
  const m = Math.ceil((f - Date.now()) / 60000);
  const falta = m >= 1440 ? `${Math.floor(m / 1440)} d ${Math.floor(m % 1440 / 60)} h` : `${Math.floor(m / 60)} h ${m % 60} min`;
  return `${f.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })} · ${f.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })} · faltan ${falta}`;
};
if ($('[data-e-proximo]')) {
  const t = proximo(), num = t ? t.numero : Math.max(0, ...(campeones || []).map(c => c.torneo)) + 1;
  $('[data-e-proximo]').innerHTML = `<li class="fila fila--prox" data-img="duelo">
    <span class="fila__num"><span><small>Torneo</small><span data-e-cuenta>${num}</span></span></span>
    <div><p class="fila__titulo">Rainor FC · Torneo ${num}</p>
      <p class="fila__meta">FC Mobile · <b>${esc(t?.lugares ?? 48)} lugares</b> · ${esc(t?.entrada ?? 'Gratis')} · Premio: ${esc(t?.premio ?? '1 pase estelar')}</p></div>
    <p class="fila__fecha"><span class="vivo" aria-hidden="true"></span><span data-e-fecha>${fechaTxt(t)}</span></p>
    <div class="fila__btns">
      <a class="dc-btn dc-btn--chico" href="${DISCORD}"><svg width="18" height="18" aria-hidden="true"><use href="#i-discord"/></svg>Únete al Discord</a>
      <a class="btn btn--linea btn--chico" data-iman href="${EN_VIVO}">Ver en vivo</a>
    </div></li>`;
  setInterval(() => { const e = $('[data-e-fecha]'); if (e) e.textContent = fechaTxt(proximo()); }, 30000);
}

/* Resultados: últimos 4 torneos (solo datos reales: número, campeón y jugadores) */
if (campeones?.length && $('[data-e-resultados]')) {
  $('[data-e-resultados]').innerHTML = [...campeones].reverse().slice(0, 4).map((c, i) => `<li class="fila" data-img="${FOTOS[(i + 1) % FOTOS.length]}">
    <span class="fila__num"><span><small>Torneo</small><span data-e-cuenta>${c.torneo}</span></span></span>
    <div><p class="fila__titulo">${esc(c.jugador)}</p><p class="fila__meta">Campeón · ${esc(c.jugadores)} jugadores</p></div>
    <p class="fila__fecha">Finalizado</p>
    <div class="fila__btns"></div></li>`).join('');
}

/* Videos del canal en carrusel: portada vertical completa del short */
if (videos?.length && $('[data-e-carrusel]')) {
  $('[data-e-carrusel]').innerHTML = videos.map((v, i) => { const id = encodeURIComponent(v.id); return `<li class="vid">
    <a href="https://www.youtube.com/shorts/${id}" target="_blank" rel="noopener" draggable="false" aria-label="Ver: ${esc(v.titulo)}">
      <span class="vid__img"><img src="https://i.ytimg.com/vi/${id}/oar2.jpg" width="1080" height="1920" loading="lazy" decoding="async" draggable="false" alt="" onerror="if(!this.dataset.r){this.dataset.r=1;this.src='https://i.ytimg.com/vi/${id}/hqdefault.jpg'}else this.remove()">
        <span class="vid__tag" aria-hidden="true">Short</span>
        <span class="vid__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg></span></span>
      <p class="vid__t"><span class="vid__n">${String(i + 1).padStart(2, '0')}</span>${esc(v.titulo)}</p>
    </a></li>`; }).join('');
}

/* ---------- 3. INTERACCIÓN ---------- */
/* Carrusel: se arrastra con el mouse con inercia suave (el dedo usa el scroll nativo) y con flechas */
if ($('[data-e-carrusel]')) {
  const c = $('[data-e-carrusel]'); let x0 = null, l0 = 0, movio = false, vel = 0, lx = 0, lt = 0, raf = 0;
  const paso = () => $('.vid', c)?.getBoundingClientRect().width + parseFloat(getComputedStyle(c).columnGap || 16) || 300;
  const acomoda = () => { const p = paso(); c.scrollTo({ left: Math.round(c.scrollLeft / p) * p, behavior: calma ? 'auto' : 'smooth' }); setTimeout(() => c.classList.remove('arrastra'), calma ? 0 : 450); };
  const inercia = () => { vel *= .94; c.scrollLeft -= vel; if (Math.abs(vel) > .4) raf = requestAnimationFrame(inercia); else acomoda(); };
  c.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; cancelAnimationFrame(raf); x0 = lx = e.clientX; lt = performance.now(); l0 = c.scrollLeft; vel = 0; movio = false; });
  addEventListener('pointermove', e => {
    if (x0 === null) return; const d = e.clientX - x0, t = performance.now();
    if (!movio && Math.abs(d) > 5) { movio = true; c.classList.add('arrastra'); }
    if (movio) { c.scrollLeft = l0 - d; vel = vel * .6 + (e.clientX - lx) / Math.max(1, t - lt) * 16 * .4; lx = e.clientX; lt = t; }
  });
  addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; if (!movio) return; if (calma || Math.abs(vel) < 1) acomoda(); else raf = requestAnimationFrame(inercia); setTimeout(() => movio = false, 0); });
  c.addEventListener('click', e => { if (movio) e.preventDefault(); }, true);
  c.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); c.scrollBy({ left: d * paso(), behavior: calma ? 'auto' : 'smooth' });
  });
}

/* ---------- 4. MOVIMIENTO (solo con GSAP y sin "reducir movimiento") ---------- */
if (!G) return;
const ST = window.ScrollTrigger;
G.registerPlugin(ST);
document.documentElement.classList.add('e-gsap');

/* El menú de sitio.js muestra un apartado a la vez: al volver a Inicio se recalculan posiciones */
new MutationObserver(() => ST.refresh()).observe($('#portada'), { attributes: true, attributeFilter: ['hidden'] });

/* Reglas de movimiento: 200–500 ms, ease-out, una sola vez, cascada de 60 ms como máximo,
   solo transform y opacity. Sin parallax, sin bucles infinitos y sin efectos de cursor. */
const D = .45, E = 'power2.out', S = .06;
/* Solo se animan los bloques de Inicio; el Salón de campeones de Comunidad se muestra quieto */
const enInicio = e => !!e.closest('#portada');

/* Titulares que suben palabra por palabra */
$$('.esp [data-palabras]').filter(enInicio).forEach(h => {
  const txt = h.textContent.trim();
  h.setAttribute('aria-label', txt);
  h.innerHTML = txt.split(/\s+/).map(w => `<span class="msk" aria-hidden="true"><span>${esc(w)}</span></span>`).join(' ');
  G.from($$('.msk>span', h), { yPercent: 100, duration: D, ease: E, stagger: S, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
});

/* Barra azul y etiqueta que entran al llegar a cada sección */
$$('.esp .e-barra').filter(enInicio).forEach(b => G.from(b, { scaleX: 0, duration: D, ease: E, scrollTrigger: { trigger: b, start: 'top 92%', once: true } }));
$$('.esp .e-eti').filter(enInicio).forEach(e => G.from(e, { opacity: 0, x: -16, duration: D, ease: E, scrollTrigger: { trigger: e, start: 'top 92%', once: true } }));

/* Cinta azul: queda fija (sin bucle infinito); solo el texto repetido llena el ancho */
{ const riel = $('[data-e-cinta]'); riel.innerHTML += riel.innerHTML; }

/* Tarjetas de campeones: aparecen en cascada corta y la imagen se asienta */
ST.batch('.esp .card', { start: 'top 90%', once: true, onEnter: els => {
  G.from(els, { y: 20, opacity: 0, duration: D, ease: E, stagger: S, clearProps: 'transform,opacity' });
  G.from(els.map(e => $('img', e)), { scale: 1.05, duration: D, ease: E, stagger: S, clearProps: 'transform' });
} });
ST.batch('.esp .fila', { start: 'top 92%', once: true, onEnter: els => G.from(els, { y: 16, opacity: 0, duration: D, ease: E, stagger: S, clearProps: 'transform,opacity' }) });
ST.batch('.esp .vid', { start: 'top 92%', once: true, onEnter: els => G.from(els, { x: 24, opacity: 0, duration: D, ease: E, stagger: S, clearProps: 'transform,opacity' }) });

/* Números que cuentan desde cero */
$$('[data-e-cuenta]').filter(enInicio).forEach(e => {
  const n = +e.textContent, o = { v: 0 };
  if (!n) return;
  e.textContent = '0';
  G.to(o, { v: n, duration: .5, ease: E, snap: { v: 1 }, onUpdate: () => e.textContent = o.v, scrollTrigger: { trigger: e, start: 'top 95%', once: true } });
});

/* Llamado final: el botón aparece */
G.from('.e-cta .dc-btn', { y: 16, opacity: 0, duration: D, ease: E, scrollTrigger: { trigger: '.e-cta .dc-btn', start: 'top 95%', once: true } });
ST.refresh();

/* ---------- helpers del hero ---------- */
function partirLetras() {
  $$('[data-e-letras]').forEach(e => { e.innerHTML = [...e.textContent].map(ch => `<span class="l" aria-hidden="true">${esc(ch)}</span>`).join(''); });
}
function introHero() {
  const quita = () => document.documentElement.classList.remove('e-js');
  if (!G) return quita();
  G.timeline({ defaults: { ease: 'power2.out', duration: .45 }, onComplete: quita })
    /* El arte del premio se asienta mientras entra el texto */
    .fromTo('.hp-arte', { opacity: 0, y: 20, scale: .97 }, { opacity: 1, y: 0, scale: 1, duration: .5, clearProps: 'transform' }, 0)
    .fromTo('.e-hero__h1 .l', { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, stagger: .04 }, 0)
    .fromTo('.e-hero [data-e-sube]', { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: .06 }, .15)
    .fromTo('.e-cinta', { opacity: 0, y: 16 }, { opacity: 1, y: 0 }, .25);
}
})();
