import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { bloquearScroll } from "../../utils/index.js";
import useClosingTransition from "../../hooks/useClosingTransition.js";
import { api } from "../../services/api.js";
import Boton from "../boton/Boton.jsx";
import HistorialContratos from "./contratos/HistorialContratos.jsx";
import GestionContrato from "./contratos/GestionContrato.jsx";
import FormularioPropiedad from "./formulario/FormularioPropiedad.jsx";
import useFormularioPropiedad from "./formulario/useFormularioPropiedad.js";

import "./PropiedadModal.css";
import "./contratos/Contratos.css";

export default function PropiedadModal({ isOpen, mode, propiedad, catalogos, onClose, onSubmit }) {
  const [seccion, setSeccion] = useState("information");
  const [versionContratos, setVersionContratos] = useState(0);
  const { isClosing, close } = useClosingTransition(onClose);
  const {formulario, guardando, acciones, enviarFormulario, actualizarEstadoComercial} = useFormularioPropiedad({
    propiedad,
    catalogos,
    onSubmit,
    alDetectarDocumentoSinTitulo: () => setSeccion("document"),
  });

  useEffect(() => {
    if (!isOpen) return undefined;
    const desbloquearScroll = bloquearScroll();
    const escape = (event) => {
      if (event.key === "Escape" && !guardando) close();
    };
    document.addEventListener("keydown", escape);
    return () => {
      desbloquearScroll();
      document.removeEventListener("keydown", escape);
    };
  }, [isOpen, close, guardando]);

  if (!isOpen) return null;

  async function contratoCambiado() {
    setVersionContratos((actual) => actual + 1);
    if (!propiedad) return;
    try {
      const actualizada = await api.propiedad(propiedad.id);
      actualizarEstadoComercial(actualizada.idEstadoComercial);
    } catch (error) {
      console.error(error);
    }
  }

  function cerrarAlPulsarFondo(event) {
    if (event.target === event.currentTarget && !guardando) close();
  }

  return createPortal(
    <div
      className={`propiedad-modal__overlay${isClosing ? " is-closing" : ""}`}
      aria-hidden={isClosing}
      inert={isClosing}
      role="presentation"
      onMouseDown={cerrarAlPulsarFondo}
    >
      <section
        className={`propiedad-modal${isClosing ? " is-closing" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="propiedad-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="propiedad-modal__header">
          <div>
            <h2 id="propiedad-modal-title">
              {mode === "edit" ? "Editar propiedad" : "Crear propiedad"}
            </h2>
            <p>Los cambios se guardan en la inmobiliaria.</p>
          </div>
          <div
            className="propiedad-modal__tabs"
            role="tablist"
            aria-label="Secciones de la propiedad"
          >
            <Boton
              type="button"
              role="tab"
              aria-selected={seccion === "information"}
              className={seccion === "information" ? "is-active" : ""}
              onClick={() => setSeccion("information")}
            >
              Información
            </Boton>
            {[["history", "Historial"], ["document", "Documento"]].map(([clave, texto]) => (
              <Boton
                key={clave}
                type="button"
                role="tab"
                aria-selected={seccion === clave}
                className={seccion === clave ? "is-active" : ""}
                disabled={!propiedad || guardando}
                title={propiedad ? undefined : "Guardá la propiedad para gestionar sus contratos"}
                onClick={() => setSeccion(clave)}
              >
                {texto}
              </Boton>
            ))}
          </div>
        </header>
        {seccion === "information" ? (
          <FormularioPropiedad
            formulario={formulario}
            catalogos={catalogos}
            acciones={acciones}
            guardando={guardando}
            modo={mode}
            alGuardar={enviarFormulario}
            alCancelar={close}
          />
        ) : (
          <div className="propiedad-modal__contratos">
            {seccion === "history"
              ? <HistorialContratos idPropiedad={propiedad.id} version={versionContratos} />
              : (
                <div className="propiedad-modal__documentation" role="tabpanel" aria-label="Documento">
                  <GestionContrato propiedad={propiedad} catalogos={catalogos} version={versionContratos} alCambiar={contratoCambiado} />
                </div>
              )}
            <footer className="propiedad-modal__actions">
              <button className="propiedad-modal__cancel" type="button" onClick={close}>Cerrar</button>
            </footer>
          </div>
        )}
      </section>
    </div>,
    document.body,
  );
}
