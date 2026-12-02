# El alta de la cuenta PSP dentro del MFE

Antes el MFE mandaba a `onboarding-psp` en una pestaña nueva en cuatro lugares: el link del
login, el botón de "Completar alta", la tarjeta "Activar cuenta CVU" de la Home y el
`openOnboarding` que la Home le pasaba a esa tarjeta. No queda ninguno, y `ONBOARDING_PSP_URL`
salió de `vite.config.js` y de los `.env`.

## El recorrido

```
LoginPage ──("Quiero crear mi cuenta")──▶ RegistroPage
                                              │ POST /v1/auth/onboarding
                                              ▼
                        sesión de registro (30 min) + legajo abierto
                                              │
                                              ▼
AltaContainer ──┬── estado admite carga ──▶ AltaPage (los pasos del draft)
                └── cualquier otro ───────▶ AltaEstadoPage (estado + identidad 4i)
```

`AltaContainer` elige con el estado del compliance del sujeto activo
(`docs/sesion-y-estado-del-alta.md`): `sin_solicitud` y `en_progreso` abren el formulario,
cualquier otro estado muestra la pantalla de estado.

## El registro y la `ref_externa`

`POST /v1/auth/onboarding` pide `mail`, `sujetoId`, `nombre` y `apellido`; el gateway rechaza
con 400 si falta alguno. El `sujetoId` es la `ref_externa` del sujeto en la plataforma origen
—en DCAC, el id de la sociedad—. **Una billetera standalone no tiene quién se lo dé**, así que
el MFE lo acuña: hoy es el CUIT o CUIL que tipea la persona, normalizado a once dígitos y
validado por dígito verificador.

Todo eso vive en un solo módulo, `lib/refExterna.js`. Es el único lugar que hay que cambiar
cuando el CUIT salga de 4i (ver `docs/pendientes-del-back.md`).

El CUIT como `ref_externa` es idempotente: quien abandone el alta y vuelva cae en el mismo
sujeto. Si el CUIT ya tiene otra persona, el gateway responde 403 y el MFE lo dice con un
mensaje propio en vez del genérico.

## Los pasos del draft

Dos contratos distintos, y es fácil confundirlos:

| Llamada | Cuerpo |
|---|---|
| `POST /v1/onboarding/compliance/:sujetoId/draft` (step_0) | `{ tipo_flujo: "ALTA_CVU", step: "step_0", value: { condicion_legal } }` |
| `PUT /v1/onboarding/compliance/:sujetoId/draft` (el resto) | `{ flujo: "ALTA_CVU_PF" \| "ALTA_CVU_PJ", step, data }` |

`value` en el POST, `data` en el PUT. Los dos los fija `ms-compliance`
(`ProcessComplianceDto` y `UpdateDraftStepDto`), que valida con `forbidNonWhitelisted`: un
campo de más es 400.

| Paso | Persona física | Persona jurídica |
|---|---|---|
| `step_0` | `condicion_legal` | `condicion_legal` |
| `step_1` | `ocupacion`, `sujeto_obligado`, `persona_expuesta_politicamente` | `tipo_societario` |
| `step_2` | **no existe** | documentación, un campo por código |
| `step_final` | `terminos_condiciones_aceptado` | `terminos_condiciones_aceptado` |

**El `step_2` de persona física no es un hueco: no existe a propósito.** La validación de
identidad que ocupaba ese paso salió de `ms-compliance` y la resuelve el módulo `identidad`
por `sub` (`ms-compliance docs/compliance-draft-arquitectura.md` y
`docs/identidad-usuario.md`). El `step_final` exige `step_2` **solo** si el flujo es jurídica
(`alta-cvu-step-final.handler.ts:26`). El camino de persona física se cierra de punta a punta.

## Volver a un paso

El paso que se muestra es, por defecto, **el primero sin completar**. Con eso solo, quien
elegía mal en el `step_0` quedaba trabado: el paso nunca se volvía a mostrar y no había forma
de pasar de física a jurídica.

