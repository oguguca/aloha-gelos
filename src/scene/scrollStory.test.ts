import { describe, expect, it } from 'vitest';
import { site } from '../content/site';
import { saboresAtivos } from '../lib/sabores';
import { renderPagina } from '../ui/render';
import { deveRecalcular, initScrollStory } from './scrollStory';

describe('initScrollStory', () => {
  it('ao desligar, mantém as cores de cada sabor nos cartões (fallback estático)', () => {
    const raiz = document.createElement('div');
    document.body.appendChild(raiz);
    renderPagina(raiz, site);
    const cena = raiz.querySelector<HTMLElement>('#cena')!;
    const sabores = saboresAtivos(site.sabores);

    const parar = initScrollStory(cena, null, sabores);
    parar();

    const cap = cena.querySelector<HTMLElement>('article.capitulo[data-slug="melancia"]')!;
    expect(cap.style.getPropertyValue('--cor')).toBe('#d8262e');
    expect(cap.style.getPropertyValue('--cor-escura')).toBe('#3f070a');
    raiz.remove();
  });
});

describe('deveRecalcular', () => {
  it('ignora resize só de altura (barra de endereço do celular)', () => {
    expect(deveRecalcular(390, 390)).toBe(false);
  });

  it('recalcula quando a largura muda (girar o celular, redimensionar janela)', () => {
    expect(deveRecalcular(390, 844)).toBe(true);
  });
});
