import { Link } from "wouter";
import { bathIcon, bedIcon, eyeIcon, rulerCombinedIcon, locationDotIcon } from "../../assets/icons";
import AccionesEntidad from "../accionesEntidad/AccionesEntidad.jsx";
import imagenPorDefecto from "/images (1).jpg";
import "./TarjetaPropiedad.css";

function usarImagenPorDefecto(evento) {
  const imagen = evento.currentTarget;
  if (imagen.getAttribute("src") !== imagenPorDefecto) imagen.src = imagenPorDefecto;
}

export default function TarjetaPropiedad({ propiedad, gestion, enlaceDetalle, encabezado: Encabezado = "h2" }) {
  const { id, nombre, ubicacion, urlImagen, habitaciones, banos, superficie, operacion, estadoComercial } = propiedad;
  const puedeGestionar = gestion?.idInmobiliaria != null && gestion.idInmobiliaria === propiedad.idInmobiliaria;
  const claseEstado = operacion === "Venta" ? " tarjeta-propiedad__estado--venta" : "";
  const caracteristicas = [
    { nombre: "Habitaciones", icono: bedIcon, valor: habitaciones },
    { nombre: "Baños", icono: bathIcon, valor: banos },
    { nombre: "Superficie", icono: rulerCombinedIcon, valor: superficie == null ? null : `${superficie} m²` },
  ];

  return (
    <article className={enlaceDetalle ? "tarjeta-propiedad tarjeta-propiedad--enlace-ampliado" : "tarjeta-propiedad"}>
      <img className="tarjeta-propiedad__imagen" src={urlImagen || imagenPorDefecto} alt={nombre} onError={usarImagenPorDefecto} />
      <div className="tarjeta-propiedad__cuerpo">
        <Encabezado className="tarjeta-propiedad__titulo">{nombre}</Encabezado>
        <p className="tarjeta-propiedad__ubicacion">
          <img src={locationDotIcon} alt="" />
          <span>{ubicacion}</span>
        </p>
        <div className="tarjeta-propiedad__datos">
          {caracteristicas.map(({ nombre, icono, valor }) => (
            <span key={nombre} className="tarjeta-propiedad__dato" title={nombre}>
              <img src={icono} alt={nombre} />
              {valor ?? "—"}
            </span>
          ))}
          {(estadoComercial || operacion) && (
            <span className={`tarjeta-propiedad__estado${claseEstado}`}>
              {estadoComercial || `Disponible ${operacion}`}
            </span>
          )}
        </div>
        <div className="tarjeta-propiedad__acciones">
          <Link
            className="tarjeta-propiedad__detalle"
            href={enlaceDetalle || `/propiedad-publica?id=${id}`}
            aria-label={`Ver detalle de ${nombre}`}
          >
            <img src={eyeIcon} alt="" />
            Ver detalle
          </Link>
          {puedeGestionar && (
            <AccionesEntidad
              entidad="propiedad"
              className="tarjeta-propiedad__gestion"
              nombre={nombre}
              onEdit={() => gestion.alEditar(propiedad)}
              onDelete={() => gestion.alEliminar(propiedad)}
              variant="propiedad"
            />
          )}
        </div>
      </div>
    </article>
  );
}
