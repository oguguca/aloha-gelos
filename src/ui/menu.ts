/** Menu hambúrguer do celular. Fecha ao escolher um link. */
export function initMenu(raiz: HTMLElement): void {
  const btn = raiz.querySelector<HTMLButtonElement>('.menu-botao');
  const topo = raiz.querySelector<HTMLElement>('.topo');
  if (!btn || !topo) return;
  const definir = (aberto: boolean) => {
    btn.setAttribute('aria-expanded', String(aberto));
    topo.classList.toggle('menu-aberto', aberto);
  };
  btn.addEventListener('click', () => definir(btn.getAttribute('aria-expanded') !== 'true'));
  raiz.querySelectorAll('.menu a').forEach((a) => a.addEventListener('click', () => definir(false)));
}
