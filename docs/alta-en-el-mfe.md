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

`POST /v1/registro` pide `mail`, `nombre` y `apellido`, y devuelve `{ token, sujetoId }`. **La
`ref_externa` del sujeto la genera el gateway**, no el front: es una ref opaca
(`autogestion-` más un UUID) que el módulo `registro` de `apigateway-psp` acuña o reutiliza
según el mail (ver `apigateway-psp docs/registro.md`). El MFE la guarda como viene y la usa en
el path de todas las rutas del alta.

Esa ruta reemplaza a `POST /v1/auth/onboarding` para este front. La vieja sigue viva para las
plataformas origen, que **sí** tienen una ref que mandar: dcac manda el id de la sociedad.

**El MFE ya no le pide el CUIT a nadie**, ni en el registro ni en el alta. Antes lo tenía que
pedir porque la ruta exigía un `sujetoId` y una billetera standalone no tenía quién se lo
diera; el CUIT normalizado se usaba de ref, y terminaba en el path de cada request y en los
access logs del gateway. `lib/refExterna.js` se borró con ese cambio.

Reentrar es idempotente del lado del back: quien abandone el alta y vuelva a registrarse con el
mismo mail cae en el mismo sujeto, porque el gateway reutiliza su ref. Un 403 ya no significa
"ese CUIT tiene otro dueño" sino que ese mail no puede registrarse por esta vía, y el MFE lo
dice así.

Una persona con sesión y sin ningún sujeto no tiene cómo abrir un alta desde el front —antes
ese era el caso del campo de CUIT en el paso 0—. El back abre el legajo en el registro, así que
una lista vacía es un estado raro: `AltaContainer` lo dice y ofrece repreguntar.

## Los pasos del draft

Tres contratos distintos, y es fácil confundirlos:

| Llamada | Cuerpo o query |
|---|---|
| `POST /v1/onboarding/compliance/:sujetoId/draft` (step_0) | `{ tipo_flujo: "ALTA_CVU", step: "step_0", value: { condicion_legal } }` |
| `PUT /v1/onboarding/compliance/:sujetoId/draft` (el resto) | `{ flujo: "ALTA_CVU_PF" \| "ALTA_CVU_PJ", step, data }` |
| `GET /v1/onboarding/compliance/:sujetoId/drafts` (leer el progreso) | `?form_type=ALTA_CVU` |

`value` en el POST, `data` en el PUT. Los dos los fija `ms-compliance`
(`ProcessComplianceDto` y `UpdateDraftStepDto`), que valida con `forbidNonWhitelisted`: un
campo de más es 400.

**El `form_type` del GET es obligatorio.** El gateway pasa la query tal cual y en
`ms-compliance` la recibe un `ParseEnumPipe(DraftFormTypeQuery)` sin default
(`onboarding/action/controllers/onboarding-compliance.controller.ts`): sin el parámetro la
respuesta es 400, no un draft vacío. El MFE manda el valor genérico `ALTA_CVU`, que resuelve
el draft activo de cualquiera de las dos condiciones legales
(`findActiveCvuBySujetoVerificadoId`) — el front no puede mandar `ALTA_CVU_PF` o `_PJ` porque
la condición legal justamente sale de lo que devuelve esta llamada.

Que falte ese parámetro no se ve como un error: `fetchDraft` guarda el mensaje en
`draftError`, que la pantalla no muestra. Lo que se ve es que el alta retrocede, porque el
paso actual se calcula con `completed_steps`. Por eso el rechazo del `fetchDraft` **solo
vacía `completados` cuando el back contesta 404** ("todavía no hay draft"): con cualquier
otro error el progreso se mantiene y el alta no vuelve al step_0.

| Paso | Persona física | Persona jurídica |
|---|---|---|
| `step_0` | `condicion_legal` | `condicion_legal` |
| `step_1` | `estado_civil`, `ocupacion`, `ocupacion_otro`, `sujeto_obligado`, `persona_expuesta_politicamente` | `tipo_societario` |
| `step_2` | **no existe en el draft** (el front pone ahí la validación de identidad) | documentación, un campo por código |
| `step_final` | `terminos_condiciones_aceptado` | `terminos_condiciones_aceptado` |

**El `step_2` de persona física no existe como paso del draft, y eso es a propósito.** La
validación de identidad que ocupaba ese paso salió de `ms-compliance` y la resuelve el módulo
`identidad` por `sub` (`ms-compliance docs/compliance-draft-arquitectura.md` y
`docs/identidad-usuario.md`): `compliance-draft.module.ts` registra, para `ALTA_CVU_PF`, solo
`step_1` y `step_final`, así que un `PUT` con `step: "step_2"` y flujo de física es 400. El
`step_final` exige `step_2` **solo** si el flujo es jurídica
(`alta-cvu-step-final.handler.ts:26`), de modo que el draft de una física se cierra sin él.

