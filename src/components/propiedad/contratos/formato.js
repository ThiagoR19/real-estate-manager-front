export function fechaContrato(valor) {
  if (!valor) return "—";
  return new Date(`${String(valor).slice(0, 10)}T12:00:00`).toLocaleDateString("es-AR");
}

export function montoContrato(monto, moneda = "ARS") {
  if (monto === null || monto === undefined) return "—";
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: moneda }).format(Number(monto));
}

export function periodoContrato(contrato) {
  if (contrato.tipo === "Venta") return `Firmado el ${fechaContrato(contrato.fechaFirma)}`;
  return `${fechaContrato(contrato.fechaInicio)} – ${fechaContrato(contrato.fechaFin)}`;
}

export function aumentoContrato(contrato) {
  if (!contrato.tipoAumento) return "Sin aumento";
  const cada = contrato.mesesAumento ? ` cada ${contrato.mesesAumento} meses` : "";
  return contrato.tipoAumento === "FIJO"
    ? `Fijo de ${montoContrato(contrato.valorAumentoFijo, contrato.moneda)}${cada}`
    : `INDEC${cada}`;
}

export function nombrePersona(persona) {
  return [persona.nombre, persona.apellido].filter(Boolean).join(" ") || `Persona #${persona.idPersona}`;
}
