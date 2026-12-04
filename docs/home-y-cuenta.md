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

### De dónde salen los movimientos

De `GET /v1/movimientos/actividad/listados`, no del listado que alimenta la pantalla de Pagos.
Son dos endpoints distintos a propósito: el de Pagos devuelve el movimiento crudo —`tipo`,
`monto`, `estado`, `transferenciaDetalle`— y el de actividad devuelve la fila ya pensada para
mostrarse, con el monto formateado, el método de pago escrito, el día en castellano y un
cursor para seguir leyendo.

El contrato completo de la ruta está en `dcac-context/features/pagos/contrato-listado-cursor-psp.md`.

La página son 20 filas. Cuando la respuesta trae `next_cursor`, la card deja un centinela al
final de su scroll y un `IntersectionObserver` pide la página siguiente cuando aparece. Las
filas nuevas se acumulan abajo; el cursor viaja tal cual, no se arma ni se interpreta.

**Una página que falla corta el cursor.** Si la segunda página se cae, la card se queda con lo
que ya tiene y deja de pedir: sin eso, el centinela sigue visible y el observador vuelve a
pedir la misma página rota para siempre. El error de la _primera_ página sí se muestra, salvo
que ya haya filas en pantalla: lo cargado no se borra para poner un cartel.

Cambiar de cuenta en el selector limpia las filas de la anterior. Una respuesta que llega tarde,
de una cuenta que ya no es la que se está mirando, se descarta.

### La fila no tiene logo, tiene una inicial

dcp muestra el logo de la entidad, de 40×40 y con su color de fondo. Nosotros no podemos: el
logo, el color, el **nombre** del destinatario y el banco los completa el gateway de DCAC, y
por PSP no llegan (sección 5 del contrato). Acá no hay DCAC del otro lado a quien preguntarle,
así que la fila abre con la inicial del alias en un círculo —verde si es un ingreso, celeste si
es un pago—, que es el mismo recurso que ya usa el resumen del modal de pago. El título es el
alias o el CVU; si no hay ninguno, "Movimiento".

Cuando el destino **no tiene letras** —un CVU, veintidós dígitos— no hay inicial que valga:
un "0" en el círculo no dice nada. Esas filas muestran la flecha de entrada o de salida.

**Los ingresos no tienen contraparte**: el ítem llega sin alias, sin CVU y sin método de pago,
porque de quién vino la plata es un dato de DCAC. Esas filas se titulan "Ingreso" en vez de
"Movimiento", que no decía nada.

El `montoFormateado` llega **sin signo** ("$ 10,00"): la dirección la dan el color y la flecha.
A los ingresos la card les antepone un "+", como hace la fila de dcp; los pagos van sin signo.

### El subtítulo y el estado

Abajo del nombre va lo que la persona escribió en "Concepto" al crear el pago, que viaja como
`conceptoRef` —no como `detalle`, que es otro campo del DTO, ver `los-endpoints-de-pago.md`—.
Se miran los dos, `conceptoRef` primero, y si no hay ninguno queda el método de pago corto
("Transf. Cuenta Terceros"). Contra stage los dos vienen `null` en todos los movimientos, así
que hoy lo que se ve es siempre el método de pago.

Debajo, el estado, pero **solo cuando no salió bien**: un cartelito en "Pendiente de
autorización", "En proceso" o "Cancelado", y nada en lo completado. Un badge en todas las filas
no informa, decora. Lo cancelado y lo rechazado además van con el monto tachado y en gris.

El estado sale de dos campos y **la transacción bancaria le gana al movimiento**, que es la
precedencia que aplica ms-psp. El ítem trae además `estadoActividad`, ya traducido, pero viene
`null` justo cuando el movimiento tiene transacción bancaria, así que no se usa. Los textos y
los colores salen de `STATUS_LABEL` y `STATUS_TONE`, los mismos que la pantalla de Pagos: un solo
vocabulario de estados para toda la app.

### Cargando y vacío

Mientras llega la primera página se dibujan **cinco filas de esqueleto** con la forma de la fila
real (círculo, dos líneas de texto, monto), no un cartel que diga "buscando". La lista de
esqueleto va `aria-hidden`: no es contenido, es la silueta de lo que viene. Paginando, el
spinner va al pie de la lista y las filas se quedan donde están.

Sin movimientos, la card muestra el ícono de movimientos en gris con dos líneas: que todavía
no hay nada y qué va a aparecer ahí. No dice "en los últimos 30 días" como dcp, porque este
listado no tiene ventana.

### El detalle del movimiento

