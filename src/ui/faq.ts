/** Acordeão: cada pergunta abre/fecha sua resposta. */
export function initFaq(raiz: HTMLElement): void {
  raiz.querySelectorAll<HTMLButtonElement>('.faq-item button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const aberto = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!aberto));
      const resp = raiz.querySelector<HTMLElement>(`#${btn.getAttribute('aria-controls')}`);
      if (resp) resp.hidden = aberto;
    });
  });
}
