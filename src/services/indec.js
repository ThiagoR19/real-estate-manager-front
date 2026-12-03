import { request } from "../utils/index.js";

export const indec = (anio) => request(`/indec?anio=${anio}`).then(({ data: datos }) => datos);
export const crearIndec = (datos) => request("/indec", { method: "POST", body: datos }).then(({ data: respuesta }) => respuesta);
