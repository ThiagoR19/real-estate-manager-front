import { request } from "../utils/index.js";

export const indec = (anio) => request(`/indec?anio=${anio}`).then(({ data }) => data);
export const crearIndec = (body) => request("/indec", { method: "POST", body }).then(({ data }) => data);
