let bloqueos = 0;

export function bloquearScroll() {
  const cuerpo = document.body;
  bloqueos += 1;
  cuerpo.classList.add("scroll-bloqueado");

  return () => {
    bloqueos -= 1;
    if (bloqueos === 0) cuerpo.classList.remove("scroll-bloqueado");
  };
}
