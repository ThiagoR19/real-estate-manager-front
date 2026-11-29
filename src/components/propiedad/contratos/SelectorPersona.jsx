import { useState } from "react";
import useListadoPaginado from "../../../hooks/useListadoPaginado.js";

function etiqueta(persona) {
  const nombre = [persona.nombre, persona.apellido].filter(Boolean).join(" ") || "Sin nombre";
  return persona.dni ? `${nombre} · DNI ${persona.dni}` : nombre;
}

export default function SelectorPersona({ cargar, valor, alCambiar, etiquetaCampo, requerida = false }) {
  const [busqueda, setBusqueda] = useState("");
  const [elegida, setElegida] = useState(null);
  const listado = useListadoPaginado(cargar, { busqueda });
  const personas = listado.datos;
  const opciones = elegida && String(elegida.idPersona) === String(valor) && !personas.some((persona) => String(persona.idPersona) === String(valor))
    ? [elegida, ...personas] : personas;
  const paginacion = listado.paginacion;

  return (
    <div className="contrato-selector">
      <input type="search" className="propiedad-modal__plain-input" placeholder={`Buscar ${etiquetaCampo.toLowerCase()}...`}
        aria-label={`Buscar ${etiquetaCampo.toLowerCase()}`} maxLength={255} value={busqueda}
        onChange={(evento) => setBusqueda(evento.target.value)} />
      <select className="propiedad-modal__plain-input" aria-label={etiquetaCampo} value={valor || ""} required={requerida}
        onChange={(evento) => {
          const persona = opciones.find((opcion) => String(opcion.idPersona) === evento.target.value);
          setElegida(persona ?? null);
          alCambiar(persona ? persona.idPersona : "");
        }}>
        <option value="">{requerida ? `Elegí un ${etiquetaCampo.toLowerCase()}` : "Ninguno"}</option>
        {opciones.map((persona) => <option key={persona.idPersona} value={persona.idPersona}>{etiqueta(persona)}</option>)}
      </select>
      {listado.cargando && <small role="status">Cargando...</small>}
      {listado.error && <small role="alert">{listado.error} <button type="button" onClick={listado.recargar}>Reintentar</button></small>}
      {paginacion && paginacion.total > personas.length && (
        <small className="contrato-selector__ayuda">
          Mostrando {personas.length} de {paginacion.total}. Escribí el nombre o el DNI para encontrar el resto.
        </small>
      )}
    </div>
  );
}
