(async () => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pon = (s, t) => $$(s).forEach(e => e.textContent = t);
const y = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a.at(-1) : String(a[0]);
const foto = (n, s) => `<img src="img/${n}.webp" srcset="img/${n}-900.webp 900w,img/${n}.webp 1600w" sizes="${s}" width="1600" height="1050" loading="lazy" alt="">`;
const calma = matchMedia('(prefers-reduced-motion:reduce)'), anim = document.documentElement.classList.contains('anim');

/* Menú */
const cab = $('header'), abre = $('#abre'), menu = v => { cab.classList.toggle('abierto', v); abre.setAttribute('aria-expanded', v); };
abre.onclick = () => menu(!cab.classList.contains('abierto')); $$('nav a').forEach(a => a.onclick = () => menu(false)); addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

/* Portada: se desliza con el dedo, el mouse, los puntos o las flechas del teclado */
{
  const riel = $('.riel'), sl = $$('.s'), n = sl.length, pts = $$('.puntos button'); let act = 0, x0 = null, l0 = 0, movio = false;
  const ir = i => riel.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * riel.clientWidth, behavior: calma.matches ? 'auto' : 'smooth' });
  const mira = () => { act = Math.round(riel.scrollLeft / riel.clientWidth); pts.forEach((b, i) => b.setAttribute('aria-current', i === act)); sl.forEach((s, i) => s.classList.toggle('act', i === act)); };
  riel.addEventListener('scroll', mira, { passive: true }); mira(); riel.classList.add('vivo'); pts.forEach((b, i) => b.onclick = () => ir(i));
  riel.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && e.target === riel) { e.preventDefault(); ir(act + d); } };
  riel.onpointerdown = e => { if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; l0 = riel.scrollLeft; movio = false; };
  addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; if (!movio && Math.abs(d) > 6) { movio = true; riel.classList.add('jala'); } if (movio) riel.scrollLeft = l0 - d; });
  addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0, i = Math.round(l0 / riel.clientWidth); x0 = null; if (!movio) return; ir(Math.abs(d) > 60 ? i - Math.sign(d) : i); setTimeout(() => riel.classList.remove('jala'), calma.matches ? 0 : 600); });
  riel.addEventListener('click', e => { if (movio) { e.preventDefault(); movio = false; } }, true); riel.addEventListener('dragstart', e => e.preventDefault());
}

/* Datos: si un archivo tiene un error, lo demás sigue funcionando */
const lee = n => fetch('datos/' + n + '.json').then(r => r.json()).catch(e => (console.error('Revisa datos/' + n + '.json:', e.message), null));
const [torneos, grupos, campeones, videos] = await Promise.all(['torneos', 'grupos', 'campeones', 'videos'].map(lee));
const IMG = ['corona', 'equipo', 'red', 'duelo', 'celular'];

/* Campeones */
if (campeones?.length) {
  const C = [...campeones].reverse(), d = $('#ficha'); let n = 0;
  pon('[data-campeon]', C[0].jugador); pon('[data-resumen]', `${C.length} torneos jugados`);
  if (anim) { const r = $('[data-resumen]'); new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); const t0 = performance.now(), paso = t => { const k = Math.min(1, (t - t0) / 1200); r.textContent = `${Math.round(C.length * (1 - (1 - k) ** 3))} torneos jugados`; if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }).observe(r); }
  $('[data-lista]').innerHTML = C.map((c, i) => `<li><button type="button" data-i="${i}"><span>${esc(c.jugador)}</span><span>Torneo ${c.torneo}</span></button></li>`).join('');
  $('[data-tri]').innerHTML = C.slice(0, 3).map((c, i) => `<button type="button" class="k" data-i="${i}">${foto(IMG[i], '(max-width:720px) 130vw,65vw')}<p>Torneo ${c.torneo}</p><h3 class="a nick">${esc(c.jugador)}</h3><span class="b">Ver torneo</span></button>`).join('');
  const llena = () => { const c = C[n], o = campeones.filter(x => x.jugador === c.jugador && x !== c).map(x => x.torneo); d.querySelector('.fi').innerHTML = foto(IMG[n % IMG.length], '520px'); $('#ft').textContent = 'Torneo ' + c.torneo; d.querySelector('dl').innerHTML = [['Campeón', c.jugador], ['Jugadores', c.jugadores], ['Premio', c.premio || '1 pase estelar'], ['También ganó', o.length && 'Torneo ' + y(o)]].filter(x => x[1]).map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join(''); d.querySelector('[data-f="-1"]').disabled = n === C.length - 1; d.querySelector('[data-f="1"]').disabled = n === 0; };
  $$('[data-i]').forEach(b => b.onclick = () => { n = +b.dataset.i; llena(); d.showModal(); });
  d.onclick = e => { const f = e.target.closest('[data-f]')?.dataset.f; if (e.target === d || f === '0') d.close(); else if (f) { n = Math.max(0, Math.min(C.length - 1, n - f)); llena(); } };
}