**Pero sí es un paso del alta para la persona**, y ahí va la validación de identidad: ver
"El paso de identidad de una persona física". Es el mismo lugar que le da dcp-frontend
(`features/activateAccountCvu/components/steps/step2/PF`). El `step-config` acompaña: el paso
2 de `alta_cvu_pf` responde `{ campos: {} }`, o sea "este paso existe y no tiene campos".

## Volver a un paso

**Continuar avanza un paso, no salta al primero sin completar.** `guardarPaso` y `iniciarAlta`
dejan en `pasoElegido` el paso siguiente del flujo (`pasoSiguienteDe`), así que Volver y
Continuar se mueven de a uno y en espejo. El progreso del draft (`completed_steps`) decide
una sola cosa: **dónde se retoma** el alta al entrar, cuando no hay paso elegido.

Antes el paso actual se recalculaba como "el primero sin completar" después de cada guardado,
y eso se veía raro al volver atrás: alguien que ya había llegado a la validación de identidad,
volvía al `step_0`, confirmaba la misma condición legal y aterrizaba de una en la validación,
salteándose la información personal. dcp hace lo que hace ahora el MFE: cada paso llama a
`onStepChange(<el siguiente>)` explícitamente, y el progreso guardado solo se usa para
retomar.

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

### Todo campo declarado es obligatorio

`FieldConfig` en `ms-compliance` es solo `input_type` y `options`: **no hay marca de
obligatorio**. Pero el handler de cada paso sí valida, y un campo vacío es un 400 —lo que se
veía como "Hubo un problema al procesar la solicitud" después de apretar Continuar, sin decir
cuál falta—.

Así que el front toma **todos** los campos que el step-config declara como obligatorios:
`camposSinCompletar` (`lib/presentacion.js`) devuelve los que no tienen valor, y mientras haya
alguno el botón queda deshabilitado, igual que con la condición legal, los términos y las
regulaciones. Un toggle en `false` es una respuesta, no un vacío.

Las dos declaraciones entran en esa cuenta como cualquier otro campo, porque arrancan
contestadas en "No" y por lo tanto nunca están vacías. La ocupación libre entra solo mientras
"Otro" esté elegido: si contara siempre, el paso no se podría enviar nunca. El paso de
documentación de una jurídica queda afuera: sus valores no viven en el formulario sino en los
archivos, y los chequea `faltantes` (`lib/documentos.js`).

Si algún día el back declara un campo opcional, esto hay que revisarlo: el step-config
tendría que decirlo y el front leerlo, en vez de asumir que todo lo declarado se completa.

## Los controles los elige el front, no el `input_type`

El step-config manda `input_type`, pero **dcp no lo sigue al pie** en su propio alta de
cuenta CVU (`features/activateAccountCvu/components/steps/`), y el MFE tampoco:

| Campo | Lo que dice el back | Lo que se dibuja |
|---|---|---|
| `condicion_legal` | `switch` | `InputRadioCardGroup` (card con descripción) |
| `tipo_societario` | `switch` | `InputRadioCardGroup` |
| `sujeto_obligado` + `persona_expuesta_politicamente` | dos `toggle` | un `InputForm type="options"` por declaración, Sí/No |
| `estado_civil` | `select` | `InputForm type="select"` |
| `ocupacion` | `select` | `InputForm type="select"` |
| `ocupacion_otro` | `text` con `max_length` | `InputText` con `maxCharacters`, solo si la ocupación es "Otro" |
| `terminos_condiciones_aceptado` | `toggle` | `Checkbox` con label |
| documentos del `step_2` | `file` | `InputFile` (zona de adjunto + omitir) |

El reparto es: **el back define el valor, el orden y qué opciones existen; el front, el
control y la copy**. Un `value` que el catálogo local no conoce se queda con el label del
back, así que una opción nueva no rompe la pantalla. Todo eso vive en `lib/presentacion.js`.

El `switch` segmentado no se usa en ningún paso porque tiene medidas fijas
(`height: 42px`, `width: 105px` por opción, igual que en dcp) y las etiquetas de tipo
societario se desbordan encima del texto de abajo.

### Cada declaración se contesta por separado, con Sí o No

