import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { Sabor } from '../content/types';
import { chapterAt } from './chapters';
import type { PouchScene } from './PouchScene';

gsap.registerPlugin(ScrollTrigger);

const ABERTURA = 0.03; // trecho inicial em que só a abertura aparece

/** Liga a rolagem à cena: progresso do 3D, troca de textos, cor de fundo e pontos. Retorna cleanup. */
export function initScrollStory(cena: HTMLElement, scene: PouchScene | null, sabores: Sabor[]): () => void {
  const n = sabores.length;
  const abertura = cena.querySelector<HTMLElement>('.cena-abertura');
  const blocos = [...cena.querySelectorAll<HTMLElement>('.capitulo'), cena.querySelector<HTMLElement>('.final')!];
  const pontos = [...cena.querySelectorAll<HTMLElement>('.pontos li')];
  gsap.set(blocos, { autoAlpha: 0, y: 20 });

  const lenis = new Lenis();
  const raf = (t: number) => lenis.raf(t * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  let atual = -2;
  const mostrar = (i: number) => {
    if (i === atual) return;
    const antigo = atual >= 0 ? blocos[atual] : abertura;
    const novo = i >= 0 ? blocos[i] : abertura;
    atual = i;
    if (antigo) {
      antigo.classList.remove('ativo');
      gsap.to(antigo, { y: -20, autoAlpha: 0, duration: 0.35, ease: 'power2.in', overwrite: true });
    }
    if (novo) {
      novo.classList.add('ativo');
      gsap.fromTo(novo, { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, delay: 0.15, ease: 'power3.out', overwrite: true });
    }
    const s = sabores[Math.min(Math.max(i, 0), n - 1)];
    const final = i === n;
    cena.style.setProperty('--cor-atual', final ? '#3fa535' : s.cor);
    cena.style.setProperty('--cor-atual-escura', final ? '#0d3320' : s.corEscura);
    pontos.forEach((p, j) => p.classList.toggle('ativo', j === i));
  };

  const st = ScrollTrigger.create({
    trigger: cena,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      // A abertura ocupa o começo; depois a rolagem é dividida em capítulos.
      const p = Math.max(0, (self.progress - ABERTURA) / (1 - ABERTURA));
      scene?.setProgress(p);
      mostrar(self.progress < ABERTURA ? -1 : chapterAt(p, n).index);
    },
  });
  mostrar(-1);

  // No celular, a barra de endereço some/aparece ao rolar e dispara resize só de altura:
  // o canvas acompanha, mas o recálculo completo da rolagem só roda quando a largura muda.
  let largura = innerWidth;
  let espera = 0;
  const redimensionar = () => {
    scene?.resize();
    if (!deveRecalcular(largura, innerWidth)) return;
    largura = innerWidth;
    clearTimeout(espera);
    espera = window.setTimeout(() => ScrollTrigger.refresh(), 200);
  };
  addEventListener('resize', redimensionar);
  addEventListener('orientationchange', redimensionar);

  return () => {
    st.kill();
    gsap.ticker.remove(raf);
    lenis.destroy();
    removeEventListener('resize', redimensionar);
    removeEventListener('orientationchange', redimensionar);
    clearTimeout(espera);
    // Só o que o GSAP animou: 'all' apagaria o --cor inline de cada cartão.
    gsap.set([...blocos, abertura], { clearProps: 'opacity,visibility,transform' });
  };
}

/** Recalcular a rolagem só quando a largura muda (girar o celular, redimensionar a janela). */
export function deveRecalcular(larguraAnterior: number, larguraNova: number): boolean {
  return larguraAnterior !== larguraNova;
}
