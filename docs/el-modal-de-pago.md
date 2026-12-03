# El modal de pago

Pagar no es completar un formulario. El modal está armado en ese orden: primero cuánto,
después a quién, después cuándo, y lo opcional recién si alguien lo pide.

## El monto va primero y grande

Es el único campo sin borde propio: vive dentro de una caja gris con el signo `$` al lado, a
32px. Es lo primero que mira la persona y lo primero que decide.

Se escribe con los puntos de mil puestos mientras se tipea: un millón doscientos mil se lee
`1.200.000`, no `1200000`. El formulario guarda el número crudo (`"1200000.5"`) y el campo se
ocupa solo de cómo se ve, así que ni el schema ni el payload saben de formato. La coma
sobrevive mientras se escriben los centavos, que es lo que rompe la mayoría de estos campos.

Tampoco es `type="number"`: esos traen las flechitas del spinner y no dejan formatear. Es un
`text` con `inputMode="decimal"`, que en el teléfono abre el teclado numérico igual.

## El destino es un solo campo

Antes había dos radios, "Alias" y "CBU / CVU", y elegir uno **solo cambiaba la etiqueta del
input**. Le pedíamos a la persona que clasificara el dato que estaba por escribir, cuando el
dato se clasifica solo: veintidós dígitos son un CBU o un CVU, cualquier otra cosa es un
alias.

Ahora hay un campo, "Alias, CBU o CVU", y `tipoDeDestino()` deduce cuál es. Debajo aparece en
gris qué entendimos ("Le vamos a pagar a un alias"), así la deducción es visible y no
silenciosa. La validación acepta las dos formas y el payload arma `{ alias }` o `{ cbu }` con
la misma función.

## La fecha es un calendario, no un par de radios

Antes: un radio "Hoy", un radio "Elegir fecha" y, si elegías el segundo, aparecía un
`<input type="date">` nativo. Tres pasos para decir "mañana".

Ahora el campo arranca en **Hoy** y se abre en un calendario (`components/Form/Calendario`),
con los días pasados deshabilitados. Elegir hoy es elegir hoy: no hay ningún modo aparte para
el pago inmediato. Por eso `cuandoPagar` desapareció del formulario — **la fecha sola decide**
si el pago va programado.

El calendario **se despliega dentro del formulario y empuja el pie**, no flota por encima: el
`Modal` recorta con `overflow: hidden` y un popover quedaría cortado contra el borde.

### Los dos "hoy" de `paymentSchema`

- `hoyEnTexto()` es el día del reloj de la persona, y es el que arranca elegido.
- `isFutureDate()` compara contra el **día UTC**, porque esa es la referencia del back. Si se
  cambiara por el día local, una fecha que para el back todavía es hoy se mandaría como
  programada y la rechazaría.

Es una diferencia de hasta tres horas en Argentina, y solo de noche, pero está escrita a
propósito en dos funciones distintas para que nadie las unifique sin querer.

## Lo opcional no compite

El concepto y los mails de aviso viven detrás de "+ Agregar un concepto o avisar por mail".
Si la persona ya venía con alguno cargado (porque volvió del resumen), la sección aparece
abierta.

## Los otros dos pasos

Eran dos pantallas desnudas: una tabla de etiqueta/valor y un título suelto con un botón.
Las dos siguen el mismo patrón que el resto de la app, el de las cards de dcp: lo que es dato
va adentro de un panel gris, y los botones quedan en un pie separado por un filete.

**El resumen** abre con a quién le pagás —un disco con la inicial y el alias, no una fila más
de la tabla—, y abajo el panel gris con el desglose: cuándo, monto, retención, un filete y el
total en grande. Al pie, en gris, qué va a pasar si autorizás ("la plata sale de tu cuenta",
o que queda listo para ese día si está programado).

**El final** es el patrón del `TaxesAndServicesSuccess` de dcp: un panel gris alto con un
ícono en dos anillos —el de afuera claro, el de adentro pleno—, el título y, debajo, cuánto y
a quién. El color y el ícono salen del resultado: verde con tilde si se envió, celeste con
reloj si quedó programado, amarillo con reloj si quedó pendiente de autorización. Antes decía
"Pago enviado" y nada más: no confirmaba ni el monto ni el destinatario, que es lo único que
alguien quiere ver después de apretar Autorizar.
