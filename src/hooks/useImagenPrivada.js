import { useEffect, useState } from "react";
import { assetUrl, obtenerArchivo, obtenerSesion } from "../utils/index.js";

export default function useImagenPrivada(ruta) {
  const token = obtenerSesion()?.token;
  const [imagen, setImagen] = useState(null);

  useEffect(() => {
    if (!token || !/^\/api\/(?:perfil\/foto|reportes\/imagenes)\/[^/?#\\]+$/.test(ruta ?? "")) return;

    let activa = true;
    let src;

    obtenerArchivo(assetUrl(ruta))
      .then((archivo) => {
        if (!activa) return;
        src = URL.createObjectURL(archivo);
        setImagen({ ruta, token, src });
      })
      .catch(() => {
        if (activa) setImagen(null);
      });

    return () => {
      activa = false;
      if (src) URL.revokeObjectURL(src);
    };
  }, [ruta, token]);

  return imagen?.ruta === ruta && imagen?.token === token ? imagen?.src : undefined;
}
