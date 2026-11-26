import { gsap } from 'gsap';
import type { Sabor } from '../content/types';

/** O que o carrossel pede para a cena 3D (o PouchScene implementa). */
export type CenaSaquinho = { trocar(indice: number, direcao: 1 | -1): void; resize(): void };

const CIRCULO_FECHADO = 'circle(0% at 50% 55%)';
const CIRCULO_ABERTO = 'circle(150% at 50% 55%)';

export function indiceVizinho(atual: number, total: number, direcao: 1 | -1): number {
  if (total <= 1) return 0;
  return (atual + direcao + total) % total;
}

/**
 * Troca de sabores no estilo vitrine: setas, teclado e arrasto.
 * A cada troca, o texto sai e entra, um círculo com a cor do próximo sabor
 * se expande do centro e a cena 3D gira o saquinho para o novo sabor.
 * Retorna a função que desliga tudo.
 */
export function initCarrossel(cena: HTMLElement, scene: CenaSaquinho | null, sabores: Sabor[]): () => void {
  const n = sabores.length;
  const blocos = [...cena.querySelectorAll<HTMLElement>('article.capitulo')];
  const pontos = [...cena.querySelectorAll<HTMLElement>('.pontos li')];
  const revelar = cena.querySelector<HTMLElement>('.cena-revelar');
  const palavra = cena.querySelector<HTMLElement>('.cena-palavra');
  const palavraTexto = palavra?.querySelector<HTMLElement>('span') ?? null;
  const anunciar = cena.querySelector<HTMLElement>('[aria-live]');
  const anterior = cena.querySelector<HTMLButtonElement>('.seta-anterior');
  const proximo = cena.querySelector<HTMLButtonElement>('.seta-proximo');
  let atual = 0;

  const marcar = (i: number) => {
    blocos.forEach((b, j) => b.classList.toggle('ativo', j === i));
    pontos.forEach((p, j) => p.classList.toggle('ativo', j === i));
    if (anunciar) anunciar.textContent = `Sabor ${sabores[i].nome}, ${i + 1} de ${n}`;
  };

  const pintar = (s: Sabor) => {
    cena.style.setProperty('--cor-atual', s.cor);
    cena.style.setProperty('--cor-atual-escura', s.corEscura);
  };

  gsap.set(blocos, { autoAlpha: 0, y: 20 });
  gsap.set(blocos[0], { autoAlpha: 1, y: 0 });
  marcar(0);
  pintar(sabores[0]);

  const ir = (direcao: 1 | -1) => {
    if (n <= 1) return;
    const antigo = blocos[atual];
    atual = indiceVizinho(atual, n, direcao);
    const novo = blocos[atual];
    const s = sabores[atual];
    marcar(atual);

    gsap.to(antigo, { y: -20, autoAlpha: 0, duration: 0.3, ease: 'power2.in', overwrite: true });
    gsap.fromTo(novo, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, delay: 0.35, ease: 'power3.out', overwrite: true });

    if (revelar) {
      revelar.style.setProperty('--cor', s.cor);
      revelar.style.setProperty('--cor-escura', s.corEscura);
      gsap.killTweensOf(revelar);
      gsap.fromTo(
        revelar,
        { clipPath: CIRCULO_FECHADO },
        {
          clipPath: CIRCULO_ABERTO,
          duration: 0.8,
          ease: 'power2.inOut',
          onComplete: () => {
            pintar(s);
            gsap.set(revelar, { clipPath: CIRCULO_FECHADO });
          },
        },
      );
    } else {
      pintar(s);
    }
    trocarPalavra(s.nome);
    scene?.trocar(atual, direcao);
  };

  // Nome gigante do fundo: o antigo desce e some, o novo sobe já com o tamanho certo para caber.
  const trocarPalavra = (nome: string) => {
    if (!palavra || !palavraTexto) return;
    gsap.killTweensOf(palavraTexto);
    gsap.to(palavraTexto, {
      yPercent: 40,
      opacity: 0,
      duration: 0.28,
      ease: 'power2.in',
      onComplete: () => {
        palavraTexto.textContent = nome;
        palavra.style.setProperty('--letras', String(nome.length));
        gsap.fromTo(palavraTexto, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, ease: 'power3.out' });
      },
    });
  };

  const clicarAnterior = () => ir(-1);
  const clicarProximo = () => ir(1);
  const tecla = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') ir(1);
    if (e.key === 'ArrowLeft') ir(-1);
  };
  // Arrastar para o lado troca de sabor no celular.
  let inicioX: number | null = null;
  const tocar = (e: PointerEvent) => (inicioX = e.clientX);
  const soltar = (e: PointerEvent) => {
    if (inicioX === null) return;
    const dx = e.clientX - inicioX;
    inicioX = null;
    if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1);
  };
  const redimensionar = () => scene?.resize();

  anterior?.addEventListener('click', clicarAnterior);
  proximo?.addEventListener('click', clicarProximo);
  cena.addEventListener('keydown', tecla);
  cena.addEventListener('pointerdown', tocar);
  cena.addEventListener('pointerup', soltar);
  addEventListener('resize', redimensionar);
  addEventListener('orientationchange', redimensionar);

  return () => {
    anterior?.removeEventListener('click', clicarAnterior);
    proximo?.removeEventListener('click', clicarProximo);
    cena.removeEventListener('keydown', tecla);
    cena.removeEventListener('pointerdown', tocar);
    cena.removeEventListener('pointerup', soltar);
    removeEventListener('resize', redimensionar);
    removeEventListener('orientationchange', redimensionar);
    gsap.killTweensOf([...blocos, revelar, palavraTexto]);
    // Só o que o GSAP animou: 'all' apagaria o --cor inline de cada cartão.
    gsap.set(blocos, { clearProps: 'opacity,visibility,transform' });
    if (revelar) gsap.set(revelar, { clearProps: 'clipPath' });
  };
}
