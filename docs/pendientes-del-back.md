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

**Mientras tanto:** el MFE le pide el CUIT a la persona y lo usa como `ref_externa`. Todo
detrás de `src/features/onboarding/lib/refExterna.js`.

**El cambio:** sumarle `cuil` y `documento` a `GET /v1/identidad/me`. El `sub` ya sale de la
sesión, así que es el dato propio de quien pregunta; hoy el gateway resuelve ese estado con
`GET /internal/identidad/usuarios/{sub}`, que no trae esos dos campos, así que habría que
leerlos de `/detalle`. Con eso, el orden del alta pasa a ser: validar identidad primero, el
CUIT sale de 4i, y el campo del formulario se cae.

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
`GET /v1/identidad/me` —hay un botón "Ya la validé, actualizar"— y el gateway invalida su
cache `identidad:{sub}` en el retorno, así que el estado nuevo se ve en el acto y no hace falta
volver a loguearse.

**El cambio a pedir:** apuntar `IDENTIDAD_FRONT_RETORNO_URL` a la pantalla de estado del alta
del MFE (`gestor-cuentas-mfe.vercel.app`), para que la persona vuelva a donde arrancó en vez de
caer en otra app.

## Lo que no es un pendiente, aunque se haya dicho que sí

El `step_2` de validación de identidad del flujo de persona física. No falta: **se retiró a
propósito**. La identidad dejó de ser un paso del draft y pasó a ser una propiedad del `sub`,
que resuelve el módulo `identidad` de `ms-compliance` y gatea `IdentidadValidadaGuard` del
gateway al operar. El módulo viejo (`compliance-validacion-identidad`) ya no existe: se retiró
con la migración `1790600000000`. El `step-config` de persona física tampoco responde 501 en el
paso 2 — devuelve `{ campos: {} }`.
