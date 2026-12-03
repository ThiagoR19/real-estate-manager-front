import { assetUrl } from "../utils/assetUrl.js";

export default function normalizarPropiedadTarjeta(propiedad, idInmobiliaria = propiedad.idInmobiliaria) {
  return {
    id: propiedad.id,
    idInmobiliaria: Number(idInmobiliaria) || null,
    nombre: propiedad.nombre,
    ubicacion: propiedad.ubicacion || "Ubicación a consultar",
    urlImagen: assetUrl(propiedad.urlImagen || propiedad.imagenes?.[0]?.url),
    habitaciones: propiedad.habitaciones,
    banos: propiedad.banos ?? propiedad.banios,
    superficie: propiedad.tamano ?? propiedad.tamanio,
    operacion: propiedad.operacion,
    estadoComercial: propiedad.estadoComercial,
  };
}
