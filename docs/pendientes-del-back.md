# Lo que el MFE necesita del back y todavía no está

Dos cosas, las dos chicas, ninguna bloquea el alta. Relevadas el 2026-12-02 contra
`apigateway-psp` y `ms-compliance` en `main`.

## 1 · El CUIT que 4i ya conoce no se lo puede pedir la persona

**Qué falta:** una ruta que le devuelva a alguien su propio CUIT validado.

4i devuelve el documento y el CUIL en el check, y el perímetro los persiste en
`identidad_usuario` (`documento`, `cuil`). Pero el gateway los expone **solo** bajo
`AdminGuard`, en `GET /v1/admin/identidad/usuarios/{sub}`. La ruta propia de la persona,
`GET /v1/identidad/me`, devuelve exactamente tres campos: `validada`, `validada_en` y
`validacion_en_curso` (`EstadoIdentidadPropia` en `identidad.service.ts`).

**Mientras tanto:** a nadie. El MFE **ya no le pide el CUIT a la persona**: la `ref_externa` del
sujeto la genera el gateway en `POST /v1/registro` (`apigateway-psp docs/registro.md`), así que
este pendiente dejó de ser urgente. Queda anotado porque el dato existe, 4i lo validó y hoy
solo lo ve un admin; el día que el alta necesite el CUIT validado —la `cuit` de la persona en
`ms-compliance` queda en null para quien se registra solo, y de ahi sale el `es_yo` de la
firma— el lugar donde pedirlo es este.

**El cambio:** sumarle `cuil` y `documento` a `GET /v1/identidad/me`. El `sub` ya sale de la
sesión, así que es el dato propio de quien pregunta; hoy el gateway resuelve ese estado con
`GET /internal/identidad/usuarios/{sub}`, que no trae esos dos campos, así que habría que
leerlos de `/detalle`.

**Lo que 4i no da por ninguna ruta:** el nombre y el apellido del documento. `leerCheck` los
lee, pero no se persisten y `GET /validaciones/{id}/proveedor` no los devuelve — solo queda el
flag `nombre_difiere`. Así que `nombre` y `apellido`, que `POST /v1/auth/onboarding` exige,
los va a seguir tipeando la persona.

## 2 · El retorno de 4i no aterriza en el MFE

**Qué falta:** un cambio de infra, no de código.

Cuando 4i cierra la validación, el navegador vuelve a
`GET /v1/identidad/validaciones/retorno` del gateway, que responde 302 a
`{IDENTIDAD_FRONT_RETORNO_URL}?resultado=...`. Esa variable la configura infra en el gateway y
hoy no apunta al MFE.

**Mientras tanto:** el MFE no depende de ese retorno. Repregunta el estado con
`GET /v1/identidad/me` —hay un botón "Ya la validé, actualizar", y el paso de identidad del
alta lo pide al entrar— y el gateway invalida su cache `identidad:{sub}` en el retorno, así que
el estado nuevo se ve en el acto y no hace falta volver a loguearse. El front ya sabe leer el
retorno (`resultado`, `grupo`, `identidad_step`) y traducir cada grupo a un mensaje; hoy esa
query simplemente nunca le llega.

**El cambio a pedir:** apuntar `IDENTIDAD_FRONT_RETORNO_URL` al MFE
(`gestor-cuentas-mfe.vercel.app`), para que la persona vuelva a donde arrancó en vez de caer en
otra app. Ahora pesa más que antes: la validación de identidad es un paso del alta de una
persona física, así que el retorno cae en medio del alta y no después.

Es una sola URL para todo el perímetro (`identidad.config.ts`), no una por front: apuntarla al
MFE se la saca a dcp-frontend. Es una decisión de infra, no del MFE.

## Lo que no es un pendiente, aunque se haya dicho que sí

**El handler del `step_2` de persona física.** `compliance-draft.module.ts` registra, para
`ALTA_CVU_PF`, solo `step_1` y `step_final`: un `PUT` con `step: "step_2"` y flujo de física es
400. No falta, **se retiró a propósito**: la identidad dejó de ser un paso del draft y pasó a
ser una propiedad del `sub`, que resuelve el módulo `identidad` de `ms-compliance` y gatea
`IdentidadValidadaGuard` del gateway al operar. El módulo viejo
(`compliance-validacion-identidad`) ya no existe: se retiró con la migración `1790600000000`. El
`step-config` tampoco responde 501 en ese paso — devuelve `{ campos: {} }`, o sea "el paso
existe y no tiene campos".

Que no sea un paso del draft **no quiere decir que no sea un paso del alta**: para la persona
física lo es, y el front lo resuelve con `GET /v1/identidad/me` sin guardar nada
(`docs/alta-en-el-mfe.md`). dcp-frontend tiene un TODO para guardar ahí el `validacion_id`
cuando el handler exista; para el MFE eso no agrega nada, así que no se pide.
