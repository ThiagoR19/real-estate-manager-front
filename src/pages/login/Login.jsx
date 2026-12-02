import { guardarSesion } from "../../utils/index.js";
import { useCallback, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Skeleton, PanelImagen, CampoTexto, BotonPrincipal, TextoLegal, AccesoGoogle, mostrarAviso } from "../../components";
import { inicioDelRol } from "../../layouts/navegacion.js";
import { loginMailIcon, loginLockIcon } from "../../assets/icons";
import { api } from "../../services/api.js";

import "./Login.css";

export default function Login() {
  const [, setLocation] = useLocation();
  const [submitState, setSubmitState] = useState("inactivo");

  const [googleCredential, setGoogleCredential] = useState("");
  const [cuentasGoogle, setCuentasGoogle] = useState([]);
  const [cuentasPassword, setCuentasPassword] = useState([]);
  const [credenciales, setCredenciales] = useState({ usuario: "", password: "" });

  const [fromRegister] = useState(() => window.history.state?.fromRegister === true);

  useEffect(() => {
    if (fromRegister) window.history.replaceState(null, "");
  }, [fromRegister]);

  function cambiarCredencial(campo, valor) {
    setCredenciales((actuales) => ({
      ...actuales,
      [campo]: valor,
    }));
  }

  const enviarFormulario = async (e) => {
    e.preventDefault();
    setSubmitState("enviando");
    setCuentasPassword([]);
    try {
      const session = await api.login(credenciales.usuario.trim(), credenciales.password);
      if (session.cuentas) {
        setCuentasPassword(session.cuentas);
        setSubmitState("inactivo");
        return;
      }
      guardarSesion(session);
      setSubmitState("listo");
      setLocation(inicioDelRol(Number(session.usuario?.rol)), { replace: true });
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo iniciar sesión", mensaje: error.message });
      setSubmitState("inactivo");
    }
  };

  const completarLoginConIdUsuario = async (idUsuario) => {
    setSubmitState("enviando");
    try {
      const session = await api.login(credenciales.usuario.trim(), credenciales.password, idUsuario);
      guardarSesion(session);
      setLocation(inicioDelRol(Number(session.usuario?.rol)), { replace: true });
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo iniciar sesión", mensaje: error.message });
      setSubmitState("inactivo");
    }
  };

  const completarGoogle = useCallback(async (credential, idUsuario) => {
    try {
      const result = await api.loginGoogle(credential, idUsuario);
      if (result.cuentas) {
        setGoogleCredential(credential);
        setCuentasGoogle(result.cuentas);
        return;
      }
      guardarSesion(result);
      setLocation(inicioDelRol(Number(result.usuario?.rol)), { replace: true });
    } catch (error) {
      mostrarAviso({ tipo: "error", titulo: "No se pudo iniciar sesión con Google", mensaje: error.message });
    }
  }, [setLocation]);

  return (
    <Skeleton variant="content" as="main" className="login">
      <PanelImagen conMarca className={`login__hero ${fromRegister ? "Skeleton-no" : ""}`} />
      <section className="login__panel">
        <form className="login__form" onSubmit={enviarFormulario}>
          <header className="login__header">
            <h1 className="login__title">Bienvenido de nuevo</h1>
            <p className="login__subtitle">Ingresa tus datos para continuar</p>
          </header>

          <CampoTexto
            id="email"
            label="Usuario"
            tipo="text"
            placeholder="Tu usuario"
            icono={loginMailIcon}
            autoComplete="username"
            required
            className="login__field"
            valor={credenciales.usuario}
            alCambiar={(valor) => cambiarCredencial("usuario", valor)}
          />

          <CampoTexto
            id="password"
            label="Contraseña"
            tipo="password"
            placeholder="Ingresa tu contraseña"
            icono={loginLockIcon}
            autoComplete="current-password"
            required
            conOjo
            className="login__field Login-pass"
            valor={credenciales.password}
            alCambiar={(valor) => cambiarCredencial("password", valor)}
          />

          <BotonPrincipal
            texto="Ingresar"
            textoEnviando="Ingresando"
            estado={submitState}
            className="login__submit"
          />

        </form>

        {cuentasPassword.length > 0 &&
          <div className="login__organizaciones">
            <p>Elegí la inmobiliaria para continuar:</p>
            {cuentasPassword.map((cuenta) => <button key={cuenta.idUsuario} type="button"
              onClick={() => completarLoginConIdUsuario(cuenta.idUsuario)} disabled={submitState === "enviando"}>{cuenta.inmobiliaria}</button>)}
          </div>}

        <AccesoGoogle texto="o continúa con" modo="/login" onCredential={completarGoogle} className="login__google" />
        {cuentasGoogle.length > 0 && <div className="login__organizaciones">
          <p>Elegí la inmobiliaria para continuar:</p>
          {cuentasGoogle.map((cuenta) => <button key={cuenta.idUsuario} type="button"
            onClick={() => completarGoogle(googleCredential, cuenta.idUsuario)}>{cuenta.inmobiliaria}</button>)}
        </div>}

        <div className="login__footer">
          <TextoLegal className="login__terminos" />
          <p className="login__register">
            ¿No tienes una cuenta? Solicitá un enlace de invitación a la inmobiliaria.
          </p>
        </div>
      </section>
    </Skeleton>
  );
}
