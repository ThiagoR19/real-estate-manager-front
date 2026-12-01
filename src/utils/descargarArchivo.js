import { http } from "./request.js";
import { limpiarSesion, obtenerSesion } from "./sesion.js";

async function mensajeDeError(error) {
  let payload = error.response?.data;
  if (payload instanceof Blob) {
    try {
      payload = JSON.parse(await payload.text());
    } catch {
      payload = null;
    }
  }
  return payload?.error?.mensaje;
}

export async function obtenerArchivo(ruta, { signal } = {}) {
  try {
    const { data } = await http.get(ruta, {
      headers: { Authorization: `Bearer ${obtenerSesion()?.token || ""}` },
      responseType: "blob",
      signal,
    });
    return data;
  } catch (error) {
    if (signal?.aborted) throw error;
    const status = error.response?.status;
    if (status === 401) {
      limpiarSesion();
      window.location.assign("/login");
    }
    throw new Error(
      (await mensajeDeError(error)) ||
        (status ? `Error HTTP ${status}` : "No se pudo conectar con el servidor."),
      { cause: error },
    );
  }
}

let pedirDescarga = null;

export function registrarDescargador(descargador) {
  pedirDescarga = descargador;
}

export function descargarBlob(archivo, nombre) {
  pedirDescarga?.({ url: URL.createObjectURL(archivo), nombre });
}

export async function descargarArchivo(ruta, nombre) {
  descargarBlob(await obtenerArchivo(ruta), nombre);
}
