# Lo que el MFE necesita del back y todavía no está

Tres cosas. Las dos primeras son chicas y no bloquean el alta; la tercera es de diseño y la
decide el back. Relevadas el 2026-12-02 contra `apigateway-psp` y `ms-compliance` en `main`.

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

## 3 · El `sujetoId` de alguien que se registra solo es su CUIT, y lo tipea él

**Qué falta:** que el back genere la identidad del sujeto en vez de recibirla del front.

`POST /v1/auth/onboarding` **exige** `sujetoId` (`auth.controller.ts:61`) y lo usa como
`ref_externa` del sujeto verificado (`EnrollmentService.escribirLegajo` →
`resolverOCrearSujeto(origen, sujetoId)`). Como una persona que se registra sola no viene de
ningún sistema externo, el MFE le pide el CUIT y lo manda ahí
(`src/features/onboarding/lib/refExterna.js`). Desde ese momento el `sujetoId` de la sesión
**es el CUIT** (`opaque-token.guard.ts:42`), y con él se arman todas las rutas del alta.

Tres consecuencias, de peor a menor:

1. **El CUIT viaja en el path de cada request y queda en los access logs.** El serializer de
   pino loguea `url` entera (`logger.config.ts:serializeRequest`) en `info`, y las únicas
   rutas exentas son `/status` y `/docs`. O sea que
   `GET /v1/onboarding/compliance/20445609103/drafts` deja el CUIT en SigNoz en cada llamada.
   Las reglas de logueo de los dos repos dicen "nunca datos personales (CUIT, CVU, CBU, mail,
   DNI, nombre); solo ids, refs y estados" — y acá la ref *es* el dato personal.
2. **Convive con las refs de dcac en el mismo namespace.** La clave única es
   `(origen, ref_externa)` y `origen` sale de una sola variable para todo el gateway
   (`PSP_ORIGEN`, default `dcac`), la misma con la que entran las sociedades del marketplace,
   cuya ref es el id de la sociedad. Dos tipos de clave distintos en el mismo espacio.
3. **Lo tipea la persona y no se puede corregir.** Nadie valida que ese CUIT sea suyo: lo
   toma el primero que lo escriba (`exigirPertenencia` solo rechaza si el sujeto ya existe), y
   si se equivoca queda pegado al alta.

**El cambio a pedir:** que el gateway cree el sujeto con una ref propia — generada por él,
opaca — y resuelva la pertenencia por `sub`/mail, que ya tiene de la sesión. El front no
necesita que la respuesta del onboarding se la devuelva: el `sujetoId` ya lo descubre por
`GET /v1/onboarding/compliance`, que lista los sujetos donde la persona es miembro.

Va de la mano del pendiente 1: con el `cuil` en `GET /v1/identidad/me`, el CUIT sale de 4i
validado en vez de tipeado, y el campo del registro se cae. Mientras eso no exista, el MFE
sigue mandando el CUIT porque la ruta lo exige.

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
