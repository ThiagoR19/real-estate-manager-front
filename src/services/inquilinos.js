import { crearListadoPaginado } from "./listadoPaginado.js";
import { request } from "../utils/request.js";
import { descargarArchivo } from "../utils/descargarArchivo.js";

export const inquilinos = crearListadoPaginado("/inquilinos", { filtrosPermitidos: ["idPropiedad", "estado", "contrato", "vencimiento"] });
export const propiedadesConInquilinos = () => request("/inquilinos/propiedades").then(({ data }) => data);

export const inquilino = (id) => request(`/inquilinos/${id}`).then(({ data }) => data);
export const archivosInquilino = (id) => request(`/inquilinos/${id}/archivos`).then(({ data }) => data);
export const crearInquilino = (body) => request("/inquilinos", { method: "POST", body }).then(({ data }) => data);
export const generarEnlaceInquilino = (id) => request(`/inquilinos/${id}/activacion`, { method: "POST" }).then(({ data }) => data.activacion);
export const actualizarInquilino = (id, body) => request(`/inquilinos/${id}`, { method: "PUT", body }).then(({ data }) => data);
export const eliminarInquilino = (id) => request(`/inquilinos/${id}`, { method: "DELETE" });

export function subirArchivosInquilino(id, tipo, archivos) {
  const body = new FormData();
  for (const archivo of archivos) body.append(tipo, archivo);
  return request(`/inquilinos/${id}/archivos/${tipo}`, { method: "POST", body });
}

export const eliminarArchivoInquilino = (id, tipo, archivoId) => request(`/inquilinos/${id}/archivos/${tipo}/${archivoId}`, { method: "DELETE" });

export const descargarDocumentoInquilino = (id, archivo) =>
  descargarArchivo(`/inquilinos/${id}/archivos/documentos/${archivo.id}`, archivo.fileName);
