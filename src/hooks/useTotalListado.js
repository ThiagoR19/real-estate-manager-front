import useListadoPaginado from "./useListadoPaginado.js";

export default function useTotalListado(peticion, filtros = {}, { version = 0, habilitada = true } = {}) {
  const { paginacion, cargando, error } = useListadoPaginado(peticion, { filtros, limite: 1, version, habilitada });
  return cargando || error ? "—" : paginacion?.total ?? "—";
}
