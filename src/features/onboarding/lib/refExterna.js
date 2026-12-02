const SOLO_DIGITOS = /\D/g;

export const normalizarCuit = (valor) =>
  String(valor ?? "").replace(SOLO_DIGITOS, "");

export const esCuitValido = (valor) => {
  const digitos = normalizarCuit(valor);
  if (digitos.length !== 11) return false;
  const pesos = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const suma = pesos.reduce(
    (acc, peso, i) => acc + peso * Number(digitos[i]),
    0
  );
  const resto = suma % 11;
  const verificador = resto === 0 ? 0 : resto === 1 ? 9 : 11 - resto;
  return verificador === Number(digitos[10]);
};

export const refExternaDeCuit = (cuit) => normalizarCuit(cuit);
