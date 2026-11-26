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
  const fotos = (r: ParentNode) => [...r.querySelectorAll<HTMLAnchorElement>('.insta-bento > a')];

  it('tem título, botão do perfil e mosaico com as 12 fotos', () => {
    expect(sec().querySelector('h2')?.textContent).toBe('Aloha no copo da galera');
    const perfil = sec().querySelector<HTMLAnchorElement>('a.insta-perfil')!;
    expect(perfil.textContent?.trim()).toBe('@aloha_gelos');
    expect(perfil.href).toBe(site.instagram);
    expect(fotos(sec())).toHaveLength(12);
  });

  it('cada foto aparece uma única vez, sem cópias escondidas', () => {
    const srcs = fotos(sec()).map((a) => a.querySelector('img')?.getAttribute('src'));
    expect(new Set(srcs).size).toBe(12);
    expect(sec().querySelectorAll('[aria-hidden="true"] img')).toHaveLength(0);
  });

  it('mosaico com destaques: 3 grandes e 3 verticais (fecha 6×4 sem buraco)', () => {
    expect(sec().querySelectorAll('.insta-bento > .grande')).toHaveLength(3);
    expect(sec().querySelectorAll('.insta-bento > .alta')).toHaveLength(3);
  });

  it('sem fita nem molduras sobre as fotos', () => {
    expect(sec().querySelector('.fita')).toBeNull();
    expect(sec().querySelector('.saquinho-foto')).toBeNull();
  });

  it('foto com arquivo vira <img> com alt; sem arquivo vira bloco colorido', () => {
    const conteudo: SiteContent = {
      ...site,
      fotos: [{ src: '/instagram/01.jpg', alt: 'Galera brindando com Aloha' }, { alt: 'Sem foto ainda' }],
    };
    const r = document.createElement('div');
    renderPagina(r, conteudo);
    const f = fotos(r);
    expect(f[0].querySelector('img')?.getAttribute('alt')).toBe('Galera brindando com Aloha');
    expect(f[1].querySelector('img')).toBeNull();
    expect(f[1].getAttribute('aria-label')).toBe('Sem foto ainda');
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
