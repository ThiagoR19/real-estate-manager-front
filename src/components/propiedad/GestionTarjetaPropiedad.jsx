import { useEffect, useState } from "react";
import { api } from "../../services/api.js";
import { mostrarAviso } from "../avisos/almacenAvisos.js";
import ConfirmarEliminacionModal from "../confirmarEliminacion/ConfirmarEliminacionModal.jsx";
import PropiedadModal from "./PropiedadModal.jsx";

export default function GestionTarjetaPropiedad({ accion, catalogos, alCerrar, alCambiar }) {
  const { tipo, propiedad } = accion;
  const id = propiedad?.id;

  const [formulario, setFormulario] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    if (tipo !== "editar") return;

    let activo = true;
    Promise.all([api.obtenerPropiedad(id), catalogos ?? api.catalogosPropiedades()])
      .then(([propiedadCompleta, opciones]) => {
        if (activo) setFormulario({ propiedad: propiedadCompleta, catalogos: opciones });
      })
      .catch((error) => {
        if (!activo) return;
        mostrarAviso({ tipo: "error", titulo: "No se pudo abrir la propiedad", mensaje: error.message });
        alCerrar();
      });
    return () => { activo = false; };
  }, [tipo, id, catalogos, alCerrar]);

  function guardar(guardada, errorArchivos) {
    alCerrar();
    alCambiar();
    if (errorArchivos) {
      mostrarAviso({ tipo: "advertencia", titulo: "Propiedad guardada con observaciones", mensaje: `La propiedad se guardó, pero hubo un problema con sus archivos: ${errorArchivos}` });
    } else {
      mostrarAviso({ tipo: "exito", titulo: "Propiedad guardada", mensaje: `${guardada.nombre} se guardó correctamente.` });
    }
  }

  async function eliminar() {
    if (eliminando) return;
    setEliminando(true);
    try {
      await api.eliminarPropiedad(id);
      alCambiar();
      mostrarAviso({ tipo: "exito", titulo: "Propiedad eliminada", mensaje: `${propiedad.nombre} se eliminó.` });
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo eliminar la propiedad", mensaje: error.message });
    } finally {
      alCerrar();
    }
  }

  if (tipo === "eliminar") {
    return (
      <ConfirmarEliminacionModal
        isOpen
        onClose={() => { if (!eliminando) alCerrar(); }}
        onConfirm={eliminar}
        title="¿Seguro que desea eliminar esta propiedad?"
      />
    );
  }

  if (tipo === "editar" && !formulario) return null;

  return (
    <PropiedadModal
      isOpen
      mode={tipo === "editar" ? "edit" : "create"}
      propiedad={formulario?.propiedad ?? null}
      catalogos={formulario?.catalogos ?? catalogos}
      onClose={alCerrar}
      onSubmit={guardar}
    />
  );
}
