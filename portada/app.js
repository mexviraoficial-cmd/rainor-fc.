/* ==========================================================================
   RAINOR FC · Portada esports · JS vanilla + GSAP/ScrollTrigger
   1) Datos  2) Pintar secciones  3) Interacción  4) Movimiento
   Todo el movimiento se apaga con prefers-reduced-motion.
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

/* ---------- 1. DATOS ----------
   Se leen de /datos/*.json (los mismos que usa el sitio actual).
   RESPALDO: copia de esos archivos para cuando la página se abre como archivo
   local (file://), donde el navegador no deja leerlos. */
const RESPALDO = {
  torneos: [{ numero: 19, fecha: '', lugares: 48, entrada: 'Gratis', premio: '1 pase estelar' }],
  campeones: [['Por confirmar',48],['h7y_orixy',48],['dzlxn',48],['Ney.10',48],['mamamilaF.C.',48],['JosuElGosu',48],['Fcdrako',48],['Rtg',48],['Aczin231x',48],['(-_-)',48],['el31cho07',48],['cary.D',48],['manti09',48],['14 〆 D O U E ツ',48],['Katsu_rx',48],['14 〆 D O U E ツ',48],['brayanlmbp',48],['Katsu_rx',28]].map(([jugador, jugadores], i) => ({ torneo: i + 1, jugador, jugadores })),
  videos: [['qe_KN763HM8','Nueva liga de FC Mobile para la comunidad'],['nROGEcKctNU','Mejores extremos izquierdos calidad precio'],['_AsF56DTA1U','Jugadores que recomiendo: extremos derechos'],['XAplRcSoiNk','Que buen portero'],['oK5g9A98Z5w','Jugadores calidad precio con el tío Kunde'],['DFNWhlxPBZ0','Mejores jugadores del evento campeones'],['wm6EualloRY','Nuevas noticias sobre FC Mobile']].map(([id, titulo]) => ({ id, titulo }))
};
const lee = n => fetch('datos/' + n + '.json').then(r => r.ok ? r.json() : Promise.reject()).catch(() => RESPALDO[n]);

/* Animación de entrada del hero: arranca ya, sin esperar los datos */
partirLetras();
introHero();

const [torneos, campeones, videos] = await Promise.all(['torneos', 'campeones', 'videos'].map(lee));

/* ---------- 2. PINTAR ---------- */
const FOTOS = ['duelo', 'corona', 'reto', 'pase', 'celular', 'red'];
const foto = (n, sizes, extra = '') => `<img src="img/${n}-900.webp" srcset="img/${n}-900.webp 900w,img/${n}.webp 1600w" sizes="${sizes}" width="900" height="590" loading="lazy" decoding="async" draggable="false" alt="" ${extra}>`;

