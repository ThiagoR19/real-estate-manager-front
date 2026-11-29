import { useEffect, useRef, useState } from "react";
import useListadoPaginado from "../../../hooks/useListadoPaginado.js";
import { api } from "../../../services/api.js";
import { mostrarAviso } from "../../avisos/almacenAvisos";

export default function DocumentoContrato({ idContrato, editable = false, version = 0, alSubir }) {
  const [revision, setRevision] = useState(0);
  const documentos = useListadoPaginado(api.documentosContrato, {
    filtros: { idContrato, tipo: "CONTRATO" }, limite: 1, version: `${version}-${revision}`,
  });
  const documento = documentos.datos[0];
  const [vista, setVista] = useState({ id: null, url: "", cargando: false, error: "" });
  const [subiendo, setSubiendo] = useState(false);
  const entrada = useRef(null);

  useEffect(() => () => { if (vista.url) URL.revokeObjectURL(vista.url); }, [vista.url]);

  async function verDocumento() {
    if (!documento) return;
    setVista({ id: documento.id, url: "", cargando: true, error: "" });
    try {
      const archivo = await api.archivoDocumento(documento.id);
      setVista({ id: documento.id, url: URL.createObjectURL(archivo), cargando: false, error: "" });
    } catch (error) {
      setVista({ id: documento.id, url: "", cargando: false, error: error.message });
    }
  }

  async function subir(evento) {
    const archivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!archivo) return;
    setSubiendo(true);
    try {
      if (documento) {
        await api.reemplazarDocumentoContrato(documento.id, archivo, "Reemplazo del documento del contrato");
      } else {
        await api.subirDocumentoContrato(idContrato, archivo, `Contrato #${idContrato}`);
      }
      setVista({ id: null, url: "", cargando: false, error: "" });
      setRevision((actual) => actual + 1);
      alSubir?.();
      mostrarAviso({ tipo: "exito", titulo: documento ? "Documento reemplazado" : "Documento adjuntado", mensaje: archivo.name });
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo subir el documento", mensaje: error.message });
    } finally {
      setSubiendo(false);
    }
  }

  const mostrando = vista.id === documento?.id && vista.url;

  return (
    <div className="contrato-documento">
      <div className="contrato-documento__fila">
        <strong>Documento del contrato</strong>
        {documentos.cargando ? <small role="status">Buscando documento...</small>
          : documentos.error ? <small role="alert">{documentos.error}</small>
            : documento ? <span title={documento.nombreArchivo}>{documento.nombreArchivo || documento.titulo}</span>
              : <span>Sin documento adjunto</span>}
      </div>
      <div className="contrato-acciones">
        {documento && (
          <>
            <button type="button" onClick={mostrando ? () => setVista({ id: null, url: "", cargando: false, error: "" }) : verDocumento} disabled={vista.cargando}>
              {vista.cargando ? "Abriendo..." : mostrando ? "Ocultar documento" : "Ver documento"}
            </button>
            <button type="button" onClick={() => api.descargarDocumento(documento).catch((error) => mostrarAviso({ tipo: "error", titulo: "No se pudo descargar", mensaje: error.message }))}>
              Descargar
            </button>
          </>
        )}
        {editable && (
          <>
            <button type="button" onClick={() => entrada.current?.click()} disabled={subiendo}>
              {subiendo ? "Subiendo..." : documento ? "Reemplazar PDF" : "Adjuntar PDF"}
            </button>
            <input ref={entrada} type="file" accept="application/pdf" hidden onChange={subir} />
          </>
        )}
      </div>
      {vista.error && <small role="alert">{vista.error}</small>}
      {mostrando && <iframe className="contrato-documento__vista" src={vista.url} title={`Documento del contrato #${idContrato}`} />}
    </div>
  );
}
