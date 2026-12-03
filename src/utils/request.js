import axios from "axios";
import { navigate } from "wouter/use-browser-location";
import { limpiarSesion, obtenerSesion } from "./sesion.js";

export const apiBase = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
export const http = axios.create({ baseURL: apiBase });

export async function request(path, { method = "GET", body, auth = true, redirigirSinSesion = true } = {}) {
  const token = auth ? obtenerSesion()?.token : undefined;
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let response;
  try {
    response = await http.request({ url: path, method, data: body, headers });
  } catch (error) {
    const status = error.response?.status;
    if (status === 401 && auth && redirigirSinSesion && obtenerSesion()?.token === token) {
      limpiarSesion();
      navigate("/login", { replace: true });
    }
    if (error instanceof Error && !axios.isAxiosError(error)) throw error;
    const mensajePorDefecto = status ? `Error HTTP ${status}` : "No se pudo conectar con el servidor.";
    throw new Error(error.response?.data?.error || mensajePorDefecto, { cause: error },);
  }

  const result = response.data;
  if (result.status !== "success") {
    throw new Error(mensajeDeError(result.error, "La API devolvió una respuesta inválida."));
  }
  return result;
}

function mensajeDeError(errorApi, mensajePorDefecto) {
  const detalles = errorApi?.detalles?.map(({ campo, problema }) => `${campo}: ${problema}`).join("; ");
  return detalles || errorApi?.mensaje || mensajePorDefecto;
}
