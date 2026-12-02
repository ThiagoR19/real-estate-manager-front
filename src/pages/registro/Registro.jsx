import { Skeleton, Marca, PanelImagen, CampoTexto, BotonPrincipal, TextoLegal, AccesoGoogle, mostrarAviso } from "../../components";
import { limpiarBorradorRegistro, obtenerBorradorRegistro, guardarSesion } from "../../utils/index.js";
import { loginMailIcon, loginLockIcon } from "../../assets/icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { api } from "../../services/api.js";
import Login from "../login/Login";

import "./Registro.css";

export default function Registro() {
  const panelRef = useRef(null);
  const marcaRef = useRef(null);

  const [saliendo, setSaliendo] = useState(false);
  const [variablesSalida, setVariablesSalida] = useState({});
  const [error, setError] = useState("");
  const [status, setStatus] = useState("inactivo");
  const [formulario, setFormulario] = useState({ usuario: "", password: "", confirmacion: "" });
  const tokenVerificacion = obtenerBorradorRegistro()?.verificacion;
  const [, setLocation] = useLocation();


  useEffect(() => {
    if (!saliendo) return;

    const duracion = Number(getComputedStyle(panelRef.current).getPropertyValue("--duracion-salida-ms"));
    const temporizador = setTimeout(() => {
      setLocation("/login", { state: { fromRegister: true } });
    }, duracion);

    return () => clearTimeout(temporizador);
  }, [saliendo, setLocation]);

  function cambiarCampo(campo, valor) {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  }

  const enviarFormulario = async (e) => {
    e.preventDefault();
    if (!tokenVerificacion) return;
    const { password, confirmacion } = formulario;
    const usuario = formulario.usuario.trim();
    if (password !== confirmacion) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setError("");
    setStatus("enviando");
    try {
      const session = await api.registrar({ verificacion: tokenVerificacion, usuario, password });
      guardarSesion(session);
      limpiarBorradorRegistro();
      setLocation("/perfil");
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo crear la cuenta", mensaje: error.message });
      setStatus("inactivo");
    }
  };

  const registrarConGoogle = useCallback(async (credential) => {
    if (!tokenVerificacion) return;
    setError("");
    setStatus("enviando");
    try {
      const session = await api.registrarGoogle(tokenVerificacion, credential);
      guardarSesion(session);
      limpiarBorradorRegistro();
      setLocation("/perfil");
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo crear la cuenta con Google", mensaje: error.message });
      setStatus("inactivo");
    }
  }, [tokenVerificacion, setLocation]);

  const irALogin = (e) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    e.preventDefault();
    if (saliendo) return;

    const panel = panelRef.current;
    const marca = marcaRef.current.getBoundingClientRect();
    const esMobile = window.matchMedia("(max-width: 768px)").matches;


    const destinoX = esMobile ? 12 : Math.min(Math.max(24, window.innerWidth * 0.038), 58);
    const destinoY = esMobile ? 14 : Math.min(Math.max(20, window.innerHeight * 0.043), 27);

    setVariablesSalida({
      "--salida": `${esMobile ? panel.offsetLeft + panel.offsetWidth : panel.offsetWidth}px`,
      "--marca-dx": `${destinoX - marca.left}px`,
      "--marca-dy": `${destinoY - marca.top}px`,
    });
    setSaliendo(true);
  };

  return (
    <>
      <Skeleton
        variant="content"
        as="main"
        className={`Registro ${saliendo ? "Registro--saliendo" : ""}`}
        style={variablesSalida}
      >
        <section className="Registro__panel" ref={panelRef}>
          <Marca oscura className="Registro__marca" ref={marcaRef} />

          <form className="Registro__formulario" onSubmit={enviarFormulario}>
            <header className="Registro__encabezado">
              <h1 className="Registro__titulo">Crear tu cuenta</h1>
              <p className="Registro__subtitulo">
                Elegí tu nombre de usuario y contraseña para activar tu cuenta.
              </p>
            </header>

            {tokenVerificacion ? <div className="Registro__campos">
              <CampoTexto
                id="registro-usuario"
                label="Nombre de usuario"
                placeholder="Elegí un nombre de usuario"
                icono={loginMailIcon}
                autoComplete="username"
                required
                className="Registro__campo-email"
                valor={formulario.usuario}
                alCambiar={(valor) => cambiarCampo("usuario", valor)}
              />

              <CampoTexto
                id="registro-password"
                label="Contraseña"
                tipo="password"
                placeholder="Ingresa tu contraseña"
                icono={loginLockIcon}
                autoComplete="new-password"
                required
                minLength={8}
                conOjo
                valor={formulario.password}
                alCambiar={(valor) => cambiarCampo("password", valor)}
              ><small>Al menos 8 caracteres, con mayúscula, minúscula y número.</small></CampoTexto>

              <CampoTexto
                id="registro-confirmar"
                label="Confirmar contraseña"
                tipo="password"
                placeholder="Repite tu contraseña"
                icono={loginLockIcon}
                autoComplete="new-password"
                required
                minLength={8}
                conOjo
                valor={formulario.confirmacion}
                alCambiar={(valor) => cambiarCampo("confirmacion", valor)}
              />
            </div> : <p className="Registro__error">Para crear tu cuenta, abrí el enlace de invitación y verificá tu DNI.</p>}

            {error && <p className="Registro__error" role="alert">{error}</p>}
            {tokenVerificacion && <BotonPrincipal texto="Crear cuenta" textoEnviando="Creando cuenta" estado={status} className="Registro__boton" />}
          </form>

          {tokenVerificacion && <AccesoGoogle texto="o regístrate con" modo="/registro" onCredential={registrarConGoogle} />}

          <footer className="Registro__pie">
            <TextoLegal className="Registro__legal" />

            <p className="Registro__cuenta">¿Ya tienes una cuenta?{" "}
              <Link href="/login" onClick={irALogin} className="Registro__cuenta-link">
                Inicia sesión
              </Link>
            </p>
          </footer>
        </section>

        <PanelImagen className="Registro__imagen" />
      </Skeleton>

      {saliendo && (
        <Skeleton variant="content" className="Registro__login-previo" cargando aria-hidden="true" inert>
          <Login />
        </Skeleton>
      )}
    </>
  );
}
