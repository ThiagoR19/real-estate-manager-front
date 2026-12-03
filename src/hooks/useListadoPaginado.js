import { useCallback, useEffect, useState } from "react";

const ESPERA_BUSQUEDA_MS = 300;

export default function useListadoPaginado(cargar, { busqueda = "", filtros = {}, limite = 10, habilitada = true, version = 0 } = {}) {
  const [paginaSeleccionada, setPaginaSeleccionada] = useState({ claveFiltros: "", numero: 1 });
  const [revision, setRevision] = useState(0);
  const [respuesta, setRespuesta] = useState(null);

  const claveFiltros = JSON.stringify({ busqueda, filtros, limite });
  const filtrosCambiaron = paginaSeleccionada.claveFiltros !== claveFiltros;

  if (filtrosCambiaron) {
    setPaginaSeleccionada({ claveFiltros, numero: 1 });
  }

  const pagina = filtrosCambiaron ? 1 : paginaSeleccionada.numero;

  const claveConsulta = JSON.stringify({ pagina, busqueda, filtros, limite, revision, version });

  const respuestaActual = respuesta?.clave === claveConsulta;

  useEffect(() => {
    if (!habilitada) return undefined;

    const controlador = new AbortController();
    
    const consulta = JSON.parse(claveConsulta);
    const espera = consulta.busqueda ? ESPERA_BUSQUEDA_MS : 0;

    const temporizador = window.setTimeout(async () => {
      try {
        const resultado = await cargar(consulta, { signal: controlador.signal });
        if (controlador.signal.aborted) return;

        const ultimaPagina = Math.max(1, resultado.paginacion.paginas);
        if (consulta.pagina > ultimaPagina) {
          setPaginaSeleccionada({ claveFiltros, numero: ultimaPagina });
          return;
        }

        setRespuesta({ clave: claveConsulta, ...resultado, error: "" });
      } catch (error) {
        if (!controlador.signal.aborted) {
          setRespuesta({ clave: claveConsulta, data: [], paginacion: null, error: error.message });
        }
      }
    }, espera);

    return () => {
      window.clearTimeout(temporizador);
      controlador.abort();
    };
  }, [cargar, claveConsulta, claveFiltros, habilitada]);

  const cambiarPagina = useCallback((numero) => {
    if (Number.isInteger(numero) && numero > 0) {
      setPaginaSeleccionada({ claveFiltros, numero });
    }
  }, [claveFiltros]);

  const recargar = useCallback(() => setRevision((actual) => actual + 1), []);
  const mostrarRespuesta = habilitada && respuestaActual;

  return {
    datos: mostrarRespuesta ? respuesta.data : [],
    paginacion: mostrarRespuesta ? respuesta.paginacion : null,
    error: mostrarRespuesta ? respuesta.error : "",
    cargando: habilitada && !respuestaActual,
    cambiarPagina,
    recargar,
  };
}
