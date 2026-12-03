const ANIO_INICIAL = 2024;

export function crearOpcionesAnio(anioActual, anioSeleccionado) {
  const anioFinal = Math.max(ANIO_INICIAL, anioActual + 1);
  const opcionesAnio = Array.from(
    { length: anioFinal - ANIO_INICIAL + 1 },
    (_, indice) => String(ANIO_INICIAL + indice),
  );

  if (anioSeleccionado != null && !opcionesAnio.includes(String(anioSeleccionado))) {
    opcionesAnio.push(String(anioSeleccionado));
    opcionesAnio.sort((a, b) => Number(a) - Number(b));
  }

  return opcionesAnio;
}
