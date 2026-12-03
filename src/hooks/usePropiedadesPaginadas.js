import { useCallback, useState } from "react";
import { api } from "../services/api.js";
import useListadoPaginado from "./useListadoPaginado.js";

export default function usePropiedadesPaginadas(filtros = {}) {
  const [busqueda, setBusqueda] = useState("");
  const listado = useListadoPaginado(api.propiedades, { busqueda, filtros, limite: 12 });
  const cambiarBusqueda = useCallback((valor) => setBusqueda(String(valor).slice(0, 255)), []);
  return {
    ...listado,
    propiedades: listado.datos,
    busqueda,
    cambiarBusqueda,
  };
}
