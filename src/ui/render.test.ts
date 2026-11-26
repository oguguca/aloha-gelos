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
  it('tem título, botão do perfil e grade de 12 fotos', () => {
    const sec = raiz.querySelector('#instagram')!;
    expect(sec.querySelector('h2')?.textContent).toBe('Siga a gente no Instagram!');
    const perfil = sec.querySelector<HTMLAnchorElement>('a.insta-perfil')!;
    expect(perfil.textContent?.trim()).toBe('@aloha_gelos');
    expect(perfil.href).toBe(site.instagram);
    expect(sec.querySelectorAll('.insta-grade > a')).toHaveLength(12);
  });

  it('foto com arquivo vira <img> com alt; sem arquivo vira bloco colorido', () => {
    const conteudo: SiteContent = {
      ...site,
      fotos: [{ src: '/instagram/01.jpg', alt: 'Galera brindando com Aloha' }, { alt: 'Sem foto ainda' }],
    };
    const r = document.createElement('div');
    renderPagina(r, conteudo);
    const tiles = r.querySelectorAll('.insta-grade > a');
    expect(tiles[0].querySelector('img')?.getAttribute('alt')).toBe('Galera brindando com Aloha');
    expect(tiles[1].querySelector('img')).toBeNull();
    expect(tiles[1].classList.contains('insta-vazio')).toBe(true);
  });
});


describe('melhorias de design', () => {
  it('tem link para pular para o conteúdo', () => {
    const pular = raiz.querySelector<HTMLAnchorElement>('a.pular')!;
    expect(pular.getAttribute('href')).toBe('#conteudo');
    expect(raiz.querySelector('main#conteudo')).not.toBeNull();
  });

  it('revenda mostra para quem é, em selos', () => {
    const selos = [...raiz.querySelectorAll('#revenda .revenda-publico li')].map((l) => l.textContent);
    expect(selos).toEqual(['Bares', 'Adegas', 'Quiosques', 'Distribuidoras']);
  });

  it('dúvidas terminam com saída para o WhatsApp', () => {
    const a = raiz.querySelector<HTMLAnchorElement>('#duvidas .duvidas-wa')!;
    expect(a.href).toContain('wa.me/');
  });

  it('rodapé tem convite final para pedir e links das seções', () => {
    const cta = raiz.querySelector<HTMLAnchorElement>('.rodape .rodape-cta a.btn')!;
    expect(cta.href).toContain(encodeURIComponent(MSG.geral));
    const links = [...raiz.querySelectorAll<HTMLAnchorElement>('.rodape nav a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['#cena', '#beneficios', '#revenda', '#duvidas']);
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
