import { useEffect, useState } from "react";
import { api } from "../services/api";
import { mostrarAviso } from "../components/avisos/almacenAvisos";

export const CONCEPTO_ALQUILER = "Alquiler mensual";
const PAGO_EDITABLE = ["Pendiente", "Rechazado"];
let siguienteBorrador = 0;
const mismoNombre = (a, b) => a.trim().toLocaleLowerCase("es-AR") === b.trim().toLocaleLowerCase("es-AR");

export function parseAmount(value) {
  const normalized = String(value).trim().replace(/[^\d,.-]/g, "");
  const comma = normalized.lastIndexOf(",");
  const dot = normalized.lastIndexOf(".");

  if (comma !== -1 && dot !== -1) {
    const decimal = comma > dot ? "," : ".";
    const miles = decimal === "," ? /\./g : /,/g;
    return Number(normalized.replace(miles, "").replace(decimal, ".")) || 0;
  }
  if (comma !== -1) return Number(normalized.replace(/\./g, "").replace(",", ".")) || 0;
  if (dot !== -1 && normalized.length - dot - 1 === 3) return Number(normalized.replace(/\./g, "")) || 0;
  return Number(normalized) || 0;
}

export function estaIncluida(linea) {
  return linea.nombre === CONCEPTO_ALQUILER ? parseAmount(linea.monto) > 0 : linea.checked;
}

const redondear = (valor) => Math.round(valor * 100) / 100;

export function calcularLiquidacion(detalle) {
  const montos = detalle.lineas.filter(estaIncluida).map((linea) => parseAmount(linea.monto));
  const bruto = redondear(montos.filter((monto) => monto > 0).reduce((suma, monto) => suma + monto, 0));
  const descuentos = redondear(Math.abs(montos.filter((monto) => monto < 0).reduce((suma, monto) => suma + monto, 0)));
  const comision = detalle.porcentaje !== ""
    ? redondear((bruto * parseAmount(detalle.porcentaje)) / 100)
    : detalle.registro?.comision ?? 0;
  return { bruto, descuentos, comision, neto: redondear(bruto - comision - descuentos) };
}

function comisionDelCuerpo(detalle) {
  if (detalle.porcentaje !== "") return { porcentajeComision: parseAmount(detalle.porcentaje) };
  if (detalle.registro) return { comision: detalle.registro.comision };
  return {};
}

function aPersonas(lista, tipo) {
  return lista.map((persona) => ({
    id: `${tipo}-${persona.idPersona}`,
    tipo,
    nombre: `${persona.nombre ?? ""} ${persona.apellido ?? ""}`.trim(),
    idPropietario: persona.idPropietario,
    contratos: persona.contratos,
  }));
}

function armarLineas(conceptos, guardadas, montoInicial, preseleccionado) {
  const montos = new Map((guardadas ?? []).map((linea) => [linea.idConcepto, linea.monto]));
  return conceptos.map((concepto) => ({
    idConcepto: concepto.id,
    nombre: concepto.nombre,
    monto: String(montos.get(concepto.id) ?? montoInicial(concepto)),
    checked: guardadas ? montos.has(concepto.id) : preseleccionado(concepto),
    ...(concepto.temporal && { temporal: true, tono: "blue" }),
  }));
}

async function detalleDePago(contrato, periodo) {
  const { contrato: datosContrato, pago, conceptos } = await api.prepararPago(contrato.idContrato, periodo);
  const estado = pago?.estado ?? "Sin enviar";
  const comprobante = pago?.comprobantes?.[0];

  return {
    contrato: datosContrato,
    registro: pago,
    estado,
    nota: pago?.detalle ?? "",
    editable: !pago || PAGO_EDITABLE.includes(estado),
    puedeAprobar: Boolean(pago) && !["Aprobado", "Anulado"].includes(estado),
    puedeRechazar: estado === "En revision",
    comprobante: comprobante ? {
      nombre: comprobante.nombreArchivo,
      fecha: comprobante.fechaCarga,
      motivoRechazo: comprobante.motivoRechazo,
    } : null,
    lineas: armarLineas(
      conceptos,
      pago?.conceptos,
      (concepto) =>
        concepto.montoAnterior || (concepto.nombre === CONCEPTO_ALQUILER ? datosContrato.montoAcordado : 0),
      (concepto) => concepto.activoAnterior,
    ),
  };
}

async function detalleDeCobro(persona, contrato, periodo) {
  const datos = await api.prepararCobro(contrato.idContrato, persona.idPropietario, periodo);
  const { pago, cobro, conceptos } = datos;
  const pagoAprobado = pago?.estado === "Aprobado";

  return {
    contrato: datos.contrato,
    pago,
    registro: cobro,
    estado: cobro?.estado ?? (pagoAprobado ? "Sin liquidar" : "Esperando el pago del inquilino"),
    nota: cobro?.detalle ?? "",
    editable: cobro ? cobro.estado === "Pendiente" : pagoAprobado,
    puedeAprobar: cobro?.estado === "Pendiente",
    puedeRechazar: false,
    porcentaje: cobro?.porcentajeComision != null ? String(cobro.porcentajeComision) : "",
    comprobante: cobro?.nombreArchivo ? { nombre: cobro.nombreArchivo, fecha: cobro.fechaComprobante } : null,
    lineas: armarLineas(
      conceptos,
      cobro?.conceptos,
      (concepto) => concepto.montoPago || concepto.montoAnterior || 0,
      (concepto) => concepto.montoPago !== 0 || concepto.activoAnterior,
    ),
  };
}

