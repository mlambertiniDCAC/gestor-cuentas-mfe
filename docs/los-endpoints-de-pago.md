# Los endpoints de pago

Cuatro de las cinco llamadas de pago apuntaban a rutas que el gateway no tiene. Crear un pago
devolvía `Cannot POST /v1/movimientos`; autorizar, cancelar y el lote habrían fallado igual en
cuanto alguien los usara.

## A dónde va cada cosa

| Qué | Ruta real en `apigateway-psp` |
|---|---|
| Crear un pago | `POST /v1/transferencias` |
| Autorizar uno | `POST /v1/sujetos/:sujetoId/movimientos/:id/autorizar` |
| Autorizar un lote | `POST /v1/sujetos/:sujetoId/movimientos/autorizar/batch` |
| Cancelar | `POST /v1/sujetos/:sujetoId/movimientos/:id/cancelar` |
| Listar movimientos | `GET /v1/movimientos` |
| Motivos de pago | `GET /v1/motivos-pago` |

`POST /v1/movimientos` **no existe más**: lo retiró T25660, que lo escondió detrás de un
endpoint propio de transferencia para que el cliente no pueda elegir el `tipo` del movimiento
(una transferencia siempre es un débito). El controller de `movimientos` hoy solo tiene `GET`.

## Por qué autorizar cuelga del sujeto

`SujetosMovimientosController` vive en `sujetos/:sujetoId/movimientos` y lo protege el
`SujetoMembresiaGuard`: compara el `:sujetoId` del path contra las membresías de la sesión y,
si coincide, deja en el request el `sujetoVerificadoId` con el que el service trabaja. Sin ese
tramo del path no hay a quién validar, y la ruta directamente no existe.

El `:sujetoId` es la **ref externa**, la misma que ya viaja en
`/v1/onboarding/compliance/:sujetoId/drafts`. El MFE la saca de `auth.sujetoId`, por eso los
thunks de autorizar, cancelar y lote leen el store: `movimientosDelSujeto(getState)`.

## El concepto viaja como `conceptoRef`

El DTO del gateway acepta tres campos parecidos y no son lo mismo:

- **`conceptoRef`** es el que `ms-psp` guarda, el que devuelve el listado y el que viaja al
  banco. Es el que corresponde a lo que la persona escribe en "Concepto".
- `concepto` alimenta el cálculo de retenciones, no es texto libre.
- `detalle` es otro campo opcional del DTO, que no sabemos que se persista.

Mandábamos `detalle`. Ahora va `conceptoRef`, que es lo que hace dcp-frontend en la rama que
quedó adelante.

> ⚠️ En el proyecto de migración Agropagos hay una decisión abierta sobre esto (el pendiente
> 36): existen dos implementaciones divergentes de T25661, una que manda `concepto` y otra que
> manda `conceptoRef`. Si la decisión termina siendo `concepto`, este mapeo hay que darlo
> vuelta.
