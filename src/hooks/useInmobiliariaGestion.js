import { useEffect, useState, useSyncExternalStore } from "react";
import { perfil } from "../services/perfil.js";
import { PERSONAL } from "../utils/roles.js";
import { obtenerSesion } from "../utils/sesion.js";

function obtenerToken() {
  return obtenerSesion()?.token ?? null;
}

function suscribirSesion(alCambiar) {
  window.addEventListener("session-updated", alCambiar);
  window.addEventListener("storage", alCambiar);
  return () => {
    window.removeEventListener("session-updated", alCambiar);
    window.removeEventListener("storage", alCambiar);
  };
}

function vencimientoDelToken(token) {
  try {
    const carga = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(carga));
    return Number.isFinite(exp) ? exp * 1000 : null;
  } catch {
    return null;
  }
}

export default function useInmobiliariaGestion() {
  const token = useSyncExternalStore(suscribirSesion, obtenerToken, () => null);
  const [validacion, setValidacion] = useState(null);

  useEffect(() => {
    if (!token) return;

    let ultimaConsulta = 0;
    let vencimiento;

    function validar() {
      const idConsulta = ++ultimaConsulta;
      if (obtenerToken() !== token) return;

      perfil({ redirigirSinSesion: false }).then((usuario) => {
        if (idConsulta !== ultimaConsulta || obtenerToken() !== token) return;
        window.clearTimeout(vencimiento);
        const idInmobiliaria = Number(usuario.idInmobiliaria);
        const expira = vencimientoDelToken(token);
        const restante = expira === null ? null : expira - Date.now();
        if (!PERSONAL.includes(Number(usuario.idRol)) || !idInmobiliaria || (restante !== null && restante <= 0)) {
          setValidacion(null);
          return;
        }
        setValidacion({ token, idInmobiliaria });
        if (restante !== null) {
          vencimiento = window.setTimeout(() => setValidacion(null), restante);
        }
      }).catch(() => {
        if (idConsulta !== ultimaConsulta || obtenerToken() !== token) return;
        window.clearTimeout(vencimiento);
        setValidacion(null);
      });
    }

    validar();
    window.addEventListener("focus", validar);
    return () => {
      ultimaConsulta += 1;
      window.clearTimeout(vencimiento);
      window.removeEventListener("focus", validar);
    };
  }, [token]);

  return validacion?.token === token ? validacion.idInmobiliaria : null;
}