/* Roster: los 5 campeones más recientes, sin repetir. */
if (campeones?.length) {
  const C = [...campeones].reverse();
  $('[data-resumen]').innerHTML = `<span data-cuenta>${C.length}</span> torneos jugados · <span data-cuenta>${new Set(C.filter(c => c.jugador !== 'Por confirmar').map(c => c.jugador)).size}</span> campeones distintos`;
  const vistos = new Set(), top = [];
  for (const c of C) {
    if (c.jugador === 'Por confirmar' || vistos.has(c.jugador)) continue;
    vistos.add(c.jugador); top.push(c); if (top.length === 5) break;
  }
  $('[data-roster]').innerHTML = top.map((c, i) => {
    const titulos = campeones.filter(x => x.jugador === c.jugador).length;
    return `<li class="card">
      <a href="anterior.html#campeones" aria-label="${esc(c.jugador)}, campeón del torneo ${c.torneo}${titulos > 1 ? `, ${titulos} títulos` : ''}">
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

/* Próximo torneo, con cuenta regresiva (hora del centro de México) */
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
  const t = proximo(), num = t ? t.numero : (campeones?.length || 0) + 1;
  $$('[data-num]').forEach(e => e.textContent = num);
  $('[data-proximo]').innerHTML = `<li class="fila fila--prox" data-img="duelo">
    <span class="fila__num"><span><small>Torneo</small><span data-cuenta>${num}</span></span></span>
    <div><p class="fila__titulo">Rainor FC · Torneo ${num}</p>
      <p class="fila__meta">FC Mobile · <b>${t?.lugares ?? 48} lugares</b> · ${esc(t?.entrada ?? 'Gratis')} · Premio: ${esc(t?.premio ?? '1 pase estelar')}</p></div>
    <p class="fila__fecha"><span class="vivo" aria-hidden="true"></span><span data-fecha>${fechaTxt(t)}</span></p>
    <div class="fila__btns">
      <a class="btn btn--blanco btn--chico" data-iman href="${DISCORD}">Inscribirme</a>
      <a class="btn btn--linea btn--chico" data-iman href="${EN_VIVO}">Ver en vivo</a>
    </div></li>`;
  setInterval(() => { const e = $('[data-fecha]'); if (e) e.textContent = fechaTxt(proximo()); }, 30000);
}

/* Resultados: últimos 4 torneos (solo datos reales: número, campeón y jugadores) */
if (campeones?.length) {
  $('[data-resultados]').innerHTML = [...campeones].reverse().slice(0, 4).map((c, i) => `<li class="fila" data-img="${FOTOS[(i + 1) % FOTOS.length]}">
    <span class="fila__num"><span><small>Torneo</small><span data-cuenta>${c.torneo}</span></span></span>
    <div><p class="fila__titulo">${esc(c.jugador)}</p><p class="fila__meta">Campeón · ${c.jugadores} jugadores</p></div>
    <p class="fila__fecha">Finalizado</p>
    <div class="fila__btns"></div></li>`).join('');
}

/* Videos del canal (carrusel) */
if (videos?.length) {
  $('[data-carrusel]').innerHTML = videos.map((v, i) => `<li class="vid">
    <a href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" draggable="false">
      <span class="vid__img"><img src="https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg" width="480" height="360" loading="lazy" decoding="async" draggable="false" alt="" onerror="this.remove()">
        <span class="vid__play" aria-hidden="true"><svg viewBox="0 0 18 18"><path d="M3 1l14 8-14 8z" fill="#fff"/></svg></span></span>
      <p class="vid__t"><span class="vid__n">${String(i + 1).padStart(2, '0')}</span>${esc(v.titulo)}</p>
    </a></li>`).join('');
}

/* ---------- 3. INTERACCIÓN ---------- */

/* Navbar: se oculta al bajar y aparece al subir */
{
  const nav = $('[data-nav]'); let y0 = scrollY, raf = 0;
  const mira = () => {
    raf = 0; const y = scrollY, d = y - y0;
    nav.classList.toggle('solida', y > 40);
    if (Math.abs(d) > 6) { nav.classList.toggle('oculta', d > 0 && y > 200 && !nav.contains(document.activeElement)); y0 = y; }
  };
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(mira); }, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('oculta'));
  mira();
}

/* Carrusel: se arrastra con el mouse (el dedo usa el scroll nativo) y con flechas */
{
  const c = $('[data-carrusel]'); let x0 = null, l0 = 0, movio = false;
  c.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; l0 = c.scrollLeft; movio = false; });
  addEventListener('pointermove', e => {
    if (x0 === null) return; const d = e.clientX - x0;
    if (!movio && Math.abs(d) > 5) { movio = true; c.classList.add('arrastra'); }
    if (movio) c.scrollLeft = l0 - d;
  });
  addEventListener('pointerup', () => {
    if (x0 === null) return; x0 = null;
    c.classList.remove('arrastra');                      // vuelve el snap: se acomoda solo
    if (movio) setTimeout(() => movio = false, 0);
  });
  c.addEventListener('click', e => { if (movio) e.preventDefault(); }, true);
  c.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); c.scrollBy({ left: d * ($('.vid', c)?.offsetWidth || 300), behavior: calma ? 'auto' : 'smooth' });
  });
}

/* ---------- 4. MOVIMIENTO (solo si hay GSAP y no se pidió menos movimiento) ---------- */
if (!G) return;
const ST = window.ScrollTrigger;
G.registerPlugin(ST);
document.documentElement.classList.add('gsap');

/* Titulares que suben palabra por palabra */
$$('[data-palabras]').forEach(h => {
  const txt = h.textContent.trim();
  h.setAttribute('aria-label', txt);
  h.innerHTML = txt.split(/\s+/).map(w => `<span class="msk" aria-hidden="true"><span>${esc(w)}</span></span>`).join(' ');
  G.from($$('.msk>span', h), { yPercent: 115, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: h, start: 'top 88%' } });
});

/* Barra azul que barre al entrar a cada sección */
$$('.barra').forEach(b => G.from(b, { scaleX: 0, duration: 1.1, ease: 'expo.inOut', scrollTrigger: { trigger: b, start: 'top 92%' } }));

/* Hero: parallax de la imagen y el título se aleja al bajar */
G.to('.hero__media img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
G.to('.hero__texto', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });

/* Cinta infinita: acelera con la velocidad del scroll y cambia de sentido */
{
  const riel = $('[data-cinta]');
  riel.innerHTML += riel.innerHTML;                      // duplicado = loop sin cortes
  const loop = G.to(riel, { xPercent: -50, duration: 26, ease: 'none', repeat: -1 });
  let dir = 1;
  ST.create({ onUpdate: s => {
    dir = s.direction;
    G.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(s.getVelocity()) / 400, 6)), duration: .25, overwrite: true });
    G.to(loop, { timeScale: dir, duration: 1, delay: .25, overwrite: false });
  } });
}

/* Tarjetas del roster, filas y videos entran en cascada */
ST.batch('.card', { start: 'top 90%', once: true, onEnter: els => {
  const tl = G.timeline();
  tl.from(els, { y: 80, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1, clearProps: 'transform' })
    .to(els.map(e => $('.card__velo', e)), { scaleY: 0, transformOrigin: 'bottom', duration: .9, ease: 'expo.inOut', stagger: .1 }, .15)
    .from(els.map(e => $('img', e)), { scale: 1.35, duration: 1.6, ease: 'expo.out', stagger: .1, clearProps: 'transform' }, .4)
    .from(els.map(e => $('.card__nick', e)), { yPercent: 120, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1, clearProps: 'transform,opacity' }, .7)
    .from(els.map(e => $('.card__num', e)), { xPercent: -140, duration: .7, ease: 'back.out(2)', stagger: .1 }, .8);
} });
ST.batch('.fila', { start: 'top 92%', once: true, onEnter: els => G.from(els, { x: -40, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08 }) });
ST.batch('.vid', { start: 'top 92%', once: true, onEnter: els => G.from(els, { x: 120, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08 }) });

/* CTA: el texto gigante se desliza en diagonal mientras haces scroll */
G.fromTo('.cta__h', { xPercent: 6 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true } });

/* Barra de progreso de lectura */
G.to('[data-progreso]', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

/* Texto gigante de fondo: se desplaza a lo ancho con el scroll */
$$('[data-fondo]').forEach((t, i) => G.fromTo(t, { xPercent: i % 2 ? -30 : 0 }, { xPercent: i % 2 ? 0 : -30, ease: 'none', scrollTrigger: { trigger: t.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

/* Números que cuentan desde cero al aparecer */
$$('[data-cuenta]').forEach(e => {
  const n = +e.textContent, o = { v: 0 };
  if (!n) return;
  e.textContent = '0';
  G.to(o, { v: n, duration: 1.6, ease: 'power3.out', snap: { v: 1 }, onUpdate: () => e.textContent = o.v, scrollTrigger: { trigger: e, start: 'top 95%' } });
});

/* Las etiquetas pequeñas (·—— SALÓN DE CAMPEONES) se dibujan de izquierda a derecha */
$$('.eti').forEach(e => G.fromTo(e, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', clearProps: 'clipPath', duration: 1, ease: 'expo.inOut', scrollTrigger: { trigger: e, start: 'top 92%' } }));

/* Botón final: pulso para llamar la atención cuando entra en pantalla */
G.fromTo('.cta .btn', { scale: .85, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: 'elastic.out(1,.5)', scrollTrigger: { trigger: '.cta .btn', start: 'top 95%' } });

/* Carrusel: los videos se inclinan según la velocidad al arrastrar o deslizar */
{
  const c = $('[data-carrusel]'), vids = $$('.vid', c); let l = c.scrollLeft, t;
  const sk = G.quickTo(vids, 'skewX', { duration: .4, ease: 'power3.out' });
  c.addEventListener('scroll', () => {
    const v = c.scrollLeft - l; l = c.scrollLeft;
    sk(G.utils.clamp(-10, 10, -v * .5)); clearTimeout(t); t = setTimeout(() => sk(0), 90);
  }, { passive: true });
}

if (mouse) {
  /* Tarjetas del roster: se inclinan en 3D siguiendo el mouse */
  $$('.card').forEach(card => {
    const rx = G.quickTo(card, 'rotationX', { duration: .6, ease: 'power3.out' }), ry = G.quickTo(card, 'rotationY', { duration: .6, ease: 'power3.out' });
    G.set(card, { transformPerspective: 900 });
    card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 8); rx(-((e.clientY - r.top) / r.height - .5) * 8); });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });

  /* Botones magnéticos */
  $$('[data-iman]').forEach(b => {
    const x = G.quickTo(b, 'x', { duration: .5, ease: 'power3.out' }), y = G.quickTo(b, 'y', { duration: .5, ease: 'power3.out' });
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .3); y((e.clientY - r.top - r.height / 2) * .4); });
    b.addEventListener('pointerleave', () => G.to(b, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.4)' }));
  });

  /* Imagen que sigue al mouse sobre las filas de torneos */
  const s = $('[data-sigue]'), img = $('img', s);
  G.set(s, { xPercent: -50, yPercent: -50, scale: .6 });
  const sx = G.quickTo(s, 'x', { duration: .6, ease: 'power3.out' }), sy = G.quickTo(s, 'y', { duration: .6, ease: 'power3.out' });
  let px = 0;
  $$('.fila').forEach(f => {
    f.addEventListener('pointerenter', e => { img.src = `img/${f.dataset.img}-900.webp`; G.set(s, { x: e.clientX + 180, y: e.clientY }); G.to(s, { opacity: 1, scale: 1, duration: .45, ease: 'expo.out' }); });
    f.addEventListener('pointerleave', () => G.to(s, { opacity: 0, scale: .6, duration: .35, ease: 'power2.in' }));
    f.addEventListener('pointermove', e => { sx(e.clientX + 180); sy(e.clientY); G.to(s, { rotation: G.utils.clamp(-10, 10, (e.clientX - px) * .6), duration: .5 }); px = e.clientX; });
  });
}

ST.refresh();

/* ---------- helpers del hero ---------- */
function partirLetras() {
  $$('[data-letras]').forEach(e => { e.innerHTML = [...e.textContent].map(ch => `<span class="l" aria-hidden="true">${esc(ch)}</span>`).join(''); });
}
function introHero() {
  if (!G) { document.documentElement.classList.remove('js'); return; }
  /* Telón azul con el logo que se va en diagonal y destapa la página */
  const telon = document.createElement('div');
  telon.className = 'telon'; telon.setAttribute('aria-hidden', 'true');
  telon.innerHTML = $('.nav__marca svg').outerHTML.replace('#4f69ff', '#050608');
  document.body.append(telon);
  G.set(telon, { clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)' });
  const tl = G.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => document.documentElement.classList.remove('js') });
  tl.from($('svg', telon), { scale: .6, opacity: 0, duration: .5, ease: 'back.out(2)' }, 0)
    .to(telon, { clipPath: 'polygon(0 0,100% 0,100% 0%,0 0%)', duration: 1, ease: 'expo.inOut' }, .55)
    .call(() => telon.remove(), null, 1.6)
    .fromTo('.hero__media img', { scale: 1.3 }, { scale: 1, duration: 2.2 }, .6)
    .fromTo('.hero__h1 .l', { y: 0, yPercent: 105, rotate: 8 }, { y: 0, yPercent: 0, rotate: 0, duration: 1.2, stagger: .05 }, .85)
    .fromTo('.hero [data-sube]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: .12 }, 1.25)
    .fromTo('.cinta', { yPercent: 160, rotate: 0 }, { yPercent: 0, rotate: -3, duration: 1.2 }, 1.35)
    .fromTo('.nav', { yPercent: -100 }, { yPercent: 0, duration: .9, clearProps: 'transform' }, 1.3);
}
})();
