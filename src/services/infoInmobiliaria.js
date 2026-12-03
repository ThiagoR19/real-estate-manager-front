import { request, assetUrl } from "../utils/index.js";
import normalizarPropiedadTarjeta from "./normalizarPropiedadTarjeta.js";

const ID_INMOBILIARIA = import.meta.env.VITE_ID_INMOBILIARIA;

export function infoInmobiliaria(id = ID_INMOBILIARIA) {
  if (!id) {
    return Promise.reject(new Error("Falta VITE_ID_INMOBILIARIA en el .env"));
  }
  return request(`/infoInmobiliaria/${id}`, { auth: false }).then(({ data }) => ({
    ...data,
    urlLogo: data.urlLogo ? assetUrl(data.urlLogo) : null,
    urlBanner: data.urlBanner ? assetUrl(data.urlBanner) : null,
    urlPrincipal: data.urlPrincipal ? assetUrl(data.urlPrincipal) : null,
  }));
}

export function propiedadesDestacadas(limite = 6, id = ID_INMOBILIARIA) {
  if (!id) {
    return Promise.reject(new Error("Falta VITE_ID_INMOBILIARIA en el .env"));
  }
  return request(`/infoInmobiliaria/${id}/propiedades?limit=${limite}`, { auth: false }).then(({ data }) =>
    data.map((propiedad) => normalizarPropiedadTarjeta(propiedad, id)),
  );
}

const PARAMS_CATALOGO = ["ubicacion", "tipo", "moneda", "precioMin", "precioMax", "habitaciones", "orden", "pagina"];

export function catalogoPropiedades(params, id = ID_INMOBILIARIA) {
  if (!id) {
    return Promise.reject(new Error("Falta VITE_ID_INMOBILIARIA en el .env"));
  }

  const query = new URLSearchParams({
    operacion: params.get("filter") === "rent" ? "Alquiler" : "Venta",
    limite: 12,
  });
  PARAMS_CATALOGO.forEach((clave) => {
    const valor = params.get(clave);
    if (valor) query.set(clave, valor);
  });
  if ((query.has("precioMin") || query.has("precioMax")) && !query.has("moneda")) {
    query.set("moneda", "ARS");
  }

  return request(`/infoInmobiliaria/${id}/catalogo?${query}`, { auth: false }).then(({ data }) => ({
    propiedades: data.items.map((propiedad) => normalizarPropiedadTarjeta(propiedad, id)),
    paginacion: data.paginacion,
    tipos: data.tipos,
  }));
}

export function propiedadPublica(idPropiedad, id = ID_INMOBILIARIA) {
  if (!id) {
    return Promise.reject(new Error("Falta VITE_ID_INMOBILIARIA en el .env"));
  }
  return request(`/infoInmobiliaria/${id}/propiedades/${idPropiedad}`, { auth: false }).then(({ data }) => ({
    ...data,
    imagenes: data.imagenes.map(assetUrl),
  }));
}
