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
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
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
const foto = (n, sizes) => `<img src="img/${n}-900.webp" srcset="img/${n}-900.webp 900w,img/${n}.webp 1600w" sizes="${sizes}" width="900" height="590" loading="lazy" decoding="async" draggable="false" alt="">`;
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
  $('[data-e-roster]').innerHTML = top.map((c, i) => {
    const titulos = campeones.filter(x => x.jugador === c.jugador).length;
    return `<li class="card">
      <a href="#campeones" aria-label="${esc(c.jugador)}, campeón del torneo ${c.torneo}${titulos > 1 ? `, ${titulos} títulos` : ''}">
        ${foto(FOTOS[i], i === 0 ? '(max-width:719px) 100vw, 50vw' : '(max-width:719px) 50vw, 25vw')}
        <span class="card__num">T${c.torneo}</span>
        <span class="card__pend">Foto [PENDIENTE]</span>
        <span class="card__velo" aria-hidden="true"></span>
        <span class="card__info">
          <span class="card__nick">${esc(c.jugador)}</span>
          <span class="card__rol"><b>Campeón</b> · Torneo ${c.torneo} · FC Mobile${titulos > 1 ? ` · ${titulos} títulos` : ''}</span>
        </span>
      </a></li>`;
  }).join('');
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
{
  const t = proximo(), num = t ? t.numero : Math.max(0, ...(campeones || []).map(c => c.torneo)) + 1;
  $('[data-e-proximo]').innerHTML = `<li class="fila fila--prox" data-img="duelo">
    <span class="fila__num"><span><small>Torneo</small><span data-e-cuenta>${num}</span></span></span>
    <div><p class="fila__titulo">Rainor FC · Torneo ${num}</p>
      <p class="fila__meta">FC Mobile · <b>${esc(t?.lugares ?? 48)} lugares</b> · ${esc(t?.entrada ?? 'Gratis')} · Premio: ${esc(t?.premio ?? '1 pase estelar')}</p></div>
    <p class="fila__fecha"><span class="vivo" aria-hidden="true"></span><span data-e-fecha>${fechaTxt(t)}</span></p>
    <div class="fila__btns">
      <a class="btn btn--blanco btn--chico" data-iman href="${DISCORD}">Inscribirme</a>
      <a class="btn btn--linea btn--chico" data-iman href="${EN_VIVO}">Ver en vivo</a>
    </div></li>`;
  setInterval(() => { const e = $('[data-e-fecha]'); if (e) e.textContent = fechaTxt(proximo()); }, 30000);
}

/* Resultados: últimos 4 torneos (solo datos reales: número, campeón y jugadores) */
if (campeones?.length) {
  $('[data-e-resultados]').innerHTML = [...campeones].reverse().slice(0, 4).map((c, i) => `<li class="fila" data-img="${FOTOS[(i + 1) % FOTOS.length]}">
    <span class="fila__num"><span><small>Torneo</small><span data-e-cuenta>${c.torneo}</span></span></span>
    <div><p class="fila__titulo">${esc(c.jugador)}</p><p class="fila__meta">Campeón · ${esc(c.jugadores)} jugadores</p></div>
    <p class="fila__fecha">Finalizado</p>
    <div class="fila__btns"></div></li>`).join('');
}

/* Videos del canal en carrusel */
if (videos?.length) {
  $('[data-e-carrusel]').innerHTML = videos.map((v, i) => `<li class="vid">
    <a href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" draggable="false">
      <span class="vid__img"><img src="https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg" width="480" height="360" loading="lazy" decoding="async" draggable="false" alt="" onerror="this.remove()">
        <span class="vid__play" aria-hidden="true"><svg viewBox="0 0 18 18"><path d="M3 1l14 8-14 8z" fill="#fff"/></svg></span></span>
      <p class="vid__t"><span class="vid__n">${String(i + 1).padStart(2, '0')}</span>${esc(v.titulo)}</p>
    </a></li>`).join('');
}

/* ---------- 3. INTERACCIÓN ---------- */
/* Carrusel: se arrastra con el mouse (el dedo usa el scroll nativo) y con flechas */
{
  const c = $('[data-e-carrusel]'); let x0 = null, l0 = 0, movio = false;
  c.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; l0 = c.scrollLeft; movio = false; });
  addEventListener('pointermove', e => {
    if (x0 === null) return; const d = e.clientX - x0;
    if (!movio && Math.abs(d) > 5) { movio = true; c.classList.add('arrastra'); }
    if (movio) c.scrollLeft = l0 - d;
  });
  addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; c.classList.remove('arrastra'); if (movio) setTimeout(() => movio = false, 0); });
  c.addEventListener('click', e => { if (movio) e.preventDefault(); }, true);
  c.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); c.scrollBy({ left: d * ($('.vid', c)?.offsetWidth || 300), behavior: calma ? 'auto' : 'smooth' });
  });
}

