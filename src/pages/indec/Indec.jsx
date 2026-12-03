import { useEffect, useState } from "react";
import { angleDownIcon, clockIcon, plusIcon } from "../../assets/icons";
import { Boton, mostrarAviso } from "../../components";
import { monthNames } from "../../context/monthNames.js";
import AumentoModal from "./AumentoModal";
import "./Indec.css";
import { api } from "../../services/api";
import Skeleton from "../../components/skeleton/Skeleton";
import { crearOpcionesAnio } from "../../utils/index.js";

function obtenerPeriodoActual() {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "numeric",
  }).formatToParts(new Date());

  return {
    anio: Number(partes.find((parte) => parte.type === "year").value),
    mes: Number(partes.find((parte) => parte.type === "month").value),
  };
}

export default function Indec() {
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const anioActual = new Date().getFullYear();
  const [anioSeleccionado, setAnioSeleccionado] = useState(String(anioActual));
  const [registros, setRegistros] = useState([]);

  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const opcionesAnio = crearOpcionesAnio(anioActual);

  async function agregarPorcentaje({ anio: anioFormulario, mes: nombreMes, porcentaje: porcentajeIngresado }) {
    const mes = monthNames.indexOf(nombreMes) + 1;
    const porcentaje = Number(porcentajeIngresado);

    if (mes < 1 || porcentajeIngresado === "" || !Number.isFinite(porcentaje) || porcentaje < 0) return;

    const periodoActual = obtenerPeriodoActual();
    const anio = Number(anioFormulario);
    if (anio > periodoActual.anio || (anio === periodoActual.anio && mes > periodoActual.mes)) {
      const mensaje = "No se puede cargar el porcentaje de un mes que todavía no empezó.";
      setError(mensaje);
      return;
    }

    setError("");
    setCargando(true);

    try {
      await api.crearIndec({ anio, mes, porcentaje });
      setAnioSeleccionado(String(anio));
      setMostrarFormulario(false);
      mostrarAviso({ tipo: "exito", titulo: "Porcentaje guardado", mensaje: `Se guardó el porcentaje de ${nombreMes} ${anio}.` });
      try {
        const registrosActualizados = await api.indec(anio);
        setRegistros(registrosActualizados);
      } catch (errorActualizacion) {
        const mensaje = `Se guardó, pero no se pudo actualizar la lista: ${errorActualizacion.message}`;
        setError(mensaje);
        mostrarAviso({ tipo: "advertencia", titulo: "Lista desactualizada", mensaje });
      }
    } catch (errorSolicitud) {
      setError(errorSolicitud.message);
      mostrarAviso({ tipo: "error", titulo: "No se pudo guardar el porcentaje", mensaje: errorSolicitud.message });
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    let consultaActiva = true;

    api.indec(anioSeleccionado)
      .then((datos) => {
        if (consultaActiva) setRegistros(datos);
      })
      .catch((errorSolicitud) => {
        if (consultaActiva) {
          setError(errorSolicitud.message);
          mostrarAviso({ tipo: "error", titulo: "No se pudieron cargar los porcentajes", mensaje: errorSolicitud.message });
        }
      })
      .finally(() => {
        if (consultaActiva) setCargando(false);
      });

    return () => {
      consultaActiva = false;
    };
  }, [anioSeleccionado]);

  if (cargando) return <Skeleton variant="indec" />;

  return (
    <main id="indec">
      <div className="indec__topbar">
        <header className="indec__hero">
          <h1>Indec</h1>
          <p>Tenga un registro de los porcentajes de aumento del indec</p>
        </header>
        <div className="indec__actions">
          <Boton
            className="indec__new-button"
            icon={plusIcon}
            text="Nuevo porcentaje"
            onClick={() => {
              setError("");
              setMostrarFormulario(true);
            }}
          />
          <label className="indec__year">
            <img src={clockIcon} alt="" />
            <span className="sr-only">Año</span>
            <select
              value={anioSeleccionado}
              onChange={(evento) => {
                setRegistros([]);
                setError("");
                setCargando(true);
                setAnioSeleccionado(evento.target.value);
              }}
            >
              {opcionesAnio.map((anio) => (
                <option key={anio}>{anio}</option>
              ))}
            </select>
            <img src={angleDownIcon} alt="" />
          </label>
        </div>
      </div>

      <section className="indec__table-card" aria-label="Porcentajes de aumento del INDEC">
        <div className="indec__table-head">
          <strong>Mes</strong>
          <strong>Porcentaje</strong>
        </div>
        {registros.map((registro) => (
          <div className="indec__row" key={registro.id}>
            <strong>{registro.month ?? monthNames[registro.mes - 1]}</strong>
            <b>{registro.porcentaje ?? registro.percentage}%</b>
          </div>
        ))}
        {error && <p className="indec__empty">{error}</p>}
        {!error && !registros.length && (<p className="indec__empty">Todavía no hay porcentajes cargados para este año.</p>)}
      </section>

      {mostrarFormulario && (
        <AumentoModal
          anio={anioSeleccionado}
          error={error}
          onCerrar={() => setMostrarFormulario(false)}
          onGuardar={agregarPorcentaje}
        />
      )}
    </main>
  );
}
