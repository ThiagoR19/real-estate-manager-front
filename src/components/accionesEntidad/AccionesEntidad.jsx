import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { linkIcon, penIcon, trashCanIcon } from "../../assets/icons";
import "./AccionesEntidad.css";

const anchoMenu = 176;

export default function AccionesEntidad({ entidad, nombre, onEdit, onDelete, onGenerateActivation, className = "", variant = "table" }) {
  const [posicion, setPosicion] = useState(null);
  const botonRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();
  const abierto = posicion !== null;

  const acciones = [
    { texto: `Editar ${entidad}`, icono: penIcon, ejecutar: onEdit }, ...(onGenerateActivation ? [{ texto: "Generar enlace", icono: linkIcon, ejecutar: onGenerateActivation }] : []),
    { texto: `Eliminar ${entidad}`, icono: trashCanIcon, ejecutar: onDelete },
  ];

  useEffect(() => {
    if (!abierto) return undefined;

    function cerrarSiEsExterno(event) {
      const clickEnBoton = botonRef.current?.contains(event.target);
      const clickEnMenu = menuRef.current?.contains(event.target);
      if (!clickEnBoton && !clickEnMenu) setPosicion(null);
    }

    function cerrar() {
      setPosicion(null);
    }

    function cerrarConEscape(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setPosicion(null);
      botonRef.current?.focus({ preventScroll: true });
    }

    document.addEventListener("pointerdown", cerrarSiEsExterno);
    document.addEventListener("focusin", cerrarSiEsExterno);
    document.addEventListener("keydown", cerrarConEscape);
    document.addEventListener("scroll", cerrar, true);
    window.addEventListener("resize", cerrar);

    return () => {
      document.removeEventListener("pointerdown", cerrarSiEsExterno);
      document.removeEventListener("focusin", cerrarSiEsExterno);
      document.removeEventListener("keydown", cerrarConEscape);
      document.removeEventListener("scroll", cerrar, true);
      window.removeEventListener("resize", cerrar);
    };
  }, [abierto]);

  function alternarMenu() {
    if (abierto) {
      setPosicion(null);
      return;
    }

    const rect = botonRef.current.getBoundingClientRect();
    const abrirArriba = window.innerHeight - rect.bottom < 70;

    setPosicion({
      arriba: abrirArriba,
      x: Math.max(8, Math.min(rect.right - anchoMenu, window.innerWidth - anchoMenu - 8)),
      y: abrirArriba ? window.innerHeight - rect.top + 5 : rect.bottom + 5,
    });
  }

  function ejecutarAccion(ejecutar) {
    setPosicion(null);
    botonRef.current?.focus({ preventScroll: true });
    ejecutar();
  }

  return (
    <div
      className={`acciones-entidad acciones-entidad--${variant} ${className}`.trim()}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        ref={botonRef}
        className="acciones-entidad__trigger"
        type="button"
        aria-label={`Acciones de ${entidad}: ${nombre}`}
        aria-expanded={abierto}
        aria-controls={abierto ? menuId : undefined}
        onClick={alternarMenu}
      >
        <span className="acciones-entidad__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
      {abierto &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            className={`acciones-entidad__menu${posicion.arriba ? " acciones-entidad__menu--arriba" : ""}`}
            role="group"
            aria-label={`Acciones de ${entidad}: ${nombre}`}
            style={{ "--acciones-menu-x": `${posicion.x}px`, "--acciones-menu-y": `${posicion.y}px` }}
            onClick={(event) => event.stopPropagation()}
          >
            {acciones.map(({ texto, icono, ejecutar: accion }) => (
              <button key={texto} type="button" onClick={() => ejecutarAccion(accion)}>
                <img src={icono} alt="" aria-hidden="true" />
                {texto}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