`altaSlice` guarda un `pasoElegido` que pisa ese cálculo (`irAPaso`, `selectPasoActual`), y el
pie de la card ofrece "Volver" al paso anterior del flujo —`WizardStepCard.Footer` ya traía el
`onPrevious` de dcp, solo faltaba usarlo—. Guardar cualquier paso limpia el `pasoElegido`, así
que el alta vuelve sola a donde iba.

El back lo banca: reenviar un paso ya completo es idempotente. `AltaCvuPfStep1Handler` no
duplica la entrada en `completed_steps` y pisa `form_values`; `AltaCvuStep0Handler`, si el
`form_type` no cambia, solo hace `touch` del draft.

**Cambiar de condición legal rehace el alta.** `AltaCvuStep0Handler` llama a
`eliminarActivoPorFormType` con el flujo opuesto: el draft de física se borra y nace uno de
jurídica con `completed_steps: ["step_0"]`. El MFE acompaña ese corte —al ver una condición
distinta a la que tenía, tira `campos`, `formValues` y `tipoSocietario`—, porque el
`step_1` de una física y el de una jurídica son formularios distintos con el mismo nombre de
paso, y la caché de configuraciones está indexada por paso.

Los campos vuelven cargados con lo que el draft ya tiene (`formValues[paso]`), así que volver
no obliga a tipear de nuevo.

## Los campos los manda el back

`GET /v1/onboarding/compliance/steps?flujo=&step=&tipo_societario=` devuelve
`{ data: { <campo>: { input_type, options? } } }`. El MFE no hardcodea ni las ocupaciones ni
los tipos societarios ni los códigos de documento: pide la configuración del paso y la dibuja.

Ese endpoint numera los pasos 0..3 y nombra el flujo en minúscula (`alta_cvu`,
`alta_cvu_pf`, `alta_cvu_pj`), mientras el draft usa claves de texto (`step_0`,
`step_final`) y el flujo en mayúscula. La traducción está en `lib/flujos.js`: `step_final` es
el número 3.

Los labels de UI los pone el back en `options[].label`. Los nombres de los campos booleanos no
tienen label en la configuración, así que los pone el MFE en `lib/etiquetas.js`.

## Los documentos de persona jurídica

El `step_2` se pide con `tipo_societario`, y la respuesta trae un grupo por tipo
(`SA`, `SRL`, `SOCH`) más `condicional_apoderado` y `condicional_pep`. El MFE muestra el grupo
del tipo vigente como obligatorio y los condicionales como "solo si corresponde", y no deja
enviar el paso hasta que todos los obligatorios tengan archivo (o estén ya cargados en el
draft).

Se sube como `multipart/form-data`: un campo por código de documento, más `flujo`, `step` y
`data`. El gateway sube cada archivo a `ms-multimedia-psp`, arma
`data[<codigo>] = { documento: [ids] }` y compensa si `ms-compliance` rechaza.

El paso admite varios `PUT`: cada envío mergea por código. Por eso el formulario muestra "Ya
cargado" en los que el draft ya tiene.

## La identidad de 4i

`IdentidadCard` lee `GET /v1/identidad/me` (`validada`, `validada_en`,
`validacion_en_curso`) y arranca con `POST /v1/identidad/validar`, que devuelve `url_4i`.
**Hay que navegar de verdad a esa URL: 4i no funciona dentro de un iframe**, así que la carga
va por `lib/navegar.js` y no por el router.

Un 409 de `/validar` no es un error: significa que la identidad ya estaba validada.

La identidad **no es parte del alta**: es una propiedad del `sub` y la exige
`IdentidadValidadaGuard` del gateway cuando la persona va a operar, con
`403 { motivo: "KYC_PENDIENTE" }` (`apigateway-psp docs/identidad-gate.md`). Por eso la tarjeta
vive en la pantalla de estado —mientras espera la revisión puede ir resolviéndola— y no corta
el envío del alta.

## Qué habilita operar

La cuenta CVU nace cuando un admin acepta el compliance, y la promoción a `usuario` ocurre
**solo en el login**. Así que después de que el alta sea aceptada hay que volver a entrar: la
pantalla de estado tiene "Actualizar estado" y "Cerrar sesión" justamente para eso.
