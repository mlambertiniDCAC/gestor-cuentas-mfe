const GRUPOS_CONDICIONALES = ["condicional_apoderado", "condicional_pep"];

export const documentosDe = (campos, tipoSocietario) => ({
  obligatorios: campos[tipoSocietario]?.options ?? [],
  condicionales: GRUPOS_CONDICIONALES.flatMap(
    (grupo) => campos[grupo]?.options ?? []
  ),
});

/** Un documento omitido con motivo cuenta como resuelto: el back lo acepta así. */
export const faltantes = (obligatorios, archivos, cargados, omitidos = {}) =>
  obligatorios
    .map(({ value }) => value)
    .filter(
      (codigo) =>
        !archivos[codigo] && !cargados.includes(codigo) && !omitidos[codigo]
    );
