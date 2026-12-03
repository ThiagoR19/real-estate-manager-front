import { useState } from "react";
import { useLocation } from "wouter";

import "./BuscadorPropiedades.css";

import FiltroSelect from "./FiltroSelect";

import { locationDotIcon, bedIcon, monedasIcon } from "../../assets/icons";

const operaciones = ["Alquilar", "Comprar"];

const presupuestos = {
  Alquilar: [
    { texto: "Hasta $500.000 / mes", valor: "0-500000" },
    { texto: "$500.000 a $1.000.000 / mes", valor: "500000-1000000" },
    { texto: "Más de $1.000.000 / mes", valor: "1000000-" },
  ],
  Comprar: [
    { texto: "Hasta USD 100.000", valor: "0-100000" },
    { texto: "USD 100.000 a 250.000", valor: "100000-250000" },
    { texto: "Más de USD 250.000", valor: "250000-" },
  ],
};

const monedas = { Alquilar: "ARS", Comprar: "USD" };

const filtrosDe = (operacion) => [
  {
    id: "buscador-ubicacion",
    name: "ubicacion",
    etiqueta: "Ubicación",
    icono: locationDotIcon,
    opciones: ["CABA", "Belgrano", "Palermo", "Recoleta", "Núñez"],
  },
  {
    id: "buscador-habitaciones",
    name: "habitaciones",
    etiqueta: "Habitaciones",
    icono: bedIcon,
    opciones: ["1", "2", "3", { texto: "4 o más", valor: "4+" }],
  },
  {
    id: "buscador-presupuesto",
    name: "presupuesto",
    etiqueta: "Presupuesto",
    icono: monedasIcon,
    opciones: presupuestos[operacion],
  },
];

function paramsDeBusqueda(operacion, filtros) {
  const params = new URLSearchParams({ filter: operacion === "Alquilar" ? "rent" : "buy" });
  const { ubicacion, habitaciones, presupuesto } = filtros;

  if (ubicacion) params.set("ubicacion", ubicacion);
  if (habitaciones) params.set("habitaciones", habitaciones);
  if (presupuesto) {
    const [minimo, maximo] = presupuesto.split("-");
    params.set("precioMin", minimo);
    if (maximo) params.set("precioMax", maximo);
    params.set("moneda", monedas[operacion]);
  }

  return params.toString();
}

export default function BuscadorPropiedades({ className = "" }) {
  const [, setLocation] = useLocation();
  const [operacion, setOperacion] = useState(operaciones[0]);
  const [filtros, setFiltros] = useState({});
  const [direccion, setDireccion] = useState("derecha");

  const elegir = (nombre) => {
    if (nombre === operacion) return;

    setDireccion(operaciones.indexOf(nombre) > operaciones.indexOf(operacion) ? "derecha" : "izquierda",);
    setOperacion(nombre);
    setFiltros({});
  };

  const buscar = (e) => {
    e.preventDefault();
    setLocation(`/propiedades-publicas?${paramsDeBusqueda(operacion, filtros)}`);
  };

  function cambiarFiltro(evento) {
    const { name, value } = evento.target;
    setFiltros((actuales) => ({ ...actuales, [name]: value }));
  }

  return (
    <form
      className={`BuscadorPropiedades ${className}`}
      onSubmit={buscar}
      aria-label="Buscar propiedades"
    >
      <div className="BuscadorPropiedades__pestanas">
        <span
          className={`BuscadorPropiedades__indicador${operacion === operaciones[1] ? " BuscadorPropiedades__indicador--derecha" : ""}`}
          aria-hidden="true"
        />

        {operaciones.map((nombre) => (
          <button
            key={nombre}
            type="button"
            className={`BuscadorPropiedades__pestana ${operacion === nombre ? "BuscadorPropiedades__pestana--activa" : ""}`}
            aria-pressed={operacion === nombre}
            onClick={() => elegir(nombre)}
          >
            {nombre}
          </button>
        ))}
      </div>

      <div key={operacion} className={`BuscadorPropiedades__campos BuscadorPropiedades__campos--desde-${direccion}`}>

        {filtrosDe(operacion).map((filtro) => (
          <FiltroSelect key={filtro.id} {...filtro} valor={filtros[filtro.name] ?? ""} alCambiar={cambiarFiltro} />
        ))}

        <button type="submit" className="BuscadorPropiedades__boton">
          Buscar
        </button>

      </div>
    </form>
  );
}