/* ---------- 4. MOVIMIENTO (solo con GSAP y sin "reducir movimiento") ---------- */
if (!G) return;
const ST = window.ScrollTrigger;
G.registerPlugin(ST);
document.documentElement.classList.add('e-gsap');

/* El menú de sitio.js muestra un apartado a la vez: al volver a Inicio se recalculan posiciones */
new MutationObserver(() => ST.refresh()).observe($('#portada'), { attributes: true, attributeFilter: ['hidden'] });

/* Titulares que suben palabra por palabra */
$$('.esp [data-palabras]').forEach(h => {
  const txt = h.textContent.trim();
  h.setAttribute('aria-label', txt);
  h.innerHTML = txt.split(/\s+/).map(w => `<span class="msk" aria-hidden="true"><span>${esc(w)}</span></span>`).join(' ');
  G.from($$('.msk>span', h), { yPercent: 115, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: h, start: 'top 88%' } });
});

/* Barra azul que barre al entrar a cada sección */
$$('.esp .e-barra').forEach(b => G.from(b, { scaleX: 0, duration: 1.1, ease: 'expo.inOut', scrollTrigger: { trigger: b, start: 'top 92%' } }));

/* Etiquetas pequeñas que se dibujan de izquierda a derecha */
$$('.esp .e-eti').forEach(e => G.fromTo(e, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', clearProps: 'clipPath', duration: 1, ease: 'expo.inOut', scrollTrigger: { trigger: e, start: 'top 92%' } }));

/* Hero: parallax de la imagen y el título se aleja al bajar */
G.to('.e-hero__media img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.e-hero', start: 'top top', end: 'bottom top', scrub: true } });
G.to('.e-hero__texto', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.e-hero', start: '30% top', end: 'bottom top', scrub: true } });

/* Cinta infinita: acelera con la velocidad del scroll y cambia de sentido */
{
  const riel = $('[data-e-cinta]');
  riel.innerHTML += riel.innerHTML;
  const loop = G.to(riel, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 });
  ST.create({ onUpdate: s => {
    G.to(loop, { timeScale: s.direction * (1 + Math.min(Math.abs(s.getVelocity()) / 400, 6)), duration: .25, overwrite: true });
    G.to(loop, { timeScale: s.direction, duration: 1, delay: .25, overwrite: false });
  } });
}

