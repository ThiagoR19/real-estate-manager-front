import { request } from "../utils/request.js";
import { obtenerArchivo } from "../utils/descargarArchivo.js";

const dato = ({ data }) => data;

export const crearContrato = (body) => request("/contratos", { method: "POST", body }).then(dato);
export const modificarContrato = (id, body) => request(`/contratos/${id}`, { method: "PATCH", body }).then(dato);
export const renovarContrato = (id, body) => request(`/contratos/${id}/renovar`, { method: "POST", body }).then(dato);
export const rescindirContrato = (id, { fechaRescision, motivo }) =>
  request(`/contratos/${id}/rescindir`, { method: "PATCH", body: { fechaRescision, motivo, confirmacion: true } }).then(dato);

export function subirDocumentoContrato(idContrato, archivo, titulo) {
  const body = new FormData();
  body.append("archivo", archivo);
  body.append("titulo", titulo);
  body.append("tipo", "CONTRATO");
  body.append("visibilidad", "PARTES");
  body.append("idContrato", String(idContrato));
  return request("/documentos", { method: "POST", body }).then(dato);
}

export function reemplazarDocumentoContrato(idDocumento, archivo, comentario) {
  const body = new FormData();
  body.append("archivo", archivo);
  body.append("comentario", comentario);
  return request(`/documentos/${idDocumento}/versiones`, { method: "POST", body }).then(dato);
}

export const archivoDocumento = (idDocumento) => obtenerArchivo(`/documentos/${idDocumento}/descargar`);
