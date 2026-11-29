import { useState } from "react";
import useListadoPaginado from "../../../hooks/useListadoPaginado.js";
import { api } from "../../../services/api.js";
import { mostrarAviso } from "../../avisos/almacenAvisos";
import DocumentoContrato from "./DocumentoContrato.jsx";
import SelectorPersona from "./SelectorPersona.jsx";
import { fechaContrato, montoContrato, nombrePersona } from "./formato.js";

const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());
const texto = (valor) => (valor === null || valor === undefined ? "" : String(valor));
const numeroONulo = (valor) => (valor === "" || valor === null || valor === undefined ? null : Number(valor));

function Campo({ etiqueta, children, ancho = false }) {
  return (
    <label className={`propiedad-modal__field${ancho ? " contrato-form__ancho" : ""}`}>
      <span className="propiedad-modal__label">{etiqueta}</span>
      {children}
    </label>
  );
}

function camposDesde(origen = {}) {
  return {
    tipo: origen.tipo || "Alquiler",
    estado: origen.estado === "Vigente" ? "Vigente" : "Borrador",
    fechaFirma: texto(origen.fechaFirma),
    fechaInicio: texto(origen.fechaInicio),
    fechaFin: texto(origen.fechaFin),
    montoAcordado: texto(origen.montoAcordado ?? origen.montoInicial),
    moneda: origen.moneda || "ARS",
    mesesDeAviso: texto(origen.mesesDeAviso ?? 0),
    tipoAumento: origen.tipoAumento || "",
    mesesAumento: texto(origen.mesesAumento),
    valorAumentoFijo: texto(origen.valorAumentoFijo ?? origen.aumentoFijo),
    condiciones: texto(origen.condiciones),
  };
}

function datosEditables(campos) {
  const alquiler = campos.tipo === "Alquiler";
  return {
    fechaFirma: campos.fechaFirma || null,
    fechaInicio: alquiler ? campos.fechaInicio || null : null,
    fechaFin: alquiler ? campos.fechaFin || null : null,
    montoAcordado: Number(campos.montoAcordado),
    moneda: campos.moneda,
    mesesDeAviso: Number(campos.mesesDeAviso || 0),
    tipoAumento: alquiler ? campos.tipoAumento || null : null,
    mesesAumento: alquiler && campos.tipoAumento ? numeroONulo(campos.mesesAumento) : null,
    valorAumentoFijo: alquiler && campos.tipoAumento === "FIJO" ? numeroONulo(campos.valorAumentoFijo) : null,
    condiciones: campos.condiciones.trim() || null,
  };
}

function CamposContrato({ campos, cambiar, tipoEditable, estadoEditable }) {
  const alquiler = campos.tipo === "Alquiler";
  const actualizar = (evento) => cambiar(evento.target.name, evento.target.value);
  return (
    <div className="propiedad-modal__contract-grid">
      <Campo etiqueta="Tipo">
        <select className="propiedad-modal__plain-input" name="tipo" value={campos.tipo} onChange={actualizar} disabled={!tipoEditable}>
          <option value="Alquiler">Alquiler</option>
          <option value="Venta">Venta</option>
        </select>
      </Campo>
      <Campo etiqueta="Estado">
        <select className="propiedad-modal__plain-input" name="estado" value={campos.estado} onChange={actualizar} disabled={!estadoEditable}>
          <option value="Borrador">Borrador</option>
          <option value="Vigente">Vigente</option>
        </select>
      </Campo>
      <Campo etiqueta="Fecha de firma">
        <input className="propiedad-modal__plain-input" type="date" name="fechaFirma" value={campos.fechaFirma} onChange={actualizar} />
      </Campo>
      {alquiler && (
        <>
          <Campo etiqueta="Fecha inicio">
            <input className="propiedad-modal__plain-input" type="date" name="fechaInicio" value={campos.fechaInicio} onChange={actualizar} required />
          </Campo>
          <Campo etiqueta="Fecha fin">
            <input className="propiedad-modal__plain-input" type="date" name="fechaFin" min={campos.fechaInicio || undefined} value={campos.fechaFin} onChange={actualizar} required />
          </Campo>
        </>
      )}
      <Campo etiqueta={alquiler ? "Monto mensual" : "Monto de la venta"}>
        <input className="propiedad-modal__plain-input" type="number" min="0" step="0.01" name="montoAcordado" value={campos.montoAcordado} onChange={actualizar} required />
      </Campo>
      <Campo etiqueta="Moneda">
        <select className="propiedad-modal__plain-input" name="moneda" value={campos.moneda} onChange={actualizar}>
          <option value="ARS">ARS</option>
          <option value="USD">USD</option>
        </select>
      </Campo>
      <Campo etiqueta="Meses de aviso">
        <input className="propiedad-modal__plain-input" type="number" min="0" max="120" name="mesesDeAviso" value={campos.mesesDeAviso} onChange={actualizar} />
      </Campo>
      {alquiler && (
        <>
          <Campo etiqueta="Tipo de aumento">
            <select className="propiedad-modal__plain-input" name="tipoAumento" value={campos.tipoAumento} onChange={actualizar}>
              <option value="">Sin aumento</option>
              <option value="FIJO">Fijo</option>
              <option value="INDEC">INDEC</option>
            </select>
          </Campo>
          <Campo etiqueta="Aumenta cada (meses)">
            <input className="propiedad-modal__plain-input" type="number" min="1" max="120" name="mesesAumento" value={campos.mesesAumento}
              onChange={actualizar} disabled={!campos.tipoAumento} required={Boolean(campos.tipoAumento)} />
          </Campo>
          <Campo etiqueta="Aumento fijo">
            <input className="propiedad-modal__plain-input" type="number" min="0" step="0.01" name="valorAumentoFijo" value={campos.valorAumentoFijo}
              onChange={actualizar} disabled={campos.tipoAumento !== "FIJO"} required={campos.tipoAumento === "FIJO"} />
          </Campo>
        </>
      )}
      <Campo etiqueta="Condiciones" ancho>
        <textarea className="propiedad-modal__plain-input contrato-form__condiciones" name="condiciones" maxLength={5000} value={campos.condiciones} onChange={actualizar} />
      </Campo>
    </div>
  );
}

