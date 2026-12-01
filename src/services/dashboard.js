import { request } from "../utils/index.js";

export const obtenerDashboard = () => request("/dashboard").then(({ data }) => data);
