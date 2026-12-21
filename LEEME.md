# Rainor FC

- `index.html`: portada principal (diseño esports, archivos en `portada/`).
- `anterior.html`: sitio anterior con grupos, tabla, campeones completos y dudas.
Las dos leen los mismos archivos de `datos`.

Todo lo que cambia cada semana está en la carpeta `datos`. No necesitas tocar el diseño.
En GitHub: abre el archivo, presiona el lápiz, cambia solo lo que va entre comillas y presiona **Commit changes**.

## datos/torneos.json
- `fecha`: hora del centro de México, así: `"2027-01-09T18:00"`. Vacía muestra "Fecha por anunciar".
- Cada visitante ve la fecha en su propia hora, con cuenta regresiva.
- Puedes poner varios torneos. El que ya empezó se quita solo de "Próximo".

## datos/grupos.json
- `jugadores`: los 4 nombres de jugador del grupo.
- `marcadores`: goles de cada partido, como `"2-1"`. Vacío significa sin jugar.
- El orden siempre es: 1 vs 2, 3 vs 4, 1 vs 3, 2 vs 4, 1 vs 4, 2 vs 3.
- El apartado de partidos muestra los que faltan por jugar.
- La tabla se calcula sola: puntos, diferencia de goles y goles a favor.

## datos/campeones.json
Agrega una línea al final con el nuevo campeón y cuántos jugadores participaron (`jugadores`). Pon una coma al final de la línea anterior.
La portada, la lista de campeones y los torneos recientes se actualizan solos.

## datos/videos.json
La página muestra los primeros 4. `id` es lo que va después de `/shorts/` o de `watch?v=` en el enlace de YouTube.

No subas aquí tu Excel de gastos: este repositorio es público.
