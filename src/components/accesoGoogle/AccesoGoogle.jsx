import { useEffect, useRef, useState } from "react";
import { preinit } from "react-dom";
import { mostrarAviso } from "../avisos/almacenAvisos";
import { loginGoogleIcon } from "../../assets/icons";
import "./AccesoGoogle.css";

const SCRIPT_GOOGLE = "https://accounts.google.com/gsi/client";
const ESPERA_MAXIMA_MS = 15_000;
const idCliente = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const errorConfiguracion = mensajeDeConfiguracion(idCliente);

const manejadoresPorRuta = new Map();
let cargaGoogle;
let googleInicializado = false;

function mensajeDeConfiguracion(id) {
  if (!id) {
    return "Falta configurar VITE_GOOGLE_CLIENT_ID en el .env del frontend. Reiniciá Vite después de agregarla.";
  }
  if (!/^[^\s]+\.apps\.googleusercontent\.com$/.test(id)) {
    return "VITE_GOOGLE_CLIENT_ID debe ser el ID de cliente web (...apps.googleusercontent.com), no el secreto. Reiniciá Vite después de corregirlo.";
  }
  return "";
}

function cargarGoogle() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (cargaGoogle) return cargaGoogle;

  cargaGoogle = new Promise((resolve, reject) => {
    const temporizador = setTimeout(() => {
      cargaGoogle = null;
      reject(new Error("No se pudo cargar Google"));
    }, ESPERA_MAXIMA_MS);

    window.onGoogleLibraryLoad = () => {
      clearTimeout(temporizador);
      resolve();
    };
    preinit(SCRIPT_GOOGLE, { as: "script" });
  });

  return cargaGoogle;
}

function inicializarGoogle() {
  const apiGoogle = window.google.accounts.id;
  if (googleInicializado) return apiGoogle;

  apiGoogle.initialize({
    client_id: idCliente,
    callback: ({ credential }) => manejadoresPorRuta.get(window.location.pathname)?.(credential),
  });
  googleInicializado = true;
  return apiGoogle;
}

function escalaParaCubrir(capa) {
  const { offsetWidth: anchoCapa, offsetHeight: altoCapa, parentElement: contenedor } = capa;
  if (!anchoCapa || !altoCapa || !contenedor) return null;

  return {
    "--google-escala-x": contenedor.offsetWidth / anchoCapa,
    "--google-escala-y": contenedor.offsetHeight / altoCapa,
  };
}

export default function AccesoGoogle({ texto, className = "", onCredential, onError, modo }) {
  const capaGoogle = useRef(null);
  const manejadores = useRef({ onCredential, onError });
  const [falloCarga, setFalloCarga] = useState(false);
  const [escala, setEscala] = useState(null);
  const disponible = !errorConfiguracion && !falloCarga;

  useEffect(() => {
    manejadores.current = { onCredential, onError };
  }, [onCredential, onError]);

  useEffect(() => {
    if (errorConfiguracion) return;

    const recibirCredencial = (credential) => manejadores.current.onCredential?.(credential);
    manejadoresPorRuta.set(modo, recibirCredencial);
    let activo = true;
    let observador;

    async function montarBotonGoogle() {
      try {
        await cargarGoogle();
        const capa = capaGoogle.current;
        if (!activo || !capa) return;

        const apiGoogle = inicializarGoogle();
        apiGoogle.renderButton(capa, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          width: 400,
        });

        observador = new ResizeObserver(() => setEscala(escalaParaCubrir(capa)));
        observador.observe(capa.parentElement);
        observador.observe(capa);
      } catch (error) {
        if (!activo) return;

        setFalloCarga(true);
        manejadores.current.onError?.(error.message);
        mostrarAviso({
          tipo: "error",
          titulo: "No se pudo cargar Google",
          mensaje: error.message || "Revisá la conexión y volvé a intentar.",
        });
      }
    }

    montarBotonGoogle();

    return () => {
      activo = false;
      observador?.disconnect();
      if (manejadoresPorRuta.get(modo) === recibirCredencial) {
        manejadoresPorRuta.delete(modo);
      }
    };
  }, [modo]);

  return (
    <div className={`AccesoGoogle ${className}`}>
      {texto && (
        <div className="AccesoGoogle__separador">
          <span>{texto}</span>
        </div>
      )}
      <div className="AccesoGoogle__contenedor">
        <button
          className="AccesoGoogle__boton"
          type="button"
          disabled={!disponible}
          tabIndex={-1}
          aria-hidden={disponible}
        >
          <span className="AccesoGoogle__icono">
            <img src={loginGoogleIcon} alt="" />
          </span>
          Google
        </button>
        {disponible && <div className="AccesoGoogle__capaGoogle" ref={capaGoogle} style={escala ?? undefined} />}
      </div>
      {!disponible && (
        <p className="AccesoGoogle__noDisponible">
          {errorConfiguracion || "No se pudo cargar Google. Revisá la conexión y el Client ID configurado."}
        </p>
      )}
    </div>
  );
}
