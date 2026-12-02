import { useEffect, useRef, useState } from "react";
import { assetUrl } from "../../../utils/index.js";
import { api } from "../../../services/api.js";
import { mostrarAviso } from "../../avisos/almacenAvisos.js";
import { guardarArchivosPropiedad, guardarDatosPropiedad } from "./guardarPropiedad.js";

function formularioInicial(propiedad, catalogos) {
  return {
    nombre: propiedad?.nombre || "",
    idTipo: propiedad?.idTipo || catalogos.tipos[0]?.id || "",
    idEstadoComercial: propiedad?.idEstadoComercial || catalogos.estados[0]?.id || "",
    idAgente: propiedad?.idAgente || "",
    idPropietario: propiedad?.idPropietario || "",
    servicios: propiedad?.servicios || [],
    tituloDocumento: "",
    descripcion: propiedad?.descripcion || "",
    ubicacion: propiedad?.ubicacion || "",
    antiguedad: propiedad?.antiguedad ?? 0,
    habitaciones: propiedad?.habitaciones ?? 0,
    banos: propiedad?.banos ?? 0,
    tamano: propiedad?.tamano ?? "",
    precio: propiedad?.precio ?? "",
    moneda: propiedad?.moneda || "ARS",
    publicada: Boolean(propiedad?.publicada),
    fotos: (propiedad?.imagenes || []).map((imagen) => ({
      ...imagen,
      src: assetUrl(imagen.url),
      alt: `Foto de ${propiedad.nombre}`,
    })),
    documentos: (propiedad?.documentos || []).map((documento) => ({
      ...documento,
      nombreArchivo: documento.nombreArchivo,
      titulo: documento.titulo || documento.nombreArchivo,
    })),
  };
}

export default function useFormularioPropiedad({ propiedad, catalogos, onSubmit, alDetectarDocumentoSinTitulo }) {
  const [formulario, setFormulario] = useState(() => formularioInicial(propiedad, catalogos));
  const [guardando, setGuardando] = useState(false);
  const urlsTemporales = useRef([]);

  useEffect(() => {
    const urls = urlsTemporales.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  function actualizarCampo(event) {
    const { name: nombre, value, type, checked } = event.target;
    const valor = type === "checkbox" ? checked : value;

    setFormulario((actual) => ({ ...actual, [nombre]: valor }));
  }

  function actualizarEstadoComercial(idEstadoComercial) {
    setFormulario((actual) => ({ ...actual, idEstadoComercial }));
  }

  function alternarServicio(id) {
    setFormulario((actual) => {
      let servicios;

      if (actual.servicios.includes(id)) {
        servicios = actual.servicios.filter((idServicio) => idServicio !== id);
      } else {
        servicios = [...actual.servicios, id];
      }

      return { ...actual, servicios };
    });
  }

  function agregarFotos(event) {
    const archivos = Array.from(event.target.files || []);
    const fotos = archivos.map((archivo) => {
      const src = URL.createObjectURL(archivo);
      urlsTemporales.current.push(src);
      return { archivo, src, alt: archivo.name };
    });

    setFormulario((actual) => ({ ...actual, fotos: [...actual.fotos, ...fotos] }));
    event.target.value = "";
  }

  function agregarDocumentos(event) {
    const archivos = Array.from(event.target.files || []);
    const documentos = archivos.map((archivo) => ({
      archivo,
      nombreArchivo: archivo.name,
      titulo: formulario.tituloDocumento.trim() || archivo.name.replace(/\.pdf$/i, ""),
    }));

    setFormulario((actual) => ({
      ...actual,
      tituloDocumento: "",
      documentos: [...actual.documentos, ...documentos],
    }));
    event.target.value = "";
  }

  function quitarFoto(indice) {
    setFormulario((actual) => ({
      ...actual,
      fotos: actual.fotos.filter((_, i) => i !== indice),
    }));
  }

  function quitarDocumento(indice) {
    setFormulario((actual) => ({ ...actual, documentos: actual.documentos.filter((_, i) => i !== indice) }));
  }

  function validarFormulario() {
    const documentoSinTitulo = formulario.documentos.some((documento) => !documento.titulo.trim());
    if (documentoSinTitulo) {
      alDetectarDocumentoSinTitulo();
      mostrarAviso({ tipo: "error", titulo: "Falta un nombre", mensaje: "Cada documento debe tener un nombre." });
      return false;
    }

    return true;
  }

  async function enviarFormulario(event) {
    event.preventDefault();
    if (!validarFormulario()) return;

    setGuardando(true);
    let propiedadGuardada;

    try {
      propiedadGuardada = await guardarDatosPropiedad(propiedad, formulario);
      await guardarArchivosPropiedad(propiedadGuardada.id, propiedad, formulario);

      const propiedadActualizada = await api.obtenerPropiedad(propiedadGuardada.id);
      await onSubmit(propiedadActualizada);
    } catch (error) {
      if (propiedadGuardada) {
        let propiedadActualizada = propiedadGuardada;
        try {
          propiedadActualizada = await api.obtenerPropiedad(propiedadGuardada.id);
        } catch (errorRecarga) {
          console.error(errorRecarga);
        }
        await onSubmit(propiedadActualizada, error.message);
      } else {
        mostrarAviso({
          tipo: "error",
          titulo: propiedad ? "No se pudo actualizar la propiedad" : "No se pudo crear la propiedad",
          mensaje: error.message,
        });
      }
    } finally {
      setGuardando(false);
    }
  }

  return {
    formulario,
    guardando,
    actualizarEstadoComercial,
    enviarFormulario,
    acciones: { actualizarCampo, alternarServicio, agregarFotos, agregarDocumentos, quitarFoto, quitarDocumento },
  };
}
