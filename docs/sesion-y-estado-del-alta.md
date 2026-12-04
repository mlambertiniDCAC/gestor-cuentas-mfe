# La sesión del MFE y el estado del alta

## Qué devuelve el login

`POST /v1/auth/login` de `apigateway-psp` responde **solo `{ token }`** desde T23686
(2026-10-02). No devuelve `scope`, ni `rol`, ni `sujetos`. Lo fija
`apigateway-psp docs/onboarding.md` y el test "no expone rol, scope ni sujetos aunque el
servicio los devuelva" de `src/modules/auth/enrollment/__tests__/enrollment.controller.spec.ts`.

Hasta este cambio el MFE desestructuraba `{ token, scope, sujetos }` del login, así que
`sujetoId` y `scope` quedaban siempre en `null` y la pantalla de "tu cuenta está en proceso de
alta" se decidía con un `scope` que nunca llegaba.

## De dónde sale el sujeto

`GET /v1/onboarding/compliance` devuelve `[{ sujetoId, estado }]`: los sujetos donde el mail de
la sesión es persona, con el estado de su compliance. El mail sale siempre de la sesión. Un
`sujetoId` ajeno o inexistente da `200 []`.

El MFE lo pide una vez por sesión (`fetchSujetos`, slice `onboarding`) y de ahí sale todo:

- `selectPuedeOperar` — si algún sujeto está `aceptado`.
- `selectSujetoActivo` / `auth.sujetoId` — qué sujeto usan las rutas operativas.

## Qué habilita operar

Solo el estado `aceptado`. Es la misma regla del gateway: el login promueve a `usuario`
únicamente si alguna membresía está `aceptado` (`docs/auth.md`); con cualquier otro estado
—`aceptado_sin_firma` incluido— la sesión queda en `onboarding`.

La cuenta CVU nace cuando un admin acepta el compliance (`/v1/compliance/:ref/aceptar`). El MFE
no crea cuentas.

## Los ocho estados

`ms-compliance docs/ciclo-de-vida-compliance.md`: `sin_solicitud` (virtual, no se persiste),
`en_progreso`, `en_revision`, `aceptado_sin_firma`, `aceptado`, `rechazado`, `bloqueado`,
`eliminado`. La doc del gateway nombra siete: no incluye `eliminado`.

## Qué sujeto se elige con varios

`pickSujetoActivo` aplica, en orden: el primero `aceptado`; si no hay, el primero que admita
carga (`sin_solicitud` o `en_progreso`); si no, el primero de la lista.

Es una regla explícita y provisoria. **Queda abierto** qué hace el MFE con una persona que es
miembro de varios sujetos operables: hoy elige el primero y no lo nombra en pantalla.

## El 403 de scope

`GET /v1/cuentas/me` puede responder `403 "la sesión todavía está en onboarding"` aunque el
listado haya dicho `aceptado` (la promoción a `usuario` pasa solo en el login: una sesión vieja
no se promueve con un `refresh`). Ese 403 marca `auth.sesionEnOnboarding`, y con el
compliance ya `aceptado` el MFE muestra "Tu cuenta fue aprobada" con un botón que cierra la
sesión y vuelve al login, que es lo único que promueve. Es el respaldo del listado, no su
reemplazo.
