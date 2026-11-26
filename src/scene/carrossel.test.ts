import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { site } from '../content/site';
import { saboresAtivos } from '../lib/sabores';
import { renderPagina } from '../ui/render';
import { indiceVizinho, initCarrossel } from './carrossel';

describe('indiceVizinho', () => {
  it('avança e volta', () => {
    expect(indiceVizinho(2, 7, 1)).toBe(3);
    expect(indiceVizinho(2, 7, -1)).toBe(1);
  });

  it('dá a volta nas pontas', () => {
    expect(indiceVizinho(6, 7, 1)).toBe(0);
    expect(indiceVizinho(0, 7, -1)).toBe(6);
  });

  it('com 1 sabor fica parado', () => {
    expect(indiceVizinho(0, 1, 1)).toBe(0);
  });
});

describe('initCarrossel', () => {
  const sabores = saboresAtivos(site.sabores);
  let raiz: HTMLElement;
  let cena: HTMLElement;
  let parar: () => void;
  const ativo = () => cena.querySelector('article.capitulo.ativo')?.getAttribute('data-slug');

  beforeEach(() => {
    raiz = document.createElement('div');
    document.body.appendChild(raiz);
    renderPagina(raiz, site);
    cena = raiz.querySelector<HTMLElement>('#cena')!;
    parar = initCarrossel(cena, null, sabores);
  });

  afterEach(() => {
    parar();
    raiz.remove();
  });

  it('começa no primeiro sabor (Coco)', () => {
    expect(ativo()).toBe('coco');
  });

  it('seta da direita vai para o próximo sabor', () => {
    cena.querySelector<HTMLButtonElement>('.seta-proximo')!.click();
    expect(ativo()).toBe('apple');
  });

  it('seta da esquerda no primeiro vai para o último', () => {
    cena.querySelector<HTMLButtonElement>('.seta-anterior')!.click();
    expect(ativo()).toBe('pitaya');
  });

  it('tecla → avança', () => {
    cena.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(ativo()).toBe('apple');
  });

  const palavra = () => cena.querySelector('.cena-palavra')!;

  it('palavra gigante do fundo começa com o nome do primeiro sabor', () => {
    expect(palavra().textContent).toBe('Coco');
  });

  it('palavra gigante troca para o nome do novo sabor', async () => {
    cena.querySelector<HTMLButtonElement>('.seta-proximo')!.click();
    await new Promise((r) => setTimeout(r, 700));
    expect(palavra().textContent).toBe('Apple');
  });

  it('sabor com nome longo usa a palavra curta do fundo (palavraFundo)', async () => {
    cena.querySelector<HTMLButtonElement>('.seta-proximo')!.click();
    cena.querySelector<HTMLButtonElement>('.seta-proximo')!.click();
    await new Promise((r) => setTimeout(r, 700));
    expect(palavra().textContent).toBe('Pêssego');
  });

  it('todas as palavras do fundo cabem no tamanho único (até 7 letras)', () => {
    for (const s of sabores) expect((s.palavraFundo ?? s.nome).length).toBeLessThanOrEqual(7);
  });

  it('mostra o nome do sabor atual para leitor de tela', () => {
    cena.querySelector<HTMLButtonElement>('.seta-proximo')!.click();
    expect(cena.querySelector('[aria-live]')?.textContent).toContain('Apple');
  });

  it('ao desligar, mantém as cores de cada sabor nos cartões (fallback estático)', () => {
    parar();
    const cap = cena.querySelector<HTMLElement>('article.capitulo[data-slug="morango"]')!;
    expect(cap.style.getPropertyValue('--cor')).toBe('#e4343f');
    expect(cap.style.getPropertyValue('--cor-escura')).toBe('#430a0f');
    parar = () => {};
  });
});