/* Próximo torneo: el que ya empezó se quita solo */
if (torneos) {
  const ini = t => t.fecha ? new Date(t.fecha + ':00-06:00') : null;
  const pinta = () => {
    const t = torneos.filter(t => !t.fecha || ini(t) > Date.now()).sort((a, b) => (ini(a) ?? Infinity) - (ini(b) ?? Infinity))[0], f = t && ini(t);
    pon('[data-num]', t ? t.numero : Math.max(0, ...torneos.map(t => t.numero)) + 1);
    if (!f || isNaN(f)) { pon('[data-fecha]', 'Fecha por anunciar'); return; }
    const m = Math.ceil((f - Date.now()) / 60000), falta = m >= 1440 ? `${Math.floor(m / 1440)} d ${Math.floor(m % 1440 / 60)} h` : `${Math.floor(m / 60)} h ${m % 60} min`;
    pon('[data-fecha]', `${f.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}, ${f.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' }).replace(/\.$/, '')}. Faltan ${falta}`);
    return t;
  };
  const t = pinta(); setInterval(pinta, 20000);
  if (t) { const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Event', name: `Rainor FC, torneo ${t.numero} de FC Mobile`, startDate: t.fecha + ':00-06:00', eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled', location: { '@type': 'VirtualLocation', url: 'https://discord.gg/4aphfzBJG' }, organizer: { '@type': 'Organization', name: 'Rainor FC' } }); document.head.append(s); }
}

/* Grupos: la tabla sale de los marcadores */
const aviso = '<li class="av"><h3 class="a">No te pierdas un partido</h3><p>Avisos en <a href="https://discord.gg/4aphfzBJG">Discord</a></p></li>';
$('[data-sigue]').innerHTML = aviso;
if (grupos) {
  const PARES = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]], L = Object.keys(grupos), res = m => /^\s*(\d+)\s*-\s*(\d+)\s*$/.exec(m || ''), nom = (l, i) => grupos[l].jugadores[i] || `Lugar ${l}${i + 1}`;
  $('[data-letras]').innerHTML = L.map(l => `<button type="button" aria-label="Grupo ${l}">${l}</button>`).join('');
  const bl = $$('[data-letras] button'), pinta = l => {
    const t = [0, 1, 2, 3].map(i => ({ n: nom(l, i), i, pj: 0, gf: 0, gc: 0, p: 0 }));
    const r = PARES.map(([a, b], k) => { const m = res(grupos[l].marcadores[k]); if (!m) return 0; const x = +m[1], z = +m[2], A = t[a], B = t[b]; A.pj++; B.pj++; A.gf += x; A.gc += z; B.gf += z; B.gc += x; if (x > z) A.p += 3; else if (z > x) B.p += 3; else { A.p++; B.p++; } return x + '-' + z; });
    t.sort((a, b) => b.p - a.p || (b.gf - b.gc) - (a.gf - a.gc) || b.gf - a.gf || a.i - b.i);
    pon('[data-gt]', 'Grupo ' + l);
    $('[data-tabla]').innerHTML = t.map((j, i) => { const d = j.gf - j.gc; return `<tr><td>${i + 1}</td><td>${esc(j.n)}</td><td>${j.pj}</td><td>${d > 0 ? '+' : ''}${d}</td><td>${j.p}</td></tr>`; }).join('');
    $('[data-partidos]').innerHTML = PARES.map(([a, b], k) => `<li><span>${esc(nom(l, a))}</span><b${r[k] ? ' class="ya"' : ''}>${r[k] || 'vs'}</b><span>${esc(nom(l, b))}</span></li>`).join('');
    bl.forEach((b, i) => b.setAttribute('aria-pressed', L[i] === l));
  };
  bl.forEach((b, i) => b.onclick = () => pinta(L[i])); pinta(L[0]);
  /* Los 3 partidos que siguen */
  const pend = []; PARES.forEach(([a, b], k) => L.forEach(l => { if (!res(grupos[l].marcadores[k])) pend.push([l, Math.floor(k / 2) + 1, nom(l, a), nom(l, b)]); }));
  $('[data-sigue]').innerHTML = pend.slice(0, 3).map(p => `<li><p>Grupo ${esc(p[0])}, jornada ${p[1]}</p><b>${esc(p[2])}</b><b>${esc(p[3])}</b></li>`).join('') + aviso;
}

/* Videos: el reproductor se carga solo al tocarlo */
if (videos) {
  const V = ['celular', 'duelo', 'red', 'corona'];
  $('[data-videos]').innerHTML = videos.slice(0, 4).map((x, i) => `<a href="https://www.youtube.com/shorts/${encodeURIComponent(x.id)}" data-id="${esc(x.id)}"><span class="k">${foto(V[i], '(max-width:1000px) 50vw,25vw')}</span>${esc(x.titulo)}</a>`).join('');
  const d = $('#video'), caja = d.querySelector('div');
  if (self === top) $$('[data-videos] a').forEach(a => a.onclick = e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(a.dataset.id) + '?autoplay=1&playsinline=1'; f.title = a.textContent; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; caja.replaceChildren(f); d.showModal(); });
  d.querySelector('button').onclick = () => d.close(); d.onclose = () => caja.replaceChildren(); d.onclick = e => { if (e.target === d) d.close(); };
}
/* Animación al bajar: cada bloque aparece cuando entra a la pantalla */
if (anim && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => { let k = 0; es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; io.unobserve(el); el.style.setProperty('--d', Math.min(k++, 6) * .08 + 's'); el.classList.add('vis'); el.addEventListener('transitionend', ev => { if (ev.propertyName === 'transform') { el.classList.remove('rev', 'vis'); el.style.removeProperty('--d'); } }, { once: false }); }); }, { rootMargin: '0px 0px -8% 0px' });
  $$('.sec>h2,.tri>.k,.banda,.letras,.par>.k,.nota,.vids>a,details,.lista li,footer>div>*').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) return; el.classList.add('rev'); io.observe(el); });
}
})();
