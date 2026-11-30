import { request } from "../utils/request.js";
import { crearListadoPaginado } from "./listadoPaginado.js";

export const visitas = crearListadoPaginado("/visitas", {
  admiteBusqueda: false, filtrosPermitidos: ["desde", "hasta", "idAgente", "idCliente", "idPropiedad", "estado"],
});

export async function visitasDelPeriodo({ filtros } = {}, { signal } = {}) {
  if (!filtros?.desde || !filtros?.hasta) throw new Error("Indicá el período de la agenda.");
  const periodo = { desde: filtros.desde, hasta: filtros.hasta };
  const parametros = new URLSearchParams(periodo);
  let data;

  try {
    ({ data } = await request(`/visitas/calendario?${parametros}`, { signal }));
  } catch (error) {
    const respuesta = error.cause?.response;
    // Las versiones anteriores pueden interpretar "calendario" como el ID de una visita.
    const idInvalido = respuesta?.status === 400 && respuesta.data?.error?.detalles?.some(({ campo }) => campo === "id");
    if (respuesta?.status !== 404 && !idInvalido) throw error;

    data = [];
    let paginas = 1;
    for (let pagina = 1; pagina <= paginas; pagina++) {
      signal?.throwIfAborted();
      const resultado = await visitas({ pagina, filtros: periodo }, { signal });
      data.push(...resultado.data);
      paginas = resultado.paginacion.paginas;
    }
  }

  if (!Array.isArray(data)) throw new Error("La API devolvió un calendario inválido.");
  const total = data.length;
  return { data, paginacion: { pagina: 1, limite: Math.max(1, total), total, paginas: total ? 1 : 0 } };
}

export const clientesVisitas = () => request("/visitas/clientes").then(({ data }) => data);
export const crearClienteVisita = (body) => request("/visitas/clientes", { method: "POST", body }).then(({ data }) => data);
export const crearVisita = (body) => request("/visitas", { method: "POST", body }).then(({ data }) => data);
export const actualizarVisita = (id, body) => request(`/visitas/${id}`, { method: "PUT", body }).then(({ data }) => data);
export const cancelarVisita = (id, motivo) => request(`/visitas/${id}/cancelar`, { method: "PATCH", body: { motivo, confirmacion: true } }).then(({ data }) => data);
