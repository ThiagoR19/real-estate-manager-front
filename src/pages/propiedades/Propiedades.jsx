import { useCallback, useEffect, useState } from "react";
import { api } from "../../services/api.js";

import { Boton, FiltroListado, TarjetaPropiedad, Paginacion } from "../../components";
import GestionTarjetaPropiedad from "../../components/propiedad/GestionTarjetaPropiedad.jsx";
import Skeleton from "../../components/skeleton/Skeleton";
import { houseIcon, locationDotIcon, plusIcon, tagIcon } from "../../assets/icons";
import useInmobiliariaGestion from "../../hooks/useInmobiliariaGestion.js";
import usePropiedadesPaginadas from "../../hooks/usePropiedadesPaginadas.js";
import normalizarPropiedadTarjeta from "../../services/normalizarPropiedadTarjeta.js";

import "./Propiedades.css";

export default function Propiedades() {
  const idInmobiliaria = useInmobiliariaGestion();
  const [cargandoCatalogos, setCargandoCatalogos] = useState(true);
  const [catalogos, setCatalogos] = useState({ tipos: [], estados: [], agentes: [], ubicaciones: [] });
  const [errorCatalogos, setErrorCatalogos] = useState("");
  const [revisionCatalogos, setRevisionCatalogos] = useState(0);

  const [filtros, setFiltros] = useState({});

  const [accionPropiedad, setAccionPropiedad] = useState(null);

  const cerrarAccion = useCallback(() => setAccionPropiedad(null), []);

  const gestion = {
    idInmobiliaria,
    alEditar: (propiedad) => setAccionPropiedad({ tipo: "editar", propiedad }),
    alEliminar: (propiedad) => setAccionPropiedad({ tipo: "eliminar", propiedad }),
  };

  const { propiedades, paginacion, error, cargando, cambiarBusqueda, cambiarPagina, recargar: recargarListado } = usePropiedadesPaginadas(filtros);

  const opcionesTipo = catalogos.tipos.map(({ id, nombre }) => ({ valor: id, etiqueta: nombre }));
  const opcionesEstado = catalogos.estados.map(({ id, nombre }) => ({ valor: id, etiqueta: nombre }));
  const opcionesUbicacion = (catalogos.ubicaciones ?? []).map((ubicacion) => ({ valor: ubicacion, etiqueta: ubicacion }));

  function recargar() {
    recargarListado();
    setRevisionCatalogos((actual) => actual + 1);
  }

  function cambiarFiltro(nombre, valor) {
    setFiltros((actuales) => ({ ...actuales, [nombre]: valor }));
  }

  useEffect(() => {
    const buscar = (evento) => cambiarBusqueda(evento.detail || "");
    window.addEventListener("propiedad-search", buscar);
    return () => window.removeEventListener("propiedad-search", buscar);
  }, [cambiarBusqueda]);

  useEffect(() => {
    let activa = true;
    api.catalogosPropiedades()
      .then((resultado) => {
        if (activa) {
          setCatalogos(resultado);
          setErrorCatalogos("");
        }
      })
      .catch((error) => { if (activa) setErrorCatalogos(error.message); })
      .finally(() => { if (activa) setCargandoCatalogos(false); });
    return () => { activa = false; };
  }, [revisionCatalogos]);

  const puedeCrear = !cargandoCatalogos && !errorCatalogos && catalogos.tipos.length > 0 && catalogos.estados.length > 0;

  const mostrarGestion = accionPropiedad?.tipo === "crear" || (idInmobiliaria != null && idInmobiliaria === accionPropiedad?.propiedad?.idInmobiliaria);

  return (
    <main id="propiedades">
      <section className="propiedades__top" aria-label="Encabezado y filtros de propiedades">
        <div className="propiedades__intro">
          <h1>Propiedades</h1>
          <p>Gestiona la información de todas las propiedades</p>
        </div>
        <div className="propiedades__toolbar" aria-label="Filtros de propiedades">

          <FiltroListado etiqueta="Tipo" todos="Todos" opciones={opcionesTipo} icono={houseIcon} prefijo="propiedades"
            valueClassName="propiedades__filter-label" chevronClassName="propiedades__filter-chevron propiedades__icon"
            valor={filtros.idTipo} alCambiar={(valor) => cambiarFiltro("idTipo", valor)} />

          <FiltroListado etiqueta="Ubicación" todos="Todas" opciones={opcionesUbicacion} icono={locationDotIcon} prefijo="propiedades"
            valueClassName="propiedades__filter-label" chevronClassName="propiedades__filter-chevron propiedades__icon"
            valor={filtros.ubicacion} alCambiar={(valor) => cambiarFiltro("ubicacion", valor)} />

          <FiltroListado etiqueta="Estado" todos="Todos" opciones={opcionesEstado} icono={tagIcon} prefijo="propiedades"
            valueClassName="propiedades__filter-label" chevronClassName="propiedades__filter-chevron propiedades__icon"
            valor={filtros.idEstadoComercial} alCambiar={(valor) => cambiarFiltro("idEstadoComercial", valor)} />

          <Boton
            className="propiedades__new-button"
            onClick={() => setAccionPropiedad({ tipo: "crear" })}
            disabled={!puedeCrear}
            icon={plusIcon}
            text="Nueva Propiedad"
          />

        </div>
      </section>

      {errorCatalogos && (
        <p className="propiedades__nota" role="alert">
          No se pudieron cargar los datos del formulario: {errorCatalogos}{" "}
          <button type="button" onClick={() => { setCargandoCatalogos(true); setRevisionCatalogos((actual) => actual + 1); }}>Reintentar</button>
        </p>
      )}

      {!cargandoCatalogos && !errorCatalogos && !puedeCrear && (
        <p className="propiedades__nota" role="alert">Faltan tipos o estados comerciales para crear propiedades.</p>
      )}

      <p className="sr-only" role="status">{cargando ? "Cargando propiedades..." : ""}</p>
      <section className="propiedades__grid" aria-label="Listado de propiedades" aria-busy={cargando}>
        {cargando ? <Skeleton variant="properties" /> : error ? (
          <div className="propiedades__empty" role="alert">
            <p>{error}</p>
            <button type="button" onClick={recargar}>Reintentar</button>
          </div>
        ) : propiedades.length ? propiedades.map((propiedad) => (
          <TarjetaPropiedad key={propiedad.id} propiedad={normalizarPropiedadTarjeta(propiedad)}
            gestion={gestion} enlaceDetalle={`/propiedad/${propiedad.id}`} />
        )) : <p className="propiedades__empty">No hay propiedades que coincidan con la búsqueda.</p>}
      </section>

      {paginacion && <Paginacion page={paginacion.pagina} totalPages={paginacion.paginas} total={paginacion.total}
        onPageChange={cambiarPagina} pageSize={paginacion.limite} mostrarTamanoPagina />}
      {paginacion?.total === 0 && <p className="propiedades__nota" role="status">Total: 0 propiedades</p>}

      {mostrarGestion && (
        <GestionTarjetaPropiedad
          key={`${accionPropiedad.tipo}-${accionPropiedad.propiedad?.id ?? ""}`}
          accion={accionPropiedad}
          catalogos={!cargandoCatalogos && !errorCatalogos ? catalogos : undefined}
          alCerrar={cerrarAccion}
          alCambiar={recargar}
        />
      )}
    </main>
  );
}
