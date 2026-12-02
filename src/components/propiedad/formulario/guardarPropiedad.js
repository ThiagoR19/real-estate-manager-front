import { api } from "../../../services/api.js";

export function guardarDatosPropiedad(propiedad, formulario) {
  const datos = prepararDatosPropiedad(formulario);
  return propiedad ? api.actualizarPropiedad(propiedad.id, datos) : api.crearPropiedad(datos);
}

export async function guardarArchivosPropiedad(idPropiedad, propiedad, formulario) {
  await subirArchivosNuevos(idPropiedad, formulario);
  await eliminarArchivosQuitados(idPropiedad, propiedad, formulario);
}

function prepararDatosPropiedad(formulario) {
  return {
    nombre: formulario.nombre.trim(),
    idTipo: Number(formulario.idTipo),
    idEstadoComercial: Number(formulario.idEstadoComercial),
    idAgente: formulario.idAgente ? Number(formulario.idAgente) : null,
    idPropietario: formulario.idPropietario ? Number(formulario.idPropietario) : null,
    servicios: formulario.servicios,
    descripcion: formulario.descripcion.trim() || null,
    ubicacion: formulario.ubicacion.trim() || null,
    habitaciones: Number(formulario.habitaciones),
    banos: Number(formulario.banos),
    tamano: Number(formulario.tamano) > 0 ? Number(formulario.tamano) : null,
    antiguedad: Number(formulario.antiguedad),
    precio: formulario.precio === "" ? null : Number(formulario.precio),
    moneda: formulario.moneda,
    publicada: formulario.publicada,
  };
}

async function subirArchivosNuevos(idPropiedad, formulario) {
  const fotos = formulario.fotos.filter((foto) => foto.archivo).map((foto) => foto.archivo);
  const documentos = formulario.documentos.filter((documento) => documento.archivo);

  for (let i = 0; i < fotos.length; i += 10) {
    const lote = fotos.slice(i, i + 10);
    await api.subirArchivosPropiedad(idPropiedad, "imagenes", lote);
  }

  for (const documento of documentos) {
    await api.subirArchivosPropiedad(idPropiedad, "documentos", [documento.archivo], documento.titulo.trim());
  }
}

async function eliminarArchivosQuitados(idPropiedad, propiedad, formulario) {
  if (!propiedad) return;

  const idsFotosConservadas = new Set(formulario.fotos.map((foto) => foto.id));
  const idsDocumentosConservados = new Set(formulario.documentos.map((documento) => documento.id));

  for (const foto of propiedad.imagenes || []) {
    if (!idsFotosConservadas.has(foto.id)) {
      await api.eliminarArchivoPropiedad(idPropiedad, "imagenes", foto.id);
    }
  }

  for (const documento of propiedad.documentos || []) {
    if (!idsDocumentosConservados.has(documento.id)) {
      await api.eliminarArchivoPropiedad(idPropiedad, "documentos", documento.id);
    }
  }
}
