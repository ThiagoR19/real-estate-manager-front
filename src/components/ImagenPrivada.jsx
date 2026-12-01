import { useState } from "react";
import useImagenPrivada from "../hooks/useImagenPrivada.js";

export default function ImagenPrivada({ ruta, alternativa = null, ...props }) {
  const src = useImagenPrivada(ruta);
  const [srcFallida, setSrcFallida] = useState(null);

  if (!src || src === srcFallida) return alternativa;
  return <img {...props} src={src} onError={() => setSrcFallida(src)} />;
}