La fila se abre. Al pasar el mouse la fila se tiñe de celeste, el monto sube 8px y asoma
"Ver detalle" abajo a la derecha, igual que la de dcp; también se abre con Enter desde el
teclado, porque la fila se anuncia como botón. Sin `onAbrir` no hace nada de eso: no se
promete un click que no pasa.

Lleva a `/movimientos/:id`, una pantalla propia como la de dcp, no un modal.

**No pide nada al back.** El ítem del listado de actividad ya trae todo lo que la pantalla
muestra: el método de pago, el importe, el estado, las fechas de creación, autorización y
ejecución, el motivo, el destinatario y el desglose (`detalleMovimiento`: monto de la
transacción, impuestos y total). La pantalla busca el movimiento en los que ya están en el
store; si entrás por la URL directa —o recargás— pide la primera página de la actividad (y
las cuentas, que en la Home las pide esa pantalla) y lo busca ahí.

Por eso un movimiento viejo, más allá de la primera página, abierto por URL directa no se
encuentra: ahí la pantalla lo dice y ofrece volver, en vez de quedarse cargando para siempre.
El día que haga falta, `GET /v1/movimientos/:id` existe en el gateway.

Qué muestra y qué no: el resumen repite el método de pago como título, así que **el concepto
solo aparece si la persona escribió uno** (`conceptoRef`), no el relleno que usa la fila. La
fecha de creación va en el resumen y no se repite como fila. En un ingreso no hay
destinatario, ni método, ni motivo: esas filas no se dibujan, y el monto del desglose se llama
"Monto acreditado" en vez de "Monto transferido".

### Los identificadores salen del comprobante

El **N° de operación** y el **ID de transacción** no vienen en el listado de actividad: los
devuelve `GET /v1/movimientos/:id/comprobante`, que es otra ruta. Así que el detalle la pide, pero
**solo cuando el movimiento está ejecutado**: movimiento `REALIZADO` _y_ transacción
`COMPLETED`, el mismo par que valida ms-psp antes de armar el comprobante. Cualquier otro
estado da 404, así que ni se pregunta: las dos filas simplemente no se dibujan.

Es la misma regla que `isPspMovementExecuted` en dcp-frontend, y por eso no alcanza con mirar
`estadoUnificado`: un ingreso acreditado llega con el movimiento `REALIZADO` y la transacción
en `null`, y no tiene comprobante.

Las filas aparecen cuando llega la respuesta; no hay esqueleto para dos renglones. Si el
pedido falla, no se muestran y el resto del detalle queda igual.

**El comprobante también trae el nombre real de la contraparte**, que el listado no da. Así que
en un movimiento ejecutado la fila del destinatario muestra el nombre con el alias debajo, en
chico, y se suma una fila con el banco. Mientras el comprobante no llegó —o si el movimiento no
está ejecutado— la fila sigue mostrando el alias solo, como antes.

En un ingreso la contraparte es el **remitente**, no el destinatario: la fila cambia de etiqueta
y lee la otra punta del comprobante.

Del comprobante quedan sin usar el CUIT y el CVU de las dos puntas.

### El ID Coelsa no se puede mostrar todavía

El comprobante trae un campo `idCoelsa`, y **no es el ID Coelsa**: es el identificador de la
transacción en el banco. Verificado contra la base de stage, en solo lectura: la tabla
`psp.psp_transacciones` tiene las dos columnas, y el valor que el comprobante manda como
`idCoelsa` es el de `banco_transaccion_id`, carácter por carácter. El ID Coelsa de verdad vive
en `coelsa_id`, es alfanumérico (22 caracteres, nada que ver con el formato del otro) y está
cargado en las transacciones completadas.

Por eso la fila se llama **"ID de transacción"** y no "ID Coelsa": muestra lo que el campo
realmente trae. El ID Coelsa no lo expone ninguna ruta —ni el listado, ni el comprobante, ni
`GET /v1/movimientos/:id`, que devuelve el movimiento con su detalle de transferencia y sus
impuestos pero ningún dato de la transacción—, así que mostrarlo pide un cambio en ms-psp.

dcp-frontend tiene el mismo campo con la etiqueta "ID Coelsa" en su comprobante PSP
(`pspReceiptText.js`), así que el renombre le toca también.

Lo que no está, y es de DCAC: el logo del destinatario, y **quién creó y quién autorizó** el
pago, que llegan como `creacionPorUuid` y `autorizacionPorUuid`. dcp los muestra al pie como
un historial; acá serían dos uuid, que no le dicen nada a nadie.
