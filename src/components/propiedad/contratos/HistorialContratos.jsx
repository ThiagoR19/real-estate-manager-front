import { useState } from "react";
import useListadoPaginado from "../../../hooks/useListadoPaginado.js";
import PaginacionServidor from "../../paginacion/PaginacionServidor.jsx";
import { api } from "../../../services/api.js";
import DocumentoContrato from "./DocumentoContrato.jsx";
import { aumentoContrato, fechaContrato, montoContrato, nombrePersona, periodoContrato } from "./formato.js";

function Dato({ etiqueta, valor }) {
  return (
    <div className="contrato-dato">
      <dt>{etiqueta}</dt>
      <dd>{valor ?? "—"}</dd>
    </div>
  );
}

function DetalleContrato({ contrato }) {
  return (
    <div className="contrato-detalle">
      <dl className="contrato-detalle__datos">
        <Dato etiqueta="Tipo" valor={contrato.tipo} />
        <Dato etiqueta="Estado" valor={contrato.estado} />
        <Dato etiqueta="Firma" valor={fechaContrato(contrato.fechaFirma)} />
        {contrato.tipo === "Alquiler" && <Dato etiqueta="Inicio" valor={fechaContrato(contrato.fechaInicio)} />}
        {contrato.tipo === "Alquiler" && <Dato etiqueta="Fin" valor={fechaContrato(contrato.fechaFin)} />}
        <Dato etiqueta="Monto acordado" valor={montoContrato(contrato.montoAcordado, contrato.moneda)} />
        <Dato etiqueta="Periodicidad" valor={contrato.periodicidadPago === "MENSUAL" ? "Mensual" : "Pago único"} />
        {contrato.tipo === "Alquiler" && <Dato etiqueta="Aumento" valor={aumentoContrato(contrato)} />}
        <Dato etiqueta="Meses de aviso" valor={contrato.mesesDeAviso} />
        {contrato.fechaRescision && <Dato etiqueta="Rescindido el" valor={fechaContrato(contrato.fechaRescision)} />}
        {contrato.motivoRescision && <Dato etiqueta="Motivo de rescisión" valor={contrato.motivoRescision} />}
        {contrato.fechaAnulacion && <Dato etiqueta="Anulado el" valor={fechaContrato(contrato.fechaAnulacion)} />}
        {contrato.idContratoAnterior && <Dato etiqueta="Renueva a" valor={`Contrato #${contrato.idContratoAnterior}`} />}
        {contrato.idRenovacion && <Dato etiqueta="Renovado por" valor={`Contrato #${contrato.idRenovacion}`} />}
      </dl>
      <div className="contrato-detalle__bloque">
        <strong>Participantes</strong>
        <ul className="contrato-participantes">
          {(contrato.participantes ?? []).map((persona) => (
            <li key={`${persona.idPersona}-${persona.rol}`}><span>{persona.rol}</span>{nombrePersona(persona)}</li>
          ))}
        </ul>
      </div>
      {contrato.condiciones && (
        <div className="contrato-detalle__bloque">
          <strong>Condiciones</strong>
          <p className="contrato-detalle__condiciones">{contrato.condiciones}</p>
        </div>
      )}
      <DocumentoContrato idContrato={contrato.id} />
    </div>
  );
}

export default function HistorialContratos({ idPropiedad, version = 0 }) {
  const listado = useListadoPaginado(api.contratos, { filtros: { idPropiedad }, version });
  const [abierto, setAbierto] = useState(null);
  const contratos = listado.datos;

  return (
    <div className="propiedad-modal__history" role="tabpanel" aria-label="Historial de contratos">
      <section className="propiedad-modal__card">
        <div className="propiedad-modal__card-heading">
          <span>1</span>
          <h3>Contratos de la propiedad</h3>
        </div>
        <div className="propiedad-modal__card-body contrato-lista">
          {listado.cargando && <p role="status">Cargando contratos...</p>}
          {listado.error && <p role="alert">{listado.error} <button type="button" onClick={listado.recargar}>Reintentar</button></p>}
          {!listado.cargando && !listado.error && !contratos.length && <p>Esta propiedad todavía no tiene contratos.</p>}
          {contratos.map((contrato) => {
            const desplegado = abierto === contrato.id;
            const inquilinos = (contrato.participantes ?? []).filter((persona) => ["Inquilino", "Comprador"].includes(persona.rol));
            return (
              <article className={`contrato-item${contrato.estado === "Vigente" ? " is-vigente" : ""}`} key={contrato.id}>
                <button type="button" className="contrato-item__cabecera" aria-expanded={desplegado}
                  onClick={() => setAbierto(desplegado ? null : contrato.id)}>
                  <span className={`contrato-estado contrato-estado--${contrato.estado.toLowerCase()}`}>
                    {contrato.estado === "Vigente" ? "Vigente ahora" : contrato.estado}
                  </span>
                  <strong>Contrato #{contrato.id} · {contrato.tipo}</strong>
                  <small>{periodoContrato(contrato)} · {montoContrato(contrato.montoAcordado, contrato.moneda)}</small>
                  <small>{inquilinos.length ? inquilinos.map(nombrePersona).join(", ") : "Sin inquilino"}</small>
                  <span className="contrato-item__flecha" aria-hidden="true">{desplegado ? "▴" : "▾"}</span>
                </button>
                {desplegado && <DetalleContrato contrato={contrato} />}
              </article>
            );
          })}
          {contratos.length > 0 && <PaginacionServidor paginacion={listado.paginacion} alCambiar={listado.cambiarPagina} />}
        </div>
      </section>
    </div>
  );
}
