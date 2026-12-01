import { useEffect, useRef } from "react";
import "./Paginacion.css";

export default function CargaAlFinal({ activa, alLlegar }) {
  const marcador = useRef(null);

  useEffect(() => {
    if (!activa || !marcador.current) return undefined;
    const observador = new IntersectionObserver((entradas) => {
      if (entradas.some((entrada) => entrada.isIntersecting)) alLlegar();
    }, { rootMargin: "120px" });
    observador.observe(marcador.current);
    return () => observador.disconnect();
  }, [activa, alLlegar]);

  return <div className="carga-al-final" ref={marcador} aria-hidden="true" />;
}
