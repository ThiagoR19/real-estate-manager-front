import { useState } from "react";
import { calendarIcon, percentIcon } from "../../assets/icons";
import { GestionModal, AccionesModal, CampoModal, EntradaModal, ModalSelect } from "../../components";
import { monthNames } from "../../context/monthNames.js";
import { crearOpcionesAnio } from "../../utils/index.js";
import "./AumentoModal.css";

export default function AumentoModal({ anio, error, onCerrar, onGuardar }) {
  const [formulario, setFormulario] = useState({ anio, mes: "Mayo", porcentaje: "" });
  const anioActual = new Date().getFullYear();
  const opcionesAnio = crearOpcionesAnio(anioActual, anio);

  function actualizarCampo(campo, valor) {
    setFormulario((anterior) => ({ ...anterior, [campo]: valor }));
  }

  return (
    <GestionModal
      onClose={onCerrar}
      title="Ingrese porcentaje de aumento"
      subtitle="Actualiza el monto del índice en el mes y año que desee"
      variant="compact"
    >
      <form
        className="aumento-modal"
        onSubmit={(evento) => {
          evento.preventDefault();
          onGuardar(formulario);
        }}
      >
        <div className="gestion-modal__card">
          <div className="gestion-modal__summary aumento-modal__summary">
            <strong className="aumento-modal__section-title">
              <span>1</span>Datos
            </strong>
          </div>
          <div className="gestion-modal__fields aumento-modal__fields">
            <CampoModal label="Año">
              <ModalSelect
                label="Año"
                icon={calendarIcon}
                options={opcionesAnio}
                value={formulario.anio}
                onChange={(valor) => actualizarCampo("anio", valor)}
              />
            </CampoModal>
            <CampoModal label="Mes">
              <ModalSelect
                label="Mes"
                icon={calendarIcon}
                options={monthNames}
                value={formulario.mes}
                onChange={(valor) => actualizarCampo("mes", valor)}
              />
            </CampoModal>
            <CampoModal label="Porcentaje">
              <EntradaModal
                icon={percentIcon}
                name="porcentaje"
                type="number"
                min="0"
                step="0.01"
                placeholder="Porcentaje de aumento"
                value={formulario.porcentaje}
                onChange={(evento) => actualizarCampo("porcentaje", evento.target.value)}
                required
              />
            </CampoModal>
          </div>
          {error && (
            <p className="aumento-modal__error" role="alert">
              {error}
            </p>
          )}
        </div>
        <AccionesModal onClose={onCerrar} />
      </form>
    </GestionModal>
  );
}