/* Texto gigante de fondo que se desplaza con el scroll */
$$('.esp [data-fondo]').forEach((t, i) => G.fromTo(t, { xPercent: i % 2 ? -30 : 0 }, { xPercent: i % 2 ? 0 : -30, ease: 'none', scrollTrigger: { trigger: t.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

/* Tarjetas de campeones: cortina azul que se retira, foto que se acomoda y nickname que sube */
ST.batch('.esp .card', { start: 'top 90%', once: true, onEnter: els => {
  G.timeline()
    .from(els, { y: 80, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1, clearProps: 'transform' })
    .to(els.map(e => $('.card__velo', e)), { scaleY: 0, transformOrigin: 'bottom', duration: .9, ease: 'expo.inOut', stagger: .1 }, .15)
    .from(els.map(e => $('img', e)), { scale: 1.35, duration: 1.6, ease: 'expo.out', stagger: .1, clearProps: 'transform' }, .4)
    .from(els.map(e => $('.card__nick', e)), { yPercent: 120, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1, clearProps: 'transform,opacity' }, .7)
    .from(els.map(e => $('.card__num', e)), { xPercent: -140, duration: .7, ease: 'back.out(2)', stagger: .1 }, .8);
} });
ST.batch('.esp .fila', { start: 'top 92%', once: true, onEnter: els => G.from(els, { x: -40, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08 }) });
ST.batch('.esp .vid', { start: 'top 92%', once: true, onEnter: els => G.from(els, { x: 120, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08 }) });

/* Números que cuentan desde cero */
$$('[data-e-cuenta]').forEach(e => {
  const n = +e.textContent, o = { v: 0 };
  if (!n) return;
  e.textContent = '0';
  G.to(o, { v: n, duration: 1.6, ease: 'power3.out', snap: { v: 1 }, onUpdate: () => e.textContent = o.v, scrollTrigger: { trigger: e, start: 'top 95%' } });
});

/* Llamado final: el texto gigante se desliza y el botón entra con rebote */
G.fromTo('.e-cta__h', { xPercent: 6 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: '.e-cta', start: 'top bottom', end: 'bottom top', scrub: true } });
G.fromTo('.e-cta .btn', { scale: .85, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: 'elastic.out(1,.5)', scrollTrigger: { trigger: '.e-cta .btn', start: 'top 95%' } });

/* Carrusel: los videos se inclinan según la velocidad al arrastrar o deslizar */
{
  const c = $('[data-e-carrusel]'), vids = $$('.vid', c); let l = c.scrollLeft, t;
  if (vids.length) {
    const sk = G.quickTo(vids, 'skewX', { duration: .4, ease: 'power3.out' });
    c.addEventListener('scroll', () => { const v = c.scrollLeft - l; l = c.scrollLeft; sk(G.utils.clamp(-10, 10, -v * .5)); clearTimeout(t); t = setTimeout(() => sk(0), 90); }, { passive: true });
  }
}

if (mouse) {
  /* Tarjetas de campeones: se inclinan en 3D siguiendo el mouse */
  $$('.esp .card').forEach(card => {
    const rx = G.quickTo(card, 'rotationX', { duration: .6, ease: 'power3.out' }), ry = G.quickTo(card, 'rotationY', { duration: .6, ease: 'power3.out' });
    G.set(card, { transformPerspective: 900 });
    card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 8); rx(-((e.clientY - r.top) / r.height - .5) * 8); });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
  /* Botones magnéticos */
  $$('.esp [data-iman]').forEach(b => {
    const x = G.quickTo(b, 'x', { duration: .5, ease: 'power3.out' }), y = G.quickTo(b, 'y', { duration: .5, ease: 'power3.out' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .3); y((e.clientY - r.top - r.height / 2) * .4); });
    b.addEventListener('pointerleave', () => G.to(b, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.4)' }));
  });
  /* Imagen que sigue al mouse sobre las filas de torneos */
  const s = $('[data-e-sigue]'), img = $('img', s);
  G.set(s, { xPercent: -50, yPercent: -50, scale: .6 });
  const sx = G.quickTo(s, 'x', { duration: .6, ease: 'power3.out' }), sy = G.quickTo(s, 'y', { duration: .6, ease: 'power3.out' });
  let px = 0;
  $$('.esp .fila').forEach(f => {
    f.addEventListener('pointerenter', e => { img.src = `img/${f.dataset.img}-900.webp`; G.set(s, { x: e.clientX + 180, y: e.clientY }); G.to(s, { opacity: 1, scale: 1, duration: .45, ease: 'expo.out' }); });
    f.addEventListener('pointerleave', () => G.to(s, { opacity: 0, scale: .6, duration: .35, ease: 'power2.in' }));
    f.addEventListener('pointermove', e => { sx(e.clientX + 180); sy(e.clientY); G.to(s, { rotation: G.utils.clamp(-10, 10, (e.clientX - px) * .6), duration: .5 }); px = e.clientX; });
  });
}
ST.refresh();

/* ---------- helpers del hero ---------- */
function partirLetras() {
  $$('[data-e-letras]').forEach(e => { e.innerHTML = [...e.textContent].map(ch => `<span class="l" aria-hidden="true">${esc(ch)}</span>`).join(''); });
}
function introHero() {
  const quita = () => document.documentElement.classList.remove('e-js');
  if (!G) return quita();
  /* Telón azul con el escudo que se va en diagonal (solo si se entra por Inicio) */
  const enInicio = !$('#portada').hidden;
  const tl = G.timeline({ defaults: { ease: 'expo.out' }, onComplete: quita });
  let t0 = 0;
  if (enInicio) {
    const telon = document.createElement('div');
    telon.className = 'e-telon'; telon.setAttribute('aria-hidden', 'true');
    telon.innerHTML = '<img src="img/escudo.png" width="140" height="140" alt="">';
    document.body.append(telon);
    G.set(telon, { clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)' });
    tl.from($('img', telon), { scale: .6, opacity: 0, duration: .5, ease: 'back.out(2)' }, 0)
      .to(telon, { clipPath: 'polygon(0 0,100% 0,100% 0%,0 0%)', duration: 1, ease: 'expo.inOut' }, .55)
      .call(() => telon.remove(), null, 1.6);
    t0 = .6;
  }
  tl.fromTo('.e-hero__media img', { scale: 1.3 }, { scale: 1, duration: 2.2 }, t0)
    .fromTo('.e-hero__h1 .l', { y: 0, yPercent: 105, rotate: 8 }, { y: 0, yPercent: 0, rotate: 0, duration: 1.2, stagger: .05 }, t0 + .25)
    .fromTo('.e-hero [data-e-sube]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: .12 }, t0 + .65)
    .fromTo('.e-cinta', { yPercent: 160, rotate: 0 }, { yPercent: 0, rotate: -3, duration: 1.2 }, t0 + .75);
}
})();
