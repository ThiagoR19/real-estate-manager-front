import Boton from "../../boton/Boton.jsx";
import { DocumentosPropiedad, FotosPropiedad } from "./ArchivosPropiedad.jsx";
import {
  CaracteristicasPropiedad, ComercializacionPropiedad, DatosPrincipales, ServiciosPropiedad,
} from "./CamposPropiedad.jsx";

export default function FormularioPropiedad({ formulario, catalogos, acciones, guardando, modo, alGuardar, alCancelar }) {
  const { actualizarCampo } = acciones;
  const textoGuardar = modo === "edit" ? "Guardar cambios" : "Crear propiedad";

  return (
    <form onSubmit={alGuardar}>
      <div className="propiedad-modal__information" role="tabpanel" aria-label="Información">
        <div className="propiedad-modal__column propiedad-modal__column--main">
          <DatosPrincipales formulario={formulario} catalogos={catalogos} actualizarCampo={actualizarCampo} />
          <FotosPropiedad fotos={formulario.fotos} alAgregar={acciones.agregarFotos} alQuitar={acciones.quitarFoto} />
        </div>
        <div className="propiedad-modal__column propiedad-modal__column--side">
          <CaracteristicasPropiedad formulario={formulario} actualizarCampo={actualizarCampo} />
          <ComercializacionPropiedad formulario={formulario} estados={catalogos.estados} actualizarCampo={actualizarCampo} />
        </div>
        <ServiciosPropiedad
          servicios={catalogos.servicios || []}
          seleccionados={formulario.servicios}
          alternarServicio={acciones.alternarServicio}
        />
        <DocumentosPropiedad
          documentos={formulario.documentos}
          tituloDocumento={formulario.tituloDocumento}
          actualizarCampo={actualizarCampo}
          alAgregar={acciones.agregarDocumentos}
          alQuitar={acciones.quitarDocumento}
        />
      </div>
      <footer className="propiedad-modal__actions">
        <button
          className="propiedad-modal__cancel"
          type="button"
          disabled={guardando}
          onClick={alCancelar}
        >
          Cancelar
        </button>
        <Boton
          className="propiedad-modal__submit"
          type="submit"
          disabled={guardando}
          text={guardando ? "Guardando..." : textoGuardar}
        />
      </footer>
    </form>
  );
}