El back guarda `sujeto_obligado` y `persona_expuesta_politicamente` como dos booleanos
sueltos, y la pantalla hace dos preguntas, cada una con su bajada y su segmentado de Sí/No
(`DETALLE_DE_REGULACION`). Antes era una sola pregunta con tres opciones en cards y
"ninguna" excluyente; se fue junto con `regulacionesAValores` y `alternarRegulacion`.

**Las dos arrancan en "No".** Es una decisión de Marcos del 2026-12-09, tomada después de
probar el alta en stage: tener que contestar dos preguntas para poder seguir se interpretó
como fricción, y la pregunta no se entendía. Antes arrancaban sin contestar, con el argumento
de que una declaración de compliance no la contesta el sistema; el costo de este default es
exactamente ese, y hay que saberlo: **el legajo va a decir "No" en las dos aunque la persona
no las haya mirado.** `valoresIniciales` las siembra en `false` como cualquier `toggle`, y lo
que el draft tenga guardado pisa ese default.

Elegir "Sí" pide confirmación en un modal, igual que en dcp. **Cerrar el modal sin confirmar
no contesta la pregunta: la deja como estaba**, que con este default es "No" — el modal usa el
mismo `onCancel` para "No, no soy", para la cruz, para Escape y para el clic en el fondo, así
que no puede distinguir un "no" de un "me arrepentí de abrir esto". El "No" del segmentado es
la respuesta explícita y no pasa por el modal.

## Omitir un documento

`InputFile` trae el "Omitir documento" de dcp: pide un motivo en un modal y no deja omitir
sin él. El MFE lo manda en el campo `omitidos` del multipart —`{ <codigo>: { motivo } }`—,
que el gateway convierte en `data[<codigo>] = { omitido: true, motivo }`
(`apigateway-psp draft-step-data.util.ts`). `AltaCvuPjStep2Handler` acepta un documento sin
archivos si viene marcado como omitido.

Un documento omitido cuenta como resuelto para la validación de obligatorios del front, y el
paso se manda como multipart aunque no haya ningún archivo, porque si no los omitidos no
viajan.

## El Timeline en vez de "Paso N de M"

La posición en el alta la cuenta el `Timeline` de dcp (`components/Timeline`), con las
etiquetas de cada paso, **en los cuatro pasos, incluido el `step_0`**.

Acá el MFE se separa de dcp a propósito. dcp lo esconde en el `step_0`
(`ActivateAccountCvuLayout`: `currentStep !== STEP_0`), pero en dcp el `step_0` viene
después de una pantalla de intro (`CvuActivationIntro`, cuando `currentStep` es `null`), así
que ahí lee como la entrada al alta. El MFE no tiene esa intro: el alta abre directo en el
`step_0`, y sin el Timeline ese paso parece otra cosa, suelta, en vez del primero de cuatro.

La razón que decía antes esta doc —"hasta elegir la condición legal no se sabe cuántos pasos
son"— era falsa en los dos lados: `pasosDe` devuelve cuatro para las dos condiciones legales,
y los pasos de dcp también son cuatro siempre (`cvuActivationStepsByType`). Lo que cambia
según la condición legal son las **etiquetas** de los pasos 1 y 2, no la cantidad.

### El Timeline no se mueve entre pasos

Dos cosas lo movían. El `StepItem` medía lo que midiera su etiqueta (`flex: 0 0 auto`) y la
etiqueta del paso activo va en negrita: al avanzar, el paso que se activaba se ensanchaba y
corría los círculos de los demás. Y la columna del alta se centraba verticalmente
(`Wrapper`, `align-items: center`), así que cada card de distinta altura subía o bajaba el
Timeline.

Ahora los cuatro pasos son columnas iguales (`flex: 1 1 0`) con conectores de ancho fijo, la
etiqueta reserva dos líneas (`min-height: 2.6em`) y el alta se ancla arriba
(`WrapperArriba`). Los círculos quedan en el mismo lugar en los cuatro pasos.

## Los términos del último paso son un texto provisorio

El `step_final` solo declara el campo `terminos_condiciones_aceptado`: el back no manda el
texto de los términos, así que el checkbox quedaba solo, pidiendo aceptar algo que no estaba
escrito en ninguna parte.

El texto vive en el front, en `src/features/onboarding/lib/terminos.js`, y hoy es **Lorem
Ipsum**: un placeholder hasta que llegue el texto legal definitivo. `TextoDeTerminos` lo
muestra en un bloque con scroll y, arriba, un aviso de que es provisorio — el aviso está para
que nadie lo confunda con los términos de verdad, y se va junto con el texto cuando se
reemplace. Cambiar el texto es editar ese archivo y borrar `AVISO_DE_TERMINOS`.

