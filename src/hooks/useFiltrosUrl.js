import { useSearchParams } from "wouter";

export default function useFiltrosUrl() {
  const [params, setParams] = useSearchParams();

  function cambiarFiltros(cambios) {
    setParams(
      (actuales) => {
        const siguientes = new URLSearchParams(actuales);
        Object.entries(cambios).forEach(([clave, valor]) => {
          if (valor === "" || valor == null) siguientes.delete(clave);
          else siguientes.set(clave, valor);
        });
        siguientes.delete("pagina");
        return siguientes;
      },
      { replace: true },
    );
  }

  function cambiarPagina(pagina) {
    setParams((actuales) => {
      const siguientes = new URLSearchParams(actuales);
      if (pagina === 1) siguientes.delete("pagina");
      else siguientes.set("pagina", pagina);
      return siguientes;
    });
  }

  return { params, cambiarFiltros, cambiarPagina };
}
