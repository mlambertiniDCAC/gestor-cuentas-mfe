# La landing

La puerta de entrada del MFE cuando no hay sesión: qué es la cuenta, cómo se llega a ella y
dos acciones, "Registrarme" e "Ingresar". El texto vive en `features/landing/lib/contenido.js`,
separado del layout, porque es lo único que va a cambiar seguido.

## El ancho se decide en dos capas, no en una

El contenido no se estira a lo ancho del monitor: una línea de texto cómoda son 45 a 75
caracteres, y a 1500px un párrafo corrido se vuelve ilegible. Por eso `Ancho` corta en 1240px
y centra.

Lo que sí ocupa todo el ancho es el **fondo**. Cada tramo de la página es una `Banda` de ancho
completo que adentro lleva su `Ancho`:

| Banda | Fondo | Qué lleva |
|---|---|---|
| `BandaHero` | degradé de `lightBlue[50]` a blanco | la barra de marca y el hero |
| `Banda` | blanco | "Qué te damos" |
| `BandaGris` | `neutral[50]` | "Cómo es el camino" |
| `BandaCierre` | `blue[50]` | el remate con "Ingresar" |
| `BandaPie` | blanco con filete arriba | el pie |

Con una sola capa —todo blanco y el contenido centrado— la página se lee como una columna
angosta con dos márgenes vacíos, aunque los tamaños sean los correctos. Con las bandas, la
pantalla se llena de punta a punta y el ojo ve secciones, no sobrantes.

Es también lo que hace innecesarios los filetes entre secciones: el cambio de fondo ya separa.