## Salir del alta

El alta se abre con sesión (la del registro o la del login) y ocupa la pantalla entera: sin
una salida, quien entra queda adentro. Arriba del Timeline va **Salir del alta**, que
despacha `logout()` — se cierra la sesión y la app vuelve a la landing.

No se pierde nada: cada paso se guarda en el draft del back apenas se confirma. Al volver a
entrar, el alta se retoma en el primer paso sin completar.

## El formulario no se va y vuelve al avanzar

Avanzar de paso disparaba dos pantallas de carga que tapaban todo el alta, y la persona veía
el formulario desaparecer y volver a cada "Continuar":

- **El refetch del draft.** Después de guardar un paso, `AltaPage` vuelve a pedir el draft.
  Eso dejaba `draftStatus` en `loading`, y el render se iba al `Skeleton` de página entera.
  Ahora el guard mira `draftCargado` —que `altaSlice` prende la primera vez que el draft
  llega, y no apaga nunca—, así que el refetch es silencioso.
- **La config del paso nuevo.** Los campos de cada paso los manda el back y se piden por
  paso, así que el siguiente arrancaba vacío. `AltaPage` ahora pide la config del paso
  siguiente mientras la persona mira el actual: cuando aprieta "Continuar" ya está cacheada.

  El paso 0 es el caso interesante, porque todavía no se sabe la condición legal y es
  justamente el salto que más se nota. Ahí se anticipan **las dos**: el paso 1 de física y el
  de jurídica. Sea cual sea la que elija, ya está.

  La anticipación se saltea un solo caso: el `step_2` de una jurídica mientras no haya
  `tipo_societario`, porque la lista de documentos depende de él y recién se elige en el paso
  anterior.

### La cache de campos se indexa por flujo, no por paso

Para poder tener las dos condiciones cacheadas a la vez, `alta.campos` dejó de estar indexado
por `step` y pasó a estarlo por `claveDeCampos()` — `PF:step_1`, `PJ:step_2:SOCH`, `base:step_0`.
`pedidoDeCampos()` arma el pedido y la clave de la misma fuente, así que no pueden discrepar.

Eso además corrige algo que antes se tapaba a mano: `iniciarAlta` borraba toda la cache cuando
la persona cambiaba de condición legal, para que los campos de una no se filtraran a la otra.
Con la clave por flujo no hay nada que borrar, y dos respuestas que vuelven desordenadas ya no
pueden pisarse. Lo que sí se sigue descartando al cambiar de condición son los `formValues` y
el `tipo_societario`: eso es dato cargado, no configuración.

Lo que quede por cargar ya no borra la pantalla: el link de salida, el Timeline y la cabecera
de la card se quedan quietos y el `Skeleton` ocupa solo el cuerpo (`PantallaDelAlta`).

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

`GET /v1/identidad/me` da el estado propio (`validada`, `validada_en`,
`validacion_en_curso`) y `POST /v1/identidad/validar` arranca una validación y devuelve
`url_4i`. **Hay que navegar de verdad a esa URL: 4i no funciona dentro de un iframe**, así que
la salida va por `lib/navegar.js` y no por el router.

Un 409 de `/validar` no es un error: significa que la identidad ya estaba validada.

**A `url_4i` se navega solo si es de 4i.** La URL la elige el proveedor —`ms-compliance` la
guarda tal como viene en `urlNavegacion` y no valida el host—, así que la allowlist
`(^|\.)4i4id\.com$` de `lib/identidad.js` es lo único que impide que una respuesta torcida del
proveedor mande a la persona a cualquier parte. El dominio sale de dcp-frontend
(`features/biometricValidation/lib/constants.js`), con el punto anclado: el de ellos acepta
`mi4i4id.com`. Si 4i algún día sirve desde otro dominio, el paso dice "No pudimos abrir la
validación de identidad" en vez de salir a ciegas.

Cada arranque se le factura a la empresa: **nunca se dispara solo**, siempre a pedido de la
persona.

La identidad **no es un paso del draft**: es una propiedad del `sub` y la exige
`IdentidadValidadaGuard` del gateway cuando la persona va a operar, con
`403 { motivo: "KYC_PENDIENTE" }` (`apigateway-psp docs/identidad-gate.md`). Vale para las dos
condiciones legales: quien representa a una jurídica también necesita validarse para transferir.
Por eso `IdentidadCard` sigue viviendo en la pantalla de estado —la única vía para una
jurídica, y para una física que quedó en revisión—, y no corta el envío del alta.

