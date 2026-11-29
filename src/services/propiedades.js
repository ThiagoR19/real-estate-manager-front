import { crearListadoPaginado } from "./listadoPaginado.js";
import { request } from "../utils/request.js";
import { descargarArchivo } from "../utils/descargarArchivo.js";

export const catalogosPropiedades = () => request("/propiedades/catalogos").then(({ data }) => data);

export const propiedades = crearListadoPaginado("/propiedades", { limitePredeterminado: 12, limiteMaximo: 12, filtrosPermitidos: ["idInmobiliaria", "idTipo", "idEstadoComercial", "ubicacion"] });

export const propiedad = (id, { signal } = {}) => request(`/propiedades/${id}`, { signal }).then(({ data }) => data);
export const archivosPropiedad = (id) => request(`/propiedades/${id}/archivos`).then(({ data }) => data);
export const crearPropiedad = (body) => request("/propiedades", { method: "POST", body }).then(({ data }) => data);
export const actualizarPropiedad = (id, body) => request(`/propiedades/${id}`, { method: "PUT", body }).then(({ data }) => data);
export const eliminarPropiedad = (id) => request(`/propiedades/${id}`, { method: "DELETE" });

export async function obtenerPropiedad(id) {
  const [raw, archivos] = await Promise.all([propiedad(id), archivosPropiedad(id)]);
  return { ...raw, imagenes: archivos.imagenes || [], documentos: archivos.documentos || [] };
}

export function subirArchivosPropiedad(id, tipo, archivos, titulo) {
  const body = new FormData();
  for (const archivo of archivos) body.append(tipo, archivo);
  if (titulo) body.append("titulo", titulo);
  return request(`/propiedades/${id}/archivos/${tipo}`, { method: "POST", body });
}

export const renombrarDocumentoPropiedad = (id, archivoId, titulo) => request(`/propiedades/${id}/archivos/documentos/${archivoId}`, { method: "PATCH", body: { titulo } });

export const eliminarArchivoPropiedad = (id, tipo, archivoId) => request(`/propiedades/${id}/archivos/${tipo}/${archivoId}`, { method: "DELETE" });

export const descargarDocumentoPropiedad = (id, archivo) =>
  descargarArchivo(`/propiedades/${id}/archivos/documentos/${archivo.id}`, archivo.nombreArchivo);
