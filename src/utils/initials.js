export default function initials(nombres = "", apellidos = "") {
  if (arguments.length === 1) {
    const [primera, segunda = ""] = String(nombres ?? "").trim().split(/\s+/, 2);
    return (primera.charAt(0) + segunda.charAt(0)).toUpperCase();
  }

  const primeraLetra = (texto) =>
    String(texto ?? "")
      .trim()
      .charAt(0)
      .toLocaleUpperCase("es-AR");
  return primeraLetra(nombres) + primeraLetra(apellidos);
}
