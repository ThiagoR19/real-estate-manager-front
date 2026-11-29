import { useEffect, useRef, useState } from "react";
import { registrarDescargador } from "../../utils/descargarArchivo.js";

const TIEMPO_LIBERAR = 1000;

export default function Descargador() {
  const [descarga, setDescarga] = useState(null);
  const enlace = useRef(null);

  useEffect(() => {
    registrarDescargador(setDescarga);
    return () => registrarDescargador(null);
  }, []);

  useEffect(() => {
    if (!descarga) return undefined;
    enlace.current?.click();
    const liberar = setTimeout(() => {
      URL.revokeObjectURL(descarga.url);
      setDescarga((actual) => (actual === descarga ? null : actual));
    }, TIEMPO_LIBERAR);
    return () => clearTimeout(liberar);
  }, [descarga]);

  return descarga ? <a ref={enlace} href={descarga.url} download={descarga.nombre} hidden aria-hidden="true" /> : null;
}
