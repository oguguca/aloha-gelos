import { beforeEach, describe, expect, it } from 'vitest';
import { site } from '../content/site';
import type { SiteContent } from '../content/types';
import { MSG } from '../lib/whatsapp';
import { initFaq } from './faq';
import { initMenu } from './menu';
import { renderPagina } from './render';

let raiz: HTMLElement;
beforeEach(() => {
  raiz = document.createElement('div');
  renderPagina(raiz, site);
});

describe('renderPagina', () => {
  it('um capítulo por sabor ativo, nenhum modelo', () => {
    expect(raiz.querySelectorAll('article.capitulo')).toHaveLength(6);
    expect(raiz.querySelector('[data-slug="sabor-7"]')).toBeNull();
  });

  it('botão do capítulo leva ao WhatsApp com o sabor', () => {
    const a = raiz.querySelector<HTMLAnchorElement>('article.capitulo[data-slug="maracuja"] a')!;
    expect(a.href).toContain('wa.me/');
    expect(a.href).toContain(encodeURIComponent('Maracujá'));
  });

  it('tem CTA de revenda e botão flutuante', () => {
    const links = [...raiz.querySelectorAll<HTMLAnchorElement>('a')];
    expect(links.some((a) => a.textContent?.includes('Quero revender') && a.href.includes(encodeURIComponent(MSG.revenda)))).toBe(true);
    expect(raiz.querySelector('.wa-flutuante')).not.toBeNull();
  });

  it('seções na ordem do spec', () => {
    const ids = [...raiz.querySelectorAll('section[id]')].map((s) => s.id);
    expect(ids).toEqual(['cena', 'beneficios', 'aprovou', 'revenda', 'duvidas']);
  });

  it('canvas é decorativo', () => {
    expect(raiz.querySelector('canvas')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('sem sabores ativos não renderiza a cena', () => {
    const vazio: SiteContent = { ...site, sabores: site.sabores.map((s) => ({ ...s, ativo: false })) };
    const r = document.createElement('div');
    renderPagina(r, vazio);
    expect(r.querySelector('#cena')).toBeNull();
  });
});

describe('initFaq', () => {
  it('abre a resposta ao clicar na pergunta', () => {
    initFaq(raiz);
    const btn = raiz.querySelector<HTMLButtonElement>('#duvidas button')!;
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    btn.click();
    expect(btn.getAttribute('aria-expanded')).toBe('true');
  });
});

describe('initMenu', () => {
  it('alterna o menu do celular', () => {
    initMenu(raiz);
    const btn = raiz.querySelector<HTMLButtonElement>('.menu-botao')!;
    btn.click();
    expect(btn.getAttribute('aria-expanded')).toBe('true');
  });
});
