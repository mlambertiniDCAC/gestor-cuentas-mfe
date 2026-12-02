const GRUPOS_CONDICIONALES = ["condicional_apoderado", "condicional_pep"];

export const esCondicional = (grupo) => GRUPOS_CONDICIONALES.includes(grupo);

export const documentosDe = (campos, tipoSocietario) => ({
  obligatorios: campos[tipoSocietario]?.options ?? [],
  condicionales: GRUPOS_CONDICIONALES.flatMap(
    (grupo) => campos[grupo]?.options ?? []
  ),
});

export const faltantes = (obligatorios, archivos, cargados) =>
  obligatorios
    .map(({ value }) => value)
    .filter((codigo) => !archivos[codigo] && !cargados.includes(codigo));
