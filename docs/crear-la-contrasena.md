# Crear la contraseña desde el link del mail

Pantalla `src/features/auth/SetearContrasenaPage.jsx`, ruta `/setear-contrasena?token=…`.

Cuando `apigateway-psp` corre con `PSP_PROMOCION_MODO=mail`, la persona no carga su contraseña
en el login: al aceptarse el compliance le llega un mail con un **link de un solo uso**, y la
crea en esta pantalla. El diseño del token y los endpoints están en
`apigateway-psp docs/contrasena-por-mail.md`.

## La ruta se resuelve antes que el token

En `App.jsx`, la zona sin sesión es un `useState("landing")` que alterna landing / login /
registro, no un `Routes`. La ruta del link **no** se resolvió metiéndola en ese toggle: se
chequea el `pathname` **antes** que `auth.token`, para que el mail abra la pantalla aunque el
browser tenga una sesión vieja guardada en `localStorage`.

Como el `vercel.json` ya reescribe todo a `index.html`, la ruta se sirve sola.

## El token vive en el store, no en un `useRef`

La pantalla lee el token del query y lo **borra de la URL en el mismo paso**
(`history.replaceState`): es una credencial, no tiene por qué quedar en el historial del browser
ni en lo que la persona copie y pegue. Nunca se guarda en `localStorage`.

El primer intento lo guardó en un `useRef` y estaba mal: `main.jsx` monta con `StrictMode`, que
en desarrollo corre el efecto dos veces **con el mismo closure**. La segunda vuelta lee una URL
que ya quedó limpia, obtiene `""`, y pisaba el token bueno — la pantalla decía "este link está
incompleto" con el link correcto puesto.

Por eso vive en `auth.tokenDeContrasena` y **gana el primero que se guarda**: el reducer ignora
una escritura posterior si ya hay un token. `null` significa "todavía no se leyó la URL" y `""`
"se leyó y no traía token", que son dos estados distintos en la pantalla.

Lo cubre el caso *"sobrevive al doble montaje de StrictMode"* de
`src/features/auth/__tests__/SetearContrasenaPage.test.jsx`, que monta dentro de `<StrictMode>`
porque Testing Library no lo hace sola. Sin el guard del reducer, ese test falla.

## Los tres estados

| Estado | Qué se ve |
|---|---|
| `linkStatus: "loading"` | Skeleton, mientras `GET /v1/auth/setear-contrasena` dice si el link sirve |
| `linkStatus: "valido"` | El formulario: contraseña nueva y repetir |
| `linkStatus: "invalido"`, o sin token en la URL | El mensaje de que el link no sirve, y que escriban a De Campo A Campo |

Un `409` o un `410` al enviar el formulario también mandan a `invalido`: el link murió mientras
la persona escribía, así que lo que corresponde es decírselo, no dejarla reintentando contra un
token muerto.

## El formulario

Dos campos, no los del cambio de contraseña: en un **primer** seteo no hay contraseña actual que
pedir. Contraseña nueva y repetir, validadas con Yup antes de salir —mínimo 8 caracteres y que
coincidan—. La política real la aplica Keycloak y vuelve como `400`.

**No pide el mail.** La primera versión lo pedía y el gateway lo comparaba contra el del
registro, como segundo factor contra un link filtrado. Se sacó el 04-12-2026: quien tiene el
link casi siempre lo sacó de la casilla, así que también sabe la dirección. Y con el link
entregado por el back-office, por fuera del mail, la persona tenía que adivinar cuál de sus
direcciones quedó registrada. La identidad sale entera del token: el body es `{ token, password }`.


Al salir bien, el token opaco de la sesión se guarda igual que en `login.fulfilled` y la pantalla
navega a `/`: la persona entra derecho, sin pasar por el login.

Sigue las vibes del login: `Wrapper` / `Card` / `Campos` / `Actions` de `FormCard`, Formik + Yup,
`InputForm`, `InfoMessage`, `Marca`. El pedido de un link nuevo tiene **su propio `Formik`**
aunque sea un solo campo, porque `InputForm` lee el contexto de Formik y suelto tira un warning.

## No hay reenvío desde la pantalla

Hubo un formulario para pedir otro link: la persona dejaba su mail y el front llamaba a
`POST /v1/auth/setear-contrasena/reenviar`, que contestaba `202` siempre para no delatar qué
direcciones tienen cuenta. **Se sacó el 04-12-2026**, junto con el endpoint.

El `202` a ciegas no decía nada de más, pero la ruta seguía siendo un disparador de mails abierto
a cualquiera que supiera una dirección. Ahora, cuando el link no sirve, la pantalla dice que
escriban a De Campo A Campo, y un admin se lo manda desde el back-office.

## El login manda a contactarnos

Con el modo `mail` prendido, un login sin contraseña cargada responde `403`. El front lo
reconoce por el **`motivo` del envelope**, no por el texto:
`data.error.motivo === "CONTRASENA_PENDIENTE"`, con el mismo helper que ya usaban los motivos de
permisos (`isContrasenaPendienteError` en `src/lib/apiError.js`). Ahí `LoginPage` muestra el
mensaje para que la persona escriba a De Campo A Campo; antes ofrecía un botón de reenvío, que se
fue con el endpoint.

El `motivo` tiene que ir dentro del envelope `{ error: { code, message, motivo } }`: el
`toErrorBody` del gateway descarta cualquier campo suelto, así que un `{ codigo }` al lado del
`message` nunca llega.
