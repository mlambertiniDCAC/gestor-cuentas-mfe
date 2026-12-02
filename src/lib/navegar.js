export const irA = (url) => window.location.assign(url);

export const queryActual = () => window.location.search;

export const limpiarDeLaQuery = (nombres) => {
  const url = new URL(window.location.href);
  nombres.forEach((nombre) => url.searchParams.delete(nombre));
  window.history.replaceState(null, "", url.toString());
};
