# La Home y la tarjeta de la cuenta

La pantalla de la cuenta copia el layout de la Home de dcp-frontend, porque es la misma
persona la que entra a las dos y no tiene por qué reaprender dónde está cada cosa.

## La cabecera de página

`components/Layout/EncabezadoPagina.jsx` es el `layout/Header.jsx` de dcp: el título de la
página en negrita grande, al lado la fecha de hoy en gris ("Inicio al 3/12/2026"), y a la
derecha las acciones. La banda va en `neutral[50]`, por fuera del padding del contenido, así
ocupa el ancho entero.

El título sale de la ruta (`TITULO_DE_LA_RUTA` en `App.jsx`), no de cada página: así ninguna
pantalla puede olvidarse de ponerlo.

**A la derecha va el selector de cuenta**, en el lugar donde dcp pone el de sociedad
operadora. Antes vivía arriba de la tarjeta, dentro de la columna. Como ahí no hay ningún
contenedor que le pase el estado, `SelectorDeCuentaConectado` se conecta solo al store.

## El ancho del contenido

`theme.layout.maxWidth` son 1600px, el mismo token que dcp. El `Main` de `App.jsx` lo tenía
hardcodeado en 1180 y por eso en un monitor ancho el contenido quedaba flotando en el medio
con dos márgenes enormes, mientras dcp llenaba la pantalla.

## La tarjeta del saldo

Es el `BalanceCard` de dcp: card externa gris de 8px con una card blanca adentro, y arriba una
cabecera con el nombre de la cuenta.

- **"SALDO · \<nombre\>"** con el acceso a los movimientos a la derecha, igual que el
  `BalanceCardHeader`.
- El nombre es **el alias**, no el CVU. El CVU completo sigue sin aparecer en la tarjeta: vive
  detrás de "Alias / CVU", que es donde se puede copiar. Una cuenta sin alias se llama
  "Mi cuenta CVU" antes que mostrar veintidós dígitos.
- El total y el detalle se reparten la card por mitades (`flex: 1 1 0` en los dos grupos), no
  van pegados uno al lado del otro. Es lo que hace que el número grande respire.

### El número grande es el saldo, no el simulado

`GET /v1/cuentas/me` trae dos montos y no son intercambiables:

- **`saldo`** es la plata de la cuenta.
- **`saldo_simulado`** es ese saldo menos las transferencias pendientes de autorización
  (monto más retención). Es lo que se puede gastar hoy.

La tarjeta mostraba el simulado en grande y el saldo al lado, con la etiqueta "En cuenta". El
resultado era que **dejar un pago pendiente bajaba el saldo**: el número grande caía aunque no
hubiera salido un peso, y al lado aparecía un número más alto sin explicación.

Ahora el grande es `saldo`, que es lo que la persona entiende por "lo que tengo". El simulado
pasa al costado como **"Disponible"**, y solo aparece cuando difiere, con una línea que dice
por qué: el resto está comprometido en pagos pendientes. Sin pendientes no se muestra nada,
en vez de repetir el mismo número dos veces.

El `saldo_simulado` se pensó para el modal de crear un pago —ahí es donde importa saber con
cuánto se puede operar—, no para el encabezado de la tarjeta. El modal del MFE todavía no
muestra ningún saldo: ese es el próximo paso, no esto.

Lo que no está y en dcp sí: "A acreditar" y la línea del anticipo. Acá no hay anticipos ni
acreditaciones diferidas — todo lo que entra a la CVU ya está disponible.

## Mi Actividad

La columna derecha de la Home. La forma es la del `ActivityList` de dcp-frontend: card gris
por fuera, filas blancas adentro separadas por 2px, con las puntas redondeadas solo en la
primera y la última de cada día. La grilla es de dos columnas —el saldo con el doble de ancho
que la actividad— y abajo del corte de desktop se apilan, que es donde esta app se separa de
dcp: allá el contenido tiene ancho mínimo y scrollea en horizontal.

La fecha del grupo se escribe como en el `ListGroup` de ellos: día y mes, y el año solamente
cuando no es el actual. Los movimientos se agrupan por **días consecutivos**, así la fecha
aparece una vez y debajo van las filas de ese día.

### La fila no tiene logo, tiene una inicial

dcp muestra el logo de la entidad, de 40×40 y con su color de fondo. Nosotros no podemos: el
logo, el color, el **nombre** del destinatario y el banco los completa el gateway de DCAC, y
por PSP no llegan (sección 5 del contrato del listado por cursor). Acá no hay DCAC del otro
lado a quien preguntarle, así que la fila abre con la inicial del alias en un círculo
—verde si es un ingreso, celeste si es un pago—, que es el mismo recurso que ya usa el
resumen del modal de pago. El título es el alias o el CVU; si no hay ninguno, "Movimiento".

Cuando el destino **no tiene letras** —un CVU, veintidós dígitos— no hay inicial que valga:
un "0" en el círculo no dice nada. Esas filas muestran la flecha de entrada o de salida, que
es lo que la fila mostraba antes en todos los casos.

### El subtítulo es el concepto, no el tipo

Abajo del nombre va **lo que la persona escribió en "Concepto"** al crear el pago. Cuando el
movimiento no tiene concepto —los ingresos, por ejemplo— cae a "Ingreso" o "Transferencia".

Lo que dcp muestra ahí es el método de pago ("Transf. Cuenta Terceros"), y es mejor, pero
`GET /v1/movimientos` no lo trae: el único texto que da es el concepto. El método de pago, el
estado y el cursor para paginar los devuelve `GET /v1/movimientos/actividad/listados`, que ya
existe en el gateway y todavía no consumimos.

### Cargando y vacío

Mientras llega el listado se dibujan **cinco filas de esqueleto** con la forma de la fila real
(círculo, dos líneas de texto, monto), no un cartel que diga "buscando". La lista de esqueleto
va `aria-hidden`: no es contenido, es la silueta de lo que viene.

Sin movimientos, la card muestra el ícono de movimientos en gris con dos líneas: que todavía
no hay nada y qué va a aparecer ahí. No dice "en los últimos 30 días" como dcp, porque este
listado no tiene ventana.

**La fila no tiene hover ni es clickeable**, a diferencia de la de dcp. Allá el hover corre el
monto y asoma "Ver Detalle" porque hay un detalle que abrir; acá todavía no hay pantalla de
detalle, y un hover que promete algo que no pasa es peor que no tener hover.
