import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";

export default function useBuscadorZona(filtro = "buy") {
  const [, setLocation] = useLocation();
  const [texto, setTexto] = useState("");
  const [abierto, setAbierto] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (abierto) inputRef.current?.focus();
  }, [abierto]);

  const buscar = (event) => {
    event.preventDefault();
    const zona = texto.trim();

    if (!zona) {
      if (abierto) inputRef.current?.focus();
      else setAbierto(true);
      return;
    }

    const params = new URLSearchParams({ filter: filtro, ubicacion: zona });
    setLocation(`/propiedades-publicas?${params}`);
    setTexto("");
    setAbierto(false);
  };

  const cerrarSiSale = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setAbierto(false);
  };

  const cerrarConEscape = (event) => {
    if (event.key === "Escape") setAbierto(false);
  };

  return { texto, setTexto, abierto, inputRef, buscar, cerrarSiSale, cerrarConEscape };
}
