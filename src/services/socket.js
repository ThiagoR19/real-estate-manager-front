import { io } from "socket.io-client";
<<<<<<< HEAD
import { obtenerSesion } from "../utils/sesion.js";
import { apiBase } from "../utils/request.js";
=======
import { apiBase } from "../utils/request.js";
import { obtenerSesion } from "../utils/sesion.js";
>>>>>>> 62c80cface8c543e82b95f506429064859c5d2b8

const servidor = /^https?:\/\//.test(apiBase) ? new URL(apiBase).origin : undefined;
let socket = null;
let tokenActual = null;

export function obtenerSocket() {
  const token = obtenerSesion()?.token;
  if (!token) {
    cerrarSocket();
    return null;
  }
  if (socket && tokenActual === token) return socket;

  cerrarSocket();
  tokenActual = token;
  socket = io(servidor, { auth: { token }, transports: ["websocket", "polling"] });
  socket.on("connect_error", (error) => {
    const codigo = error?.data?.codigo;
    if (codigo === "TOKEN_INVALIDO" || codigo === "TOKEN_FALTANTE") cerrarSocket();
  });
  return socket;
}

export function cerrarSocket() {
  socket?.disconnect();
  socket = null;
  tokenActual = null;
}

window.addEventListener("session-updated", () => {
  if (socket && obtenerSesion()?.token !== tokenActual) cerrarSocket();
});