function NuevoContrato({ propiedad, catalogos, alCrear, alCancelar }) {
  const propietarioDeLaPropiedad = catalogos.propietarios?.find((item) => item.id === Number(propiedad.idPropietario));
  const [campos, setCampos] = useState(() => camposDesde(propiedad.datosContrato ?? {}));
  const [idPropietario, setIdPropietario] = useState(texto(propietarioDeLaPropiedad?.idPersona));
  const [idContraparte, setIdContraparte] = useState("");
  const [archivo, setArchivo] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const alquiler = campos.tipo === "Alquiler";

  async function crear(evento) {
    evento.preventDefault();
    if (!idPropietario || !idContraparte) {
      mostrarAviso({ tipo: "error", titulo: "Faltan participantes", mensaje: `Elegí el ${alquiler ? "propietario y el inquilino" : "vendedor y el comprador"}.` });
      return;
    }
    setGuardando(true);
    try {
      const contrato = await api.crearContrato({
        idPropiedad: propiedad.id,
        tipo: campos.tipo,
        estado: campos.estado,
        ...datosEditables(campos),
        participantes: [
          { idPersona: Number(idPropietario), rol: alquiler ? "Propietario" : "Vendedor" },
          { idPersona: Number(idContraparte), rol: alquiler ? "Inquilino" : "Comprador" },
        ],
      });
      if (archivo) {
        try {
          await api.subirDocumentoContrato(contrato.id, archivo, `Contrato #${contrato.id}`);
        } catch (error) {
          mostrarAviso({ tipo: "advertencia", titulo: "Contrato creado sin documento", mensaje: error.message });
        }
      }
      mostrarAviso({ tipo: "exito", titulo: "Contrato creado", mensaje: `Se creó el contrato #${contrato.id}.` });
      alCrear(contrato);
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo crear el contrato", mensaje: error.message });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form className="contrato-form" onSubmit={crear}>
      {propiedad.datosContrato && <p className="propiedad-modal__contract-note">Se cargaron los datos que la propiedad tenía guardados como borrador.</p>}
      <CamposContrato campos={campos} cambiar={(nombre, valor) => setCampos((actuales) => ({ ...actuales, [nombre]: valor }))} tipoEditable estadoEditable />
      <div className="contrato-form__participantes">
        <Campo etiqueta={alquiler ? "Propietario" : "Vendedor"}>
          <select className="propiedad-modal__plain-input" value={idPropietario} onChange={(evento) => setIdPropietario(evento.target.value)} required>
            <option value="">Elegí un propietario</option>
            {(catalogos.propietarios ?? []).filter((item) => item.idPersona).map((item) => (
              <option key={item.id} value={item.idPersona}>{item.nombre}</option>
            ))}
          </select>
        </Campo>
        <div className="propiedad-modal__field">
          <span className="propiedad-modal__label">{alquiler ? "Inquilino" : "Comprador"}</span>
          <SelectorPersona key={campos.tipo} cargar={alquiler ? api.inquilinos : api.propietarios} valor={idContraparte}
            alCambiar={setIdContraparte} etiquetaCampo={alquiler ? "Inquilino" : "Comprador"} requerida />
        </div>
      </div>
      <Campo etiqueta="Documento del contrato (PDF, opcional)" ancho>
        <input className="propiedad-modal__plain-input" type="file" accept="application/pdf" onChange={(evento) => setArchivo(evento.target.files?.[0] ?? null)} />
      </Campo>
      <div className="contrato-acciones">
        {alCancelar && <button type="button" onClick={alCancelar} disabled={guardando}>Cancelar</button>}
        <button type="submit" className="contrato-acciones__principal" disabled={guardando}>{guardando ? "Creando..." : "Crear contrato"}</button>
      </div>
    </form>
  );
}

function ContratoActual({ contrato, alCambiar, alNuevo }) {
  const [campos, setCampos] = useState(() => camposDesde(contrato));
  const [accion, setAccion] = useState(null);
  const [rescision, setRescision] = useState({ fechaRescision: hoy(), motivo: "" });
  const [renovacion, setRenovacion] = useState(() => ({
    ...camposDesde({ ...contrato, fechaFirma: "", fechaInicio: "", fechaFin: "" }),
  }));
  const [guardando, setGuardando] = useState(false);
  const editable = ["Borrador", "Vigente"].includes(contrato.estado);

  async function ejecutar(peticion, titulo) {
    setGuardando(true);
    try {
      const resultado = await peticion();
      mostrarAviso({ tipo: "exito", titulo });
      setAccion(null);
      alCambiar(resultado);
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo completar la acción", mensaje: error.message });
    } finally {
      setGuardando(false);
    }
  }

  function guardar(evento) {
    evento.preventDefault();
    const nuevos = datosEditables(campos);
    const originales = datosEditables(camposDesde(contrato));
    const cambios = Object.fromEntries(Object.entries(nuevos).filter(([campo, valor]) => valor !== originales[campo]));
    if (campos.estado !== contrato.estado) cambios.estado = campos.estado;
    if (!Object.keys(cambios).length) {
      mostrarAviso({ tipo: "info", titulo: "Sin cambios", mensaje: "El contrato ya tiene esos datos." });
      return;
    }
    ejecutar(() => api.modificarContrato(contrato.id, cambios), "Contrato actualizado");
  }

  function rescindir(evento) {
    evento.preventDefault();
    ejecutar(() => api.rescindirContrato(contrato.id, rescision), `Contrato #${contrato.id} rescindido`);
  }

  function renovar(evento) {
    evento.preventDefault();
    const datos = datosEditables(renovacion);
    ejecutar(() => api.renovarContrato(contrato.id, {
      fechaFirma: datos.fechaFirma, fechaInicio: datos.fechaInicio, fechaFin: datos.fechaFin,
      montoAcordado: datos.montoAcordado, moneda: datos.moneda, estado: renovacion.estado,
      tipoAumento: datos.tipoAumento, mesesAumento: datos.mesesAumento, valorAumentoFijo: datos.valorAumentoFijo,
      condiciones: datos.condiciones,
    }), `Contrato #${contrato.id} renovado`);
  }

  return (
    <div className="contrato-form">
      <div className="contrato-resumen">
        <span className={`contrato-estado contrato-estado--${contrato.estado.toLowerCase()}`}>{contrato.estado}</span>
        <strong>Contrato #{contrato.id} · {contrato.tipo}</strong>
        <small>{contrato.tipo === "Alquiler" ? `${fechaContrato(contrato.fechaInicio)} – ${fechaContrato(contrato.fechaFin)}` : `Firmado el ${fechaContrato(contrato.fechaFirma)}`} · {montoContrato(contrato.montoAcordado, contrato.moneda)}</small>
      </div>
      <ul className="contrato-participantes">
        {(contrato.participantes ?? []).map((persona) => (
          <li key={`${persona.idPersona}-${persona.rol}`}><span>{persona.rol}</span>{nombrePersona(persona)}</li>
        ))}
      </ul>
      <p className="propiedad-modal__contract-note">Para cambiar los participantes, rescindí este contrato y creá uno nuevo.</p>

      <form onSubmit={guardar}>
        <CamposContrato campos={campos} cambiar={(nombre, valor) => setCampos((actuales) => ({ ...actuales, [nombre]: valor }))}
          tipoEditable={false} estadoEditable={contrato.estado === "Borrador"} />
        <DocumentoContrato idContrato={contrato.id} editable={editable} />
        <div className="contrato-acciones">
          {contrato.estado === "Vigente" && (
            <>
              <button type="button" onClick={() => setAccion(accion === "rescindir" ? null : "rescindir")} disabled={guardando}>Rescindir</button>
              {contrato.tipo === "Alquiler" && <button type="button" onClick={() => setAccion(accion === "renovar" ? null : "renovar")} disabled={guardando}>Renovar</button>}
            </>
          )}
          {alNuevo && <button type="button" onClick={alNuevo} disabled={guardando}>Crear otro contrato</button>}
          {editable && <button type="submit" className="contrato-acciones__principal" disabled={guardando}>{guardando ? "Guardando..." : "Guardar contrato"}</button>}
        </div>
      </form>

      {accion === "rescindir" && (
        <form className="contrato-subform" onSubmit={rescindir}>
          <strong>Rescindir el contrato #{contrato.id}</strong>
          <div className="propiedad-modal__contract-grid">
            <Campo etiqueta="Fecha de rescisión">
              <input className="propiedad-modal__plain-input" type="date" value={rescision.fechaRescision} required
                min={contrato.fechaInicio || undefined} max={contrato.fechaFin || undefined}
                onChange={(evento) => setRescision((actual) => ({ ...actual, fechaRescision: evento.target.value }))} />
            </Campo>
            <Campo etiqueta="Motivo" ancho>
              <textarea className="propiedad-modal__plain-input" minLength={5} maxLength={500} required value={rescision.motivo}
                onChange={(evento) => setRescision((actual) => ({ ...actual, motivo: evento.target.value }))} />
            </Campo>
          </div>
          <div className="contrato-acciones">
            <button type="button" onClick={() => setAccion(null)} disabled={guardando}>Cancelar</button>
            <button type="submit" className="contrato-acciones__peligro" disabled={guardando}>Confirmar rescisión</button>
          </div>
        </form>
      )}

      {accion === "renovar" && (
        <form className="contrato-subform" onSubmit={renovar}>
          <strong>Renovar el contrato #{contrato.id} con los mismos participantes</strong>
          <CamposContrato campos={renovacion} cambiar={(nombre, valor) => setRenovacion((actuales) => ({ ...actuales, [nombre]: valor }))}
            tipoEditable={false} estadoEditable />
          <div className="contrato-acciones">
            <button type="button" onClick={() => setAccion(null)} disabled={guardando}>Cancelar</button>
            <button type="submit" className="contrato-acciones__principal" disabled={guardando}>Crear renovación</button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function GestionContrato({ propiedad, catalogos, version, alCambiar }) {
  const [creando, setCreando] = useState(false);
  const filtros = (estado) => ({ idPropiedad: propiedad.id, estado });
  const vigente = useListadoPaginado(api.contratos, { filtros: filtros("Vigente"), limite: 1, version });
  const borrador = useListadoPaginado(api.contratos, { filtros: filtros("Borrador"), limite: 1, version });
  const actual = vigente.datos[0] ?? borrador.datos[0] ?? null;
  const cargando = vigente.cargando || borrador.cargando;
  const error = vigente.error || borrador.error;

  function cambiado() {
    setCreando(false);
    alCambiar();
  }

  return (
    <section className="propiedad-modal__card">
      <div className="propiedad-modal__card-heading">
        <span>1</span>
        <h3>{actual && !creando ? "Contrato actual" : "Nuevo contrato"}</h3>
      </div>
      <div className="propiedad-modal__card-body">
        {cargando ? <p role="status">Cargando contrato...</p>
          : error ? <p role="alert">{error} <button type="button" onClick={() => { vigente.recargar(); borrador.recargar(); }}>Reintentar</button></p>
            : actual && !creando
              ? <ContratoActual key={`${actual.id}-${version}`} contrato={actual} alCambiar={cambiado} alNuevo={actual.estado === "Vigente" ? null : () => setCreando(true)} />
              : <NuevoContrato propiedad={propiedad} catalogos={catalogos} alCrear={cambiado} alCancelar={actual ? () => setCreando(false) : null} />}
      </div>
    </section>
  );
}
