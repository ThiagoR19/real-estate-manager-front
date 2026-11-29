import { descargarArchivo } from "../utils/descargarArchivo.js";
import { crearListadoPaginado } from "./listadoPaginado.js";

export const documentosContrato = crearListadoPaginado("/documentos", {
  admiteBusqueda: false, filtrosPermitidos: ["idContrato", "tipo"],
});

export const descargarDocumento = (documento) =>
  descargarArchivo(`/documentos/${documento.id}/descargar`, documento.nombreArchivo || `${documento.titulo}.pdf`);
