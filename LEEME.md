# Rainor FC

Todo lo que cambia cada semana está en la carpeta `datos`. No necesitas tocar el diseño.

Si alguien cambia `estilos.css` o `sitio.js`, también debe cambiar el número que va después de `?v=` en `index.html`, para que los navegadores carguen la versión nueva.
En GitHub: abre el archivo, presiona el lápiz, cambia solo lo que va entre comillas y presiona **Commit changes**.

## datos/torneos.json
- `fecha`: hora del centro de México, así: `"2027-01-09T18:00"`. Vacía muestra "Fecha por anunciar".
- Cada visitante ve la fecha en su propia hora, con cuenta regresiva.
- Puedes poner varios torneos. El que ya empezó se quita solo de "Próximo".

## datos/grupos.json
- `jugadores`: los 4 equipos (o jugadores) del grupo. Puedes poner la bandera en emoji antes del nombre, como `"🇲🇽 México"`.
- `marcadores`: goles de cada partido, como `"2-1"`. Vacío significa sin jugar.
- El orden siempre es: 1 vs 2, 3 vs 4, 1 vs 3, 2 vs 4, 1 vs 4, 2 vs 3.
- El apartado de partidos muestra los que faltan por jugar.
- La tabla se calcula sola: puntos, diferencia de goles y goles a favor.

## datos/campeones.json
Agrega una línea al final con el nuevo campeón y cuántos jugadores participaron (`jugadores`). Pon una coma al final de la línea anterior.
La portada, la lista de campeones y los torneos recientes se actualizan solos.

## datos/videos.json
La página muestra los primeros 4. `id` es lo que va después de `/shorts/` o de `watch?v=` en el enlace de YouTube.

## datos/eventos.json
Eventos del juego FC Mobile. Cada uno lleva:
- `titulo`, `tipo` (por ejemplo "TOTY" o "Evento navideño") y `resumen` (una o dos frases).
- `inicio` y `fin`: hora del centro de México, así: `"2027-01-15T12:00"`. Pueden ir vacías.
- `cuando`: texto libre si no hay fecha exacta, como `"Enero de 2027, fecha por confirmar"`.
- `enlace`: la noticia oficial de EA.
La página marca solos los eventos "En curso" y "Próximamente", y quita los que ya terminaron.

## datos/noticias.json
- `fecha`: así: `"2026-12-17"`. Si la dejas vacía, la noticia va al final.
- `categoria`: "Noticias" o "Actualizaciones" para las de FC Mobile (salen en Eventos y noticias, y los filtros salen de aquí). Usa "Rainor FC" para avisos del torneo: esos salen en el apartado Torneos, en "Avisos".
- `titulo`, `resumen` y `enlace` (una página o un apartado como `"#campeones"`).
- `imagen` (opcional): corona, equipo, red, duelo, celular, pase o reto.
- `imagen_url` (opcional): dirección de una imagen de internet, como la de la noticia oficial. Pon también `credito` con de quién es. Si no carga, se usa `imagen`.
La noticia más reciente sale en grande. Las primeras también pasan por la cinta de "Lo último".

## datos/champions.json
Sección Champions 2026/2027 (formato de fase liga: 36 equipos en una tabla).
- `equipos`: los 36 equipos de la edición, con su bandera y su bombo. Ya están cargados.
- `partidos`: agrega cada partido así: `{ "jornada": 1, "local": "PSG", "visitante": "Arsenal", "marcador": "2-1" }`. El nombre debe ser igual al de `equipos`. Deja `"marcador": ""` si todavía no se juega.
La tabla (puntos, goles, diferencia) se calcula sola. Del 1.º al 8.º van a octavos, del 9.º al 24.º a playoffs y del 25.º al 36.º quedan eliminados.

No subas aquí tu Excel de gastos: este repositorio es público.

## Bloques estilo esports del Inicio
Están en la carpeta `portada` (`estilo.css`, `app.js` y GSAP en `vendor`). Leen los mismos archivos de `datos`, así que no hay nada extra que actualizar.
Las fotos de los campeones dicen "Foto [PENDIENTE]": cuando tengas fotos reales, avísame para ponerlas.

## Patrocinadores (datos/patrocinadores.json)
La franja de patrocinadores no se ve mientras la lista esté vacía. Para mostrarla, agrega a cada uno así:
`{"nombre": "Marca", "logo": "img/patrocinadores/marca.webp", "enlace": "https://..."}`

## Imágenes creadas con IA (Higgsfield)
Los pósters de campeones (`ilustracion` en datos/campeones.json), el mosaico de Inicio, los banners de Mundial y Champions,
4 eventos y las tarjetas de Comunidad se cargan desde Higgsfield. Si alguna no carga, el sitio muestra una foto local.

## Videos de TikTok e Instagram

La sección Videos muestra 4 videos de YouTube (`datos/videos.json`) y, debajo, 4 de TikTok y 4 de Instagram (`datos/videos-redes.json`). Al tocar cualquiera se abre el video en su red, así la página no carga reproductores.
Para cambiar uno, copia el enlace del video:
- TikTok: `tiktok.com/@rainorhols4360/video/7720476880339471624` → pon el número largo en `"id"`.
- Instagram: `instagram.com/reel/DgeCLIdtebi/` → pon el código en `"codigo"`.
Escribe el título en `"titulo"`. La portada se arma sola: `"portada"` son las líneas grandes (la última sale en azul), `"chip"` el texto chico, `"fondo"` la imagen (celular, corona, duelo, equipo, red o reto) y `"pos"` qué parte de la imagen se ve.
