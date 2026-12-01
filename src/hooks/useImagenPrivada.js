import { useEffect, useState } from "react";
import { assetUrl, obtenerArchivo, obtenerSesion } from "../utils/index.js";

export default function useImagenPrivada(ruta) {
  const token = obtenerSesion()?.token;
  const [imagen, setImagen] = useState(null);

  useEffect(() => {
    if (!token || !/^\/api\/(?:perfil\/foto|reportes\/imagenes)\/[^/?#\\]+$/.test(ruta ?? "")) return;

    const controller = new AbortController();
    let src;

    obtenerArchivo(assetUrl(ruta), { signal: controller.signal })
      .then((archivo) => {
        if (controller.signal.aborted) return;
        src = URL.createObjectURL(archivo);
        setImagen({ ruta, token, src });
      })
      .catch(() => {
        if (!controller.signal.aborted) setImagen(null);
      });

    return () => {
      controller.abort();
      if (src) URL.revokeObjectURL(src);
    };
  }, [ruta, token]);

  return imagen?.ruta === ruta && imagen?.token === token ? imagen?.src : undefined;
}
