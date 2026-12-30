# Torneos FC

Todo lo que cambia cada semana está en la carpeta `datos`. No necesitas tocar el diseño.

Si alguien cambia `estilos.css` o `sitio.js`, también debe cambiar el número que va después de `?v=` en `index.html`, para que los navegadores carguen la versión nueva.
En GitHub: abre el archivo, presiona el lápiz, cambia solo lo que va entre comillas y presiona **Commit changes**.

## datos/torneos.json
- `fecha`: hora del centro de México, así: `"2027-01-09T18:00"`. Vacía muestra "Fecha por anunciar".
- Cada visitante ve la fecha en su propia hora, con cuenta regresiva.
- Puedes poner varios torneos. El que ya empezó se quita solo de "Próximo".

## datos/mundial.json (dieciseisavos, octavos, cuartos, semifinales y final)

Cada fase es una lista de llaves, en orden. Mientras esté vacía, la página muestra "Por definir". Ejemplo:

    "dieciseisavos": [
      { "local": "🇲🇽 México", "visitante": "🇨🇦 Canadá", "marcador": "2-1" },
      { "local": "🇧🇷 Brasil", "visitante": "🇨🇭 Suiza", "marcador": "1-1", "penales": "3-4" }
    ]

El ganador pasa solo a la siguiente fase: la llave 1 se cruza con la 2, la 3 con la 4, y así.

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
- `categoria`: "Noticias" o "Actualizaciones" para las de FC Mobile (salen en Eventos y noticias, y los filtros salen de aquí). Usa "Torneos FC" para avisos del torneo: esos salen en el apartado Torneos, en "Avisos".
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

## Videos (YouTube, TikTok e Instagram)

**La sección Videos se quitó de la página (dic 2026); los datos se guardan por si vuelve.** Mostraba los 8 videos más vistos de cada red, sin repetir el mismo video en dos redes. YouTube está en `datos/videos.json` (también llena el carrusel de Inicio) y TikTok e Instagram en `datos/videos-redes.json`. Al tocar cualquiera se abre el video en su red.
- YouTube: `"id"` es el código del short (youtube.com/shorts/CÓDIGO). La portada sale sola desde YouTube.
- TikTok: el número largo del enlace (tiktok.com/@rainorhols4360/video/NÚMERO) va en `"id"`. TikTok no da su portada a otras páginas, así que se arma una con `"portada"` (líneas grandes, la última en azul), `"chip"` (texto chico), `"fondo"` (celular, corona, duelo, equipo, red o reto) y `"pos"` (qué parte se ve).
- Instagram: el código del enlace (instagram.com/reel/CÓDIGO/) va en `"codigo"`. La portada real sale sola desde Instagram; si un día no carga, se usa la armada.
- `"vistas"` es el número que sale arriba a la derecha (se escribe a mano, por ejemplo "1.4 M" o "84 mil").

## Trofeos y gráfica del Salón de la fama

**Trofeos con foto:** en `datos/campeones.json`, agrega al torneo `"trofeo": "img/trofeos/torneo-N.webp"`. La foto sale en la vitrina de Comunidad, junto al campeón y en la ficha del torneo. Los torneos sin foto usan el dibujo.

Cada torneo tiene su propio trofeo, dibujado en `trofeos.js` (cambian la copa, las asas, la base, el metal y el emblema, y lleva grabado el número del torneo). Salen junto a cada campeón en "Más títulos" y en el centro de la gráfica de pastel cuando eliges a un campeón. Todo se arma solo con `datos/campeones.json`: al agregar el Torneo 16, su trofeo y su rebanada aparecen solos.

## Champions: llaves y goleadores
- En `datos/champions.json`, `eliminatorias` guarda las llaves de cada fase (`playoffs`, `octavos`, `cuartos`, `semifinales`, `final`). Cada llave es `{ "local": "Equipo", "visitante": "Equipo", "marcador": "2-1" }`. Mientras estén vacías, el sitio muestra "Por definir".
- `goleadores` es una lista `{ "jugador": "Nick", "equipo": "Equipo", "goles": 3 }`. La tarjeta "Goleadores · Bota de oro" muestra a los 5 con más goles; si no hay ninguno, muestra un aviso.

## Inicio (diciembre de 2026)
El Inicio usa `inicio.css`. Al agregar un campeón a `datos/campeones.json`, la portada ("¿Quién le gana a...?"), los tres paneles y la fila de campeones cambian solos. El tablero toma el evento activo de `datos/eventos.json`, las 4 noticias más recientes y el primer grupo del Mundial con partidos pendientes.
