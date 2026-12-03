# El listado de Pagos

## Mientras refresca, el conteo no miente

Crear un pago, dejarlo pendiente y entrar a Pagos mostraba por un rato **"Pendientes de
autorizar (1)"** cuando ya eran dos. El pago estaba bien creado: lo que se veía era el conteo
viejo, el del store, hasta que volvía el `GET`.

El número de la pestaña salía de `pending.length` sin mirar el estado de la carga, así que
mientras el pedido viajaba seguía mostrando el conteo del listado anterior. Peor todavía: el
listado de abajo sí estaba gateado por `status === "succeeded"`, o sea que la pestaña decía
"(1)" sobre un área vacía.

Ahora, mientras se refresca, **la pestaña no muestra número**: se queda en "Pendientes de
autorizar" hasta que llega el dato. Un conteo ausente por un segundo es honesto; uno viejo no.

Y al revés que antes, **las filas que ya están cargadas se quedan en pantalla** durante el
refresco en vez de desaparecer: solo se muestra el skeleton cuando no hay nada que mostrar.
Así la página no parpadea de lleno a vacío y de vuelta a lleno.
