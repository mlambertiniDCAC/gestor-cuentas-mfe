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

## La ilustración del hero

El hero cierra con una ilustración vectorial propia, `components/ilustraciones/Campo.jsx`. No
es una imagen: son vectores inline, así que pesa unos pocos KB, no pixela en ninguna pantalla
y no suma un pedido más a la carga de la landing.

Qué cuenta, de izquierda a derecha: la línea punteada que sube desde el alambrado es el
crédito que entra, y termina en el panel blanco, que es la cuenta —billetera, saldo, los
cuatro bloques del CVU y el estado en verde—. El fondo es un alambrado de campo, que es lo
que el titular de la página no dice y la ilustración sí: quién es el que toma el crédito.

Sobre el alambrado pasta una vaca. No es decoración: el alambrado solo se leía como una reja
sin sentido, y la vaca es lo que lo vuelve un campo.

**Por qué no hay texto adentro.** El panel es todo barras y bloques, sin un solo número. Un
saldo de mentira en la landing es una promesa, y además ataría la pieza a un contexto: así
sirve igual en cualquier pantalla, y no depende de que cargue ninguna tipografía.

### Las piezas sueltas

El archivo exporta tres cosas, para que la ilustración no sea un cuadro único:

| Export | Qué es | Dónde sirve |
|---|---|---|
| `CampoConCuenta` | la escena completa | el hero |
| `PanelDeCuenta` | solo el panel blanco | un estado vacío, o un bloque que hable de la cuenta |
| `FranjaDeAlambrado` | solo el alambrado, sin la vaca | un separador decorativo entre bandas |
| `VacaAngus` | solo la silueta | un estado vacío, un 404, cualquier guiño al campo |

Los ids de los degradés y del filtro de sombra salen de `useId()`: si dos piezas conviven en
la misma pantalla, no se pisan.

### Los colores van escritos, no salen del theme

Los hex de la ilustración son los mismos valores de `assets/themes.js`, pero escritos a mano.
Es a propósito: la pieza tiene que ser idéntica al SVG que vive en Figma, y un color que se
resuelve en runtime no se puede exportar. Si cambia la paleta de marca, esta ilustración es
uno de los lugares que hay que tocar a mano.

La copia editable está en Figma, en el archivo **deCampoCréditos — Ilustraciones**, con la
escena y las piezas como vectores sueltos. Figma es para rediseñarla; lo que se publica es el
componente.

La vaca salió de ahí: el resto de la escena está dibujado a mano, pero una silueta de ganado
que se lea a 100 píxeles no sale de calcular curvas de memoria. Esa la generó el vector AI de
Figma y se trajo el SVG tal cual, solo escalado (0.529) y apoyado sobre la línea del piso.
