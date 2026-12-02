# Levantar el MFE contra el gateway local

```bash
npm run dev          # http://localhost:5176
```

## Por qué hay un proxy

`apigateway-psp` solo acepta el origen `http://localhost:5175` —el del front de
onboarding— en su `CORS_ORIGINS`. Desde el 5176 el navegador frena el pedido en el
preflight, axios no recibe respuesta y el MFE muestra el mensaje genérico
"No pudimos completar la operación", que no distingue un fallo de red de un 5xx.

En vez de pedirle a cada quien que le sume el 5176 al gateway, el dev server de Vite
proxea `/v1` a `http://localhost:8010` (`server.proxy` en `vite.config.js`). El navegador
habla solo con el 5176, así que no hay cruce de origen y no hay CORS.

Por eso `.env.development` tiene `APIGW_PSP_URL` **vacío**: con base vacía axios pide
rutas relativas y caen en el proxy. El destino se cambia con `APIGW_PSP_PROXY`.

La build de producción no usa nada de esto: ahí `APIGW_PSP_URL` es obligatorio y apunta
a la URL pública del gateway.

## Qué más tiene que estar arriba

El gateway necesita Keycloak para emitir tokens. Con Keycloak caído, el login contesta
`502 "No se pudo autenticar contra Keycloak"` — el MFE llega bien, el que no responde es
el de atrás.