export default function usePagosYCobros() {
  const hoy = new Date();
  const [personas, setPersonas] = useState(null);
  const [seleccion, setSeleccion] = useState(null);
  const [anio, setAnio] = useState(hoy.getFullYear());
  const [mes, setMes] = useState(hoy.getMonth() + 1);
  const [recargas, setRecargas] = useState(0);
  const [estado, setEstado] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const persona = personas?.find((item) => item.id === seleccion?.idPersona) ?? null;
  const contrato = persona?.contratos.find((item) => item.idContrato === seleccion?.idContrato) ?? null;
  const periodo = `${anio}-${String(mes).padStart(2, "0")}`;
  const clave = contrato ? `${persona.id}|${contrato.idContrato}|${periodo}|${recargas}` : null;
  const cargando = Boolean(clave) && estado?.clave !== clave;
  const detalle = estado?.clave === clave ? estado.detalle : null;

  useEffect(() => {
    let activo = true;
    Promise.all([api.inquilinosConAlquiler(), api.propietariosConAlquiler()])
      .then(([inquilinos, propietarios]) => {
        if (!activo) return;
        const lista = [...aPersonas(inquilinos, "Locatario"), ...aPersonas(propietarios, "Propietario")];
        setPersonas(lista);
        const primera = lista.find((item) => item.contratos.length);
        if (primera) setSeleccion({ idPersona: primera.id, idContrato: primera.contratos[0].idContrato });
      })
      .catch((error) => {
        if (!activo) return;
        setPersonas([]);
        setError(error.message);
      });
    return () => {
      activo = false;
    };
  }, []);


  useEffect(() => {
    if (!clave) return undefined;
    let activo = true;
    const pedido = persona.tipo === "Locatario" ? detalleDePago(contrato, periodo) : detalleDeCobro(persona, contrato, periodo);

    pedido
      .then((nuevo) => activo && setEstado({ clave, detalle: nuevo }))
      .catch((error) => {
        if (!activo) return;
        setEstado({ clave, detalle: null, error: error.message });
      });
    return () => {
      activo = false;
    };
  }, [clave, persona, contrato, periodo]);

  function elegir(nuevaPersona, nuevoContrato) {
    setSeleccion({ idPersona: nuevaPersona.id, idContrato: nuevoContrato.idContrato });
  }

  function cambiarPeriodo(nuevoAnio, nuevoMes) {
    setAnio(nuevoAnio);
    setMes(nuevoMes);
  }

  function cambiarDetalle(cambiar) {
    setEstado((actual) => {
      if (actual?.clave !== clave || !actual?.detalle) return actual;
      return { ...actual, detalle: { ...actual.detalle, ...cambiar(actual.detalle) } };
    });
  }

  function actualizarLinea(idConcepto, cambios) {
    cambiarDetalle(({ lineas }) => ({
      lineas: lineas.map((linea) => (linea.idConcepto === idConcepto ? { ...linea, ...cambios } : linea)),
    }));
  }

  function quitarLinea(idConcepto) {
    cambiarDetalle(({ lineas }) => ({ lineas: lineas.filter((linea) => linea.idConcepto !== idConcepto) }));
  }

  // Un concepto en borrador se escribe en línea y se crea recién al enviar el pago o la liquidación.
  function agregarBorrador(temporal) {
    siguienteBorrador += 1;
    const borrador = { idConcepto: `borrador-${siguienteBorrador}`, nombre: "", monto: "", checked: true, borrador: true, temporal };
    cambiarDetalle(({ lineas }) => ({ lineas: [...lineas, temporal ? { ...borrador, tono: "blue" } : borrador] }));
  }

  // Sin nombre se descarta; si repite un concepto existente, se usa ese.
  function confirmarBorrador(idConcepto) {
    cambiarDetalle(({ lineas }) => {
      const borrador = lineas.find((linea) => linea.idConcepto === idConcepto);
      if (!borrador?.borrador) return {};
      const resto = lineas.filter((linea) => linea !== borrador);
      if (!borrador.nombre.trim()) return { lineas: resto };
      const existente = resto.find((linea) => mismoNombre(linea.nombre, borrador.nombre));
      if (!existente) return { lineas: lineas.map((linea) => (linea === borrador ? { ...linea, nombre: linea.nombre.trim() } : linea)) };
      return {
        lineas: resto.map((linea) => (linea === existente ? { ...linea, checked: true, monto: borrador.monto || linea.monto } : linea)),
      };
    });
  }

  async function crearBorradores() {
    const borradores = detalle.lineas.filter((linea) => linea.borrador && linea.nombre.trim());
    const creados = new Map();
    const conCreados = (lineas) => lineas
      .filter((linea) => !linea.borrador || linea.nombre.trim())
      .map((linea) => {
        const concepto = creados.get(linea.idConcepto);
        return concepto ? { ...linea, idConcepto: concepto.id, nombre: concepto.nombre, borrador: false } : linea;
      });
    if (!borradores.length) return conCreados(detalle.lineas);

    setGuardando(true);
    try {
      for (const borrador of borradores) {
        creados.set(borrador.idConcepto, await api.crearConceptoPago({ nombre: borrador.nombre.trim(), temporal: borrador.temporal }));
      }
      return conCreados(detalle.lineas);
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo crear el concepto", mensaje: error.message });
      return null;
    } finally {
      if (creados.size) cambiarDetalle(({ lineas }) => ({ lineas: conCreados(lineas) }));
      setGuardando(false);
    }
  }

  async function ejecutar(accion, titulo, mensaje) {
    setGuardando(true);
    try {
      await accion();
      mostrarAviso({ tipo: "exito", titulo, mensaje });
      setRecargas((cantidad) => cantidad + 1);
      return true;
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo completar la acción", mensaje: error.message });
      if (error.cause?.response?.status === 409) setRecargas((cantidad) => cantidad + 1);
      return false;
    } finally {
      setGuardando(false);
    }
  }

  function cambiarComision(porcentaje) {
    cambiarDetalle(() => ({ porcentaje }));
  }

  async function enviar() {
    const lineas = await crearBorradores();
    if (!lineas) return false;
    const conceptos = lineas
      .filter(estaIncluida)
      .map((linea) => ({ idConcepto: linea.idConcepto, monto: parseAmount(linea.monto) }));
    const registro = detalle.registro;
    const nota = detalle.nota.trim() || null;

    if (persona.tipo === "Locatario") {
      return ejecutar(
        () =>
          registro
            ? api.modificarPago(registro.id, {
              fechaVencimiento: registro.fechaVencimiento.slice(0, 10),
              detalle: nota,
              conceptos,
            })
            : api.crearPago({ idContrato: contrato.idContrato, periodo, conceptos, detalle: nota }),
        registro ? "Pago actualizado" : "Pago enviado",
        registro ? "Se guardaron los cambios del pago." : `El pago fue enviado a ${persona.nombre}.`,
      );
    }

    const porcentaje = parseAmount(detalle.porcentaje);
    if (detalle.porcentaje !== "" && (porcentaje < 0 || porcentaje > 100)) {
      mostrarAviso({ tipo: "advertencia", titulo: "Comisión inválida", mensaje: "La comisión tiene que estar entre 0 y 100 %." });
      return Promise.resolve(false);
    }

    const comision = comisionDelCuerpo(detalle);
    return ejecutar(
      () =>
        registro
          ? api.modificarCobro(registro.id, { conceptos, detalle: nota, ...comision })
          : api.crearCobro({
            idPago: detalle.pago.id,
            idPropietario: persona.idPropietario,
            conceptos,
            detalle: nota,
            ...comision,
          }),
      registro ? "Liquidación actualizada" : "Liquidación enviada",
      registro ? "Se guardaron los cambios de la liquidación." : `La liquidación fue enviada a ${persona.nombre}.`,
    );
  }

  function aprobar() {
    if (persona.tipo === "Locatario") return decidirPago();
    return ejecutar(() => api.marcarCobroPagado(detalle.registro.id), "Liquidación pagada", `${persona.nombre}: la liquidación se marcó como pagada.`);
  }

  function decidirPago(motivo) {
    const pago = detalle.registro;
    const nombre = persona.nombre;
    const comprobante = pago.comprobantes?.[0];
    const idComprobante = pago.estado === "En revision" && comprobante?.estado === "PENDIENTE"
      ? comprobante.id
      : undefined;
    return motivo
      ? ejecutar(() => api.rechazarPago(pago.id, motivo, idComprobante), "Pago rechazado", `Se rechazó el pago de ${nombre}.`)
      : ejecutar(() => api.aprobarPago(pago.id, undefined, idComprobante), "Pago aprobado", `Se aprobó el pago de ${nombre}.`);
  }

  function subirComprobanteCobro(archivo) {
    return ejecutar(
      () => api.subirComprobanteCobro(detalle.registro.id, archivo),
      "Comprobante cargado",
      "El comprobante quedó asociado a la liquidación.",
    );
  }

  return {
    personas,
    persona,
    contrato,
    seleccion,
    anio,
    mes,
    detalle,
    cargando,
    guardando,
    error: error || (!cargando ? estado?.error : ""),
    elegir,
    cambiarPeriodo,
    actualizarLinea,
    quitarLinea,
    agregarBorrador,
    confirmarBorrador,
    cambiarComision,
    enviar,
    aprobar,
    rechazar: decidirPago,
    subirComprobanteCobro,
  };
}
