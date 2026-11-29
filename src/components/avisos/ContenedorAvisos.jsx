import { useSyncExternalStore } from "react";
import Aviso from "./Aviso";
import { leerAvisos, quitarAviso, registrarContenedorAvisos, suscribirAvisos } from "./almacenAvisos";
import "./Aviso.css";

export default function ContenedorAvisos() {
  const avisos = useSyncExternalStore(suscribirAvisos, leerAvisos);

  return (
    <section id="contenedor-avisos" ref={registrarContenedorAvisos} className="ContenedorAvisos" aria-label="Notificaciones" aria-live="polite">
      {avisos.map(({ id, ...aviso }) => (
        <Aviso key={id} {...aviso} onFin={() => quitarAviso(id)} />
      ))}
    </section>
  );
}
