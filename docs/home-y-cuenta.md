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

Lo que no está y en dcp sí: "A acreditar" y la línea del anticipo. Acá no hay anticipos ni
acreditaciones diferidas — todo lo que entra a la CVU ya está disponible.
