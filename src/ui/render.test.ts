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
  it('um capítulo por sabor ativo', () => {
    expect(raiz.querySelectorAll('article.capitulo')).toHaveLength(7);
    expect(raiz.querySelector('[data-slug="melancia"]')).toBeNull();
  });

  it('sabor inativo não aparece', () => {
    const conteudo: SiteContent = {
      ...site,
      sabores: site.sabores.map((s) => (s.slug === 'pitaya' ? { ...s, ativo: false } : s)),
    };
    const r = document.createElement('div');
    renderPagina(r, conteudo);
    expect(r.querySelectorAll('article.capitulo')).toHaveLength(6);
    expect(r.querySelector('[data-slug="pitaya"]')).toBeNull();
  });

  it('botão do capítulo leva ao WhatsApp com o sabor', () => {
    const a = raiz.querySelector<HTMLAnchorElement>('article.capitulo[data-slug="limao"] a')!;
    expect(a.href).toContain('wa.me/');
    expect(a.href).toContain(encodeURIComponent('Limão'));
  });

  it('tem CTA de revenda e botão flutuante', () => {
    const links = [...raiz.querySelectorAll<HTMLAnchorElement>('a')];
    expect(links.some((a) => a.textContent?.includes('Quero revender') && a.href.includes(encodeURIComponent(MSG.revenda)))).toBe(true);
    expect(raiz.querySelector('.wa-flutuante')).not.toBeNull();
  });

  it('seções na ordem do spec', () => {
    const ids = [...raiz.querySelectorAll('section[id]')].map((s) => s.id);
    expect(ids).toEqual(['cena', 'beneficios', 'instagram', 'revenda', 'duvidas']);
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

describe('seção Instagram', () => {
  const sec = () => raiz.querySelector('#instagram')!;
  // Cópias para o loop infinito ficam fora do leitor de tela e do Tab.
  const fotosReais = (r: ParentNode) => [...r.querySelectorAll<HTMLAnchorElement>('.saquinho-foto:not([aria-hidden])')];

  it('tem título, botão do perfil e as 12 fotos uma vez cada', () => {
    expect(sec().querySelector('h2')?.textContent).toBe('Aloha no copo da galera');
    const perfil = sec().querySelector<HTMLAnchorElement>('a.insta-perfil')!;
    expect(perfil.textContent?.trim()).toBe('@aloha_gelos');
    expect(perfil.href).toBe(site.instagram);
    expect(fotosReais(sec())).toHaveLength(12);
  });

  it('duas fileiras que andam em sentidos opostos, com cópias escondidas para o loop', () => {
    expect(sec().querySelectorAll('.trilho')).toHaveLength(2);
    expect(sec().querySelector('.trilho-volta')).not.toBeNull();
    const copias = sec().querySelectorAll<HTMLElement>('.saquinho-foto[aria-hidden="true"]');
    // Cada fileira repete 4x (1 real + 3 cópias) para cobrir telas largas sem buraco.
    expect(copias).toHaveLength(36);
    copias.forEach((c) => expect(c.getAttribute('tabindex')).toBe('-1'));
  });

  it('fita com o @ do perfil é decorativa', () => {
    const fita = sec().querySelector('.fita')!;
    expect(fita.getAttribute('aria-hidden')).toBe('true');
    expect(fita.textContent).toContain('@ALOHA_GELOS');
  });

  it('foto com arquivo vira <img> com alt; sem arquivo vira bloco colorido', () => {
    const conteudo: SiteContent = {
      ...site,
      fotos: [{ src: '/instagram/01.jpg', alt: 'Galera brindando com Aloha' }, { alt: 'Sem foto ainda' }],
    };
    const r = document.createElement('div');
    renderPagina(r, conteudo);
    const fotos = fotosReais(r);
    expect(fotos[0].querySelector('img')?.getAttribute('alt')).toBe('Galera brindando com Aloha');
    expect(fotos[1].querySelector('img')).toBeNull();
    expect(fotos[1].getAttribute('aria-label')).toBe('Sem foto ainda');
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