## El paso de identidad de una persona física

El alta de una física tiene cuatro pasos, igual que la de una jurídica: condición legal,
información personal, **validación de identidad** y términos. Es el orden de dcp-frontend, y
atiende algo concreto: sin validarse no se puede transferir ni autorizar pagos, así que
enterarse recién después de mandar el alta es tarde.

Como el back no guarda ese paso, el front no lo deriva del draft sino del estado de la
identidad:

- `selectPasoActual` da el `step_2` por completado cuando la condición legal es física y
  `identidad.validada` es `true`. Sin eso el alta se quedaría trabada en ese paso para siempre,
  porque `completed_steps` nunca lo va a incluir.
- Nada se manda al draft desde ese paso: no hay `PUT`. Un refresh vuelve a mostrarlo, y si la
  identidad ya está validada, pasa de largo a los términos.
- El botón dice "Validar identidad" y sale a 4i; con la identidad ya validada dice "Continuar"
  y solo avanza el paso.

dcp-frontend tiene un TODO para además guardar el `validacion_id` en el `step_2` cuando el
gateway registre el handler de `ALTA_CVU_PF`. **Acá no hace falta**: `GET /v1/identidad/me`
responde lo mismo sin pedirle nada al back.

### El retorno de 4i se lee de la URL del navegador, no del router

Cuando 4i cierra, el gateway redirige a `{IDENTIDAD_FRONT_RETORNO_URL}` con `resultado`,
`grupo` e `identidad_step` en la query. El MFE **no** puede leerlos con `useSearchParams`: como
microfrontend corre bajo el router del shell, y standalone bajo un `MemoryRouter`
(`AppWrapper.jsx`), que no mira la barra de direcciones. Van por `queryActual()` de
`lib/navegar.js`, que lee `window.location.search`, y se limpian con `history.replaceState`
para que un refresh no vuelva a mostrar el resultado viejo.

`retornoDe()` traduce cada `grupo` de 4i a un mensaje —cámara sin permiso, dispositivo
bloqueado, sesión vencida, documento no válido— con la misma copy de dcp.

**Una diferencia con dcp a propósito:** con `resultado=review_needed` dcp deshabilita el botón,
y la persona queda sin forma de terminar el alta. Acá ese caso deja "Continuar": la revisión no
depende de ella, el back acepta el `step_final` sin la identidad validada, y la pantalla de
estado la espera con la tarjeta.

Al volver de 4i, el alta **aterriza en el paso de identidad**, no en los términos. Con la
identidad ya validada `selectPasoActual` daría el `step_2` por completado y pasaría de largo:
la persona terminaba la biometría y aparecía en términos y condiciones sin que nada le
confirmara que la validación salió bien. `vuelveDeValidacion()` detecta el parámetro
`resultado` en la query —cualquiera sea su valor, también `success`, que `retornoDe()` no
reporta— y `AltaPage` fuerza `irAPaso(STEP.DOS)`. Ahí la persona lee "Tu identidad ya está
validada" y avanza ella con "Continuar".

Esto vale solo para la vuelta de 4i. Quien entra de nuevo más tarde con la identidad ya
validada sigue cayendo directo en los términos: no hay nada nuevo que mostrarle.

Mientras `IDENTIDAD_FRONT_RETORNO_URL` apunte a otra app (ver
`docs/pendientes-del-back.md`), nada de esto se rompe: la persona vuelve a entrar al MFE y el
paso la encuentra ya validada por `GET /v1/identidad/me`.

## Qué habilita operar

La cuenta CVU nace cuando un admin acepta el compliance, y la promoción a `usuario` ocurre
**solo en el login**. De ahí la única acción de la pantalla de estado: "Volver al inicio",
que cierra la sesión y deja a la persona en la landing, lista para entrar de nuevo cuando le
avisen.

Antes había dos botones y ninguno servía. "Actualizar estado" solo repetía
`GET /v1/onboarding/compliance`: podía llegar a mostrar `aceptado` mientras la sesión seguía
en scope `onboarding`, o sea una cuenta "activa" con la que no se puede operar. Y "Cerrar
sesión" le ponía nombre de sistema a lo único que la persona quiere hacer en una pantalla que
no la deja hacer nada más: irse.

El título ya no es siempre "Tu cuenta todavía está en proceso de alta" —era falso con un alta
rechazada, bloqueada o aprobada—: sale de `tituloDeEstado()`, al lado del mensaje de cada
estado en `lib/estados.js`.
