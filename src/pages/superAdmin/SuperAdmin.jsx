import { PildoraResumen, Boton, ConfirmarEliminacionModal, mostrarAviso } from "../../components";
import { angleDownIcon, building, editSuper, plusIcon } from "../../assets/icons";
import CargaAlFinal from "../../components/paginacion/CargaAlFinal.jsx";
import useListadoInfinito from "../../hooks/useListadoInfinito.js";
import MiembrosInmobiliaria from "./MiembrosInmobiliaria.jsx";
import InmobiliariaModal from "./InmobiliariaModal";
import { assetUrl } from "../../utils/assetUrl.js";
import { useCallback, useState } from "react";
import initials from "../../utils/initials";
import { api } from "../../services/api";
import "./SuperAdmin.css";

function enlaceActivacion(activacion) {
  if (activacion?.enlace) return activacion.enlace;
  return activacion?.codigo ? `${window.location.origin}/activar?codigo=${encodeURIComponent(activacion.codigo)}` : "";
}

export default function SuperAdmin() {
  const [version, setVersion] = useState(0);
  const [versionMiembros, setVersionMiembros] = useState({});
  const listado = useListadoInfinito(api.inmobiliarias, { version });
  const inmobiliarias = listado.datos;
  const mensaje = listado.error;
  const [expanded, setExpanded] = useState({});
  const [modal, setModal] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const recargarInmobiliarias = useCallback(() => setVersion((actual) => actual + 1), []);
  const recargarMiembros = useCallback((idInmobiliaria) => {
    setVersionMiembros((actuales) => ({ ...actuales, [idInmobiliaria]: (actuales[idInmobiliaria] ?? 0) + 1 }));
  }, []);
  const reintentar = listado.reintentar;

  async function crearInmobiliaria(nombre) {
    try {
      await api.crearInmobiliaria({ nombre });
      setModal(null);
      mostrarAviso({ tipo: "exito", titulo: "Inmobiliaria creada" });
      recargarInmobiliarias();
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo completar la acción", mensaje: error.message });
    }
  }

  async function editarInmobiliaria(inmobiliaria, nombre) {
    if (nombre === inmobiliaria.nombre) {
      setModal(null);
      return;
    }
    try {
      await api.renombrarInmobiliaria(inmobiliaria.id, nombre);
      setModal(null);
      mostrarAviso({ tipo: "exito", titulo: "Inmobiliaria actualizada" });
      recargarInmobiliarias();
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo completar la acción", mensaje: error.message });
    }
  }

  async function agregarAdmin(inmobiliaria, datos) {
    setEnviando(true);
    try {
      const admin = await api.crearAdministrador({ ...datos, idInmobiliaria: inmobiliaria.id });
      setModal({
        mode: "invitacion",
        inmobiliaria,
        invitacion: {
          enlace: enlaceActivacion(admin.activacion),
          expiraEn: admin.activacion?.expiraEn,
          persona: `${datos.nombre} ${datos.apellido}`,
        },
      });
      mostrarAviso({ tipo: "exito", titulo: "Invitación creada", mensaje: "Copiá el enlace y compartilo con el administrador." });
      recargarMiembros(inmobiliaria.id);
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo crear la invitación", mensaje: error.message });
    } finally {
      setEnviando(false);
    }
  }

  async function generarEnlaceAdmin(inmobiliaria, persona) {
    try {
      const activacion = await api.generarEnlaceAdministrador(persona.id);
      setModal({
        mode: "invitacion",
        inmobiliaria,
        invitacion: {
          titulo: "Enlace generado",
          enlace: enlaceActivacion(activacion),
          expiraEn: activacion?.expiraEn,
          persona: `${persona.nombre} ${persona.apellido}`,
        },
      });
      mostrarAviso({
        tipo: "info",
        titulo: "Enlace de activación generado",
        mensaje: "Compartilo con el administrador para que cree su cuenta.",
      });
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo generar el enlace", mensaje: error.message });
    }
  }

  function eliminarPersona(persona) {
    setAEliminar(persona);
  }

  function eliminarInmobiliaria(inmobiliaria) {
    setModal(null);
    setAEliminar({ ...inmobiliaria, tipo: "inmobiliaria" });
  }

  async function confirmarEliminar() {
    const elemento = aEliminar;
    setAEliminar(null);
    try {
      if (elemento.tipo === "inmobiliaria") {
        await api.eliminarInmobiliaria(elemento.id);
        setModal(null);
        mostrarAviso({ tipo: "exito", titulo: `Inmobiliaria ${elemento.nombre} eliminada` });
        recargarInmobiliarias();
        return;
      }

      if (elemento.tipo === "admin") {
        await api.eliminarAdministrador(elemento.id);
      } else {
        await api.eliminarAgente(elemento.id);
      }
      const nombre = `${elemento.nombre} ${elemento.apellido}`;
      setModal(null);
      mostrarAviso({ tipo: "exito", titulo: `${elemento.rol} ${nombre} eliminado` });
      recargarMiembros(elemento.idInmobiliaria);
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo completar la acción", mensaje: error.message });
    }
  }

  function tituloConfirmacion() {
    if (!aEliminar) return "";
    if (aEliminar.tipo === "inmobiliaria") {
      return `¿Seguro que desea eliminar la inmobiliaria ${aEliminar.nombre}? Se borrarán todos sus datos.`;
    }
    return `¿Seguro que desea eliminar a ${aEliminar.nombre} ${aEliminar.apellido}?`;
  }

  async function cambiarRol(persona, rol) {
    if (rol === persona.rol) return;
    try {
      if (persona.tipo === "agente") {
        await api.agenteAAdministrador(persona.id);
      } else {
        await api.administradorAAgente(persona.id);
      }
      const nombre = `${persona.nombre} ${persona.apellido}`;
      setModal(null);
      mostrarAviso({ tipo: "exito", titulo: `${nombre} ahora es ${rol}` });
      recargarMiembros(persona.idInmobiliaria);
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo completar la acción", mensaje: error.message });
    }
  }

  function guardarModal(valor) {
    if (modal.mode === "admin") agregarAdmin(modal.inmobiliaria, valor);
    else if (modal.mode === "edit") editarInmobiliaria(modal.inmobiliaria, valor);
    else crearInmobiliaria(valor);
  }



  return (
    <main id="super-admin">
      <aside className="super-admin__sidebar">
        <div className="super-admin__side-item is-active">
          <img src={building} alt="" />
          Inmobiliarias
        </div>
      </aside>
      <section className="super-admin__workspace">
        <div className="super-admin__topbar">
          <header className="super-admin__hero">
            <h1>Gestión de inmobiliarias</h1>
            <p>Administra la creación de inmobiliarias, a sus usuarios, etc.</p>
          </header>
          <div className="super-admin__actions">
            <PildoraResumen
              icon={building}
              label="Inmobiliarias activas"
              value={listado.total ?? "—"}
              tone="success"
            />
            <Boton
              className="super-admin__new"
              icon={plusIcon}
              text="Nueva inmobiliaria"
              onClick={() => setModal({ mode: "create" })}
            />
          </div>
        </div>
        <section className="super-admin__inmobiliaria-list" aria-label="Inmobiliarias registradas">
          {mensaje && (
            <p className="super-admin__no-admins">
              {mensaje}{" "}
              <button className="super-admin__retry" type="button" onClick={reintentar}>
                Reintentar
              </button>
            </p>
          )}
          {!listado.cargando && !listado.hayMas && !mensaje && !inmobiliarias.length && (
            <p className="super-admin__no-admins">Todavía no hay inmobiliarias registradas.</p>
          )}
          {inmobiliarias.map((inmobiliaria) => {
            const abierta = Boolean(expanded[inmobiliaria.id]);
            let contenidoLogo;
            if (inmobiliaria.imagenLogo) {
              contenidoLogo = <img src={assetUrl(`/uploads/logos/${inmobiliaria.imagenLogo}`)} alt="" />;
            } else {
              contenidoLogo = initials(inmobiliaria.nombre);
            }

            return (
              <article className={`super-admin__inmobiliaria${abierta ? " is-expanded" : ""}`} key={inmobiliaria.id}>
                <header>
                  <span className="super-admin__inmobiliaria-logo" aria-hidden="true">
                    {contenidoLogo}
                  </span>
                  <h2>{inmobiliaria.nombre}</h2>
                  <div className="super-admin__inmobiliaria-controls">
                    <button
                      className="super-admin__add-admin"
                      type="button"
                      onClick={() => setModal({ mode: "admin", inmobiliaria })}
                    >
                      <span className="material-symbols-outlined">
                        add
                      </span>
                      Añadir admin
                    </button>
                    <button
                      className="super-admin__edit"
                      type="button"
                      onClick={() => setModal({ mode: "edit", inmobiliaria })}
                      aria-label={`Editar ${inmobiliaria.nombre}`}
                    >
                      <img src={editSuper} alt="" />
                    </button>
                    <button
                      className="super-admin__expand"
                      type="button"
                      onClick={() => setExpanded((current) => ({ ...current, [inmobiliaria.id]: !current[inmobiliaria.id] }))}
                      aria-label={`${abierta ? "Contraer" : "Expandir"} ${inmobiliaria.nombre}`}
                      aria-expanded={abierta}
                    >
                      <img src={angleDownIcon} alt="" aria-hidden="true" />
                    </button>
                  </div>
                </header>
                {abierta && (
                  <MiembrosInmobiliaria
                    inmobiliaria={inmobiliaria}
                    version={`${version}-${versionMiembros[inmobiliaria.id] ?? 0}`}
                    alEliminar={eliminarPersona}
                    alCambiarRol={cambiarRol}
                    alGenerarEnlace={generarEnlaceAdmin}
                  />
                )}
              </article>
            );
          })}
          {listado.cargando && <p className="super-admin__no-admins" role="status">Cargando inmobiliarias...</p>}
          <CargaAlFinal activa={listado.hayMas && !listado.cargando && !mensaje} alLlegar={listado.cargarMas} />
        </section>
      </section>
      {modal && (
        <InmobiliariaModal
          key={`${modal.mode}-${modal.inmobiliaria?.id || "new"}`}
          mode={modal.mode}
          inmobiliaria={modal.inmobiliaria && { ...modal.inmobiliaria, name: modal.inmobiliaria.nombre }}
          invitacion={modal.invitacion}
          enviando={enviando}
          onClose={() => setModal(null)}
          onSubmit={guardarModal}
          onDelete={modal.mode === "edit" ? () => eliminarInmobiliaria(modal.inmobiliaria) : undefined}
        />
      )}
      <ConfirmarEliminacionModal
        isOpen={Boolean(aEliminar)}
        title={tituloConfirmacion()}
        onClose={() => setAEliminar(null)}
        onConfirm={confirmarEliminar}
      />
    </main>
  );
}
