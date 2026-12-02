import { useRef } from "react";
import { plusIcon, xIcon } from "../../../assets/icons";
import { CampoPropiedad } from "./CamposPropiedad.jsx";

export function FotosPropiedad({ fotos, alAgregar, alQuitar }) {
  const entradaFotos = useRef(null);

  return (
    <section className="propiedad-modal__card propiedad-modal__card--photos">
      <div className="propiedad-modal__card-heading">
        <span>4</span>
        <h3>Fotos de la propiedad</h3>
      </div>
      <div className="propiedad-modal__photos-body">
        <div className="propiedad-modal__photos-list">
          {fotos.map((foto, index) => (
            <figure className="propiedad-modal__photo" key={foto.id || foto.src}>
              <img src={foto.src} alt={foto.alt} />
              <button
                type="button"
                aria-label={`Quitar foto ${index + 1}`}
                onClick={() => alQuitar(index)}
              >
                ×
              </button>
            </figure>
          ))}
          <button
            className="propiedad-modal__add-photo"
            type="button"
            onClick={() => entradaFotos.current?.click()}
          >
            <img src={plusIcon} alt="" />
            <span>Agregar fotos</span>
          </button>
        </div>
        <input
          ref={entradaFotos}
          className="propiedad-modal__hidden-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={alAgregar}
        />
      </div>
    </section>
  );
}

export function DocumentosPropiedad({ documentos, tituloDocumento, actualizarCampo, alAgregar, alQuitar }) {
  const entradaDocumento = useRef(null);

  return (
    <section className="propiedad-modal__card propiedad-modal__card--documents">
      <div className="propiedad-modal__card-heading">
        <span>6</span>
        <h3>Otros documentos de la propiedad</h3>
      </div>
      <div className="propiedad-modal__card-body propiedad-modal__documents-body">
        <div className="propiedad-modal__document-add-row">
          <button className="propiedad-modal__add-document" type="button" onClick={() => entradaDocumento.current?.click()}>
            <img src={plusIcon} alt="" />
            <span>Agregar archivo</span>
          </button>
          <CampoPropiedad label="Nombre" className="propiedad-modal__document-name">
            <input className="propiedad-modal__plain-input" maxLength={255} name="tituloDocumento"
              value={tituloDocumento} onChange={actualizarCampo} placeholder="Contrato de alquiler" />
          </CampoPropiedad>
        </div>
        {documentos.map((doc, index) => (
          <div
            className="propiedad-modal__document-row"
            key={doc.id || `${doc.nombreArchivo}-${index}`}
          >
            <span title={doc.nombreArchivo}>{doc.nombreArchivo}</span>
            <button
              className="propiedad-modal__remove-document"
              type="button"
              aria-label={`Quitar documento ${index + 1}`}
              onClick={() => alQuitar(index)}
            >
              <img src={xIcon} alt="" />
            </button>
          </div>
        ))}
        <input
          ref={entradaDocumento}
          className="propiedad-modal__hidden-input"
          type="file"
          accept="application/pdf"
          onChange={alAgregar}
        />
      </div>
    </section>
  );
}
