import type { Sabor, SiteContent } from '../content/types';
import { saboresAtivos } from '../lib/sabores';
import { MSG, linkWhatsApp } from '../lib/whatsapp';
import { icone } from './icones';

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const marca = `<span class="marca-nome">Aloha</span><span class="marca-sub">gelo de coco</span>`;

export function renderPagina(raiz: HTMLElement, conteudo: SiteContent): void {
  const ativos = saboresAtivos(conteudo.sabores);
  const wa = (msg: string) => esc(linkWhatsApp(conteudo.whatsapp, msg));

  raiz.innerHTML = `
  <a class="pular" href="#conteudo">Pular para o conteúdo</a>
  <header class="topo">
    <a class="marca" href="#" aria-label="Aloha Gelos, início">${marca}</a>
    <button class="menu-botao" type="button" aria-expanded="false" aria-controls="menu">
      <span class="sr-only">Abrir menu</span><span class="menu-linhas" aria-hidden="true"></span>
    </button>
    <nav id="menu" class="menu">
      ${ativos.length ? '<a href="#cena">Sabores</a>' : ''}
      <a href="#beneficios">Por que Aloha</a>
      <a href="#revenda">Revenda</a>
      <a href="#duvidas">Dúvidas</a>
      <a class="btn btn-pedir" href="${wa(MSG.geral)}" target="_blank" rel="noopener">Quero pedir</a>
    </nav>
  </header>

  <main id="conteudo">
    ${ativos.length ? cena(ativos, wa) : ''}

    <section id="beneficios" class="secao beneficios"><div class="miolo">
      <div class="beneficios-cabeca">
        <h2>Por que Aloha</h2>
        <p>Gelo que vira ingrediente: gela, dá sabor e não deixa o drink aguado.</p>
      </div>
      <ul>
        ${conteudo.beneficios
          .map((b) => `<li>${icone(b.icone)}<h3>${esc(b.titulo)}</h3><p>${esc(b.texto)}</p></li>`)
          .join('')}
      </ul>
    </div></section>

    ${instagram(conteudo, ativos)}

    <section id="revenda" class="secao revenda"><div class="miolo">
      <div class="revenda-texto">
        <h2>${esc(conteudo.revenda.titulo)}</h2>
        <p>${esc(conteudo.revenda.texto)}</p>
        <ul class="revenda-publico" aria-label="Para quem é">
          <li>Bares</li><li>Adegas</li><li>Quiosques</li><li>Distribuidoras</li>
        </ul>
        <a class="btn btn-escuro" href="${wa(MSG.revenda)}" target="_blank" rel="noopener">Quero revender</a>
      </div>
      <div class="revenda-pilha" aria-hidden="true">
        ${ativos.map((s) => (s.textura?.frente ? `<img src="${esc(s.textura.frente)}" alt="" loading="lazy">` : '')).join('')}
      </div>
    </div></section>

    <section id="duvidas" class="secao duvidas"><div class="miolo">
      <div class="duvidas-cabeca">
        <h2>Dúvidas</h2>
        <p>Não achou sua resposta? A gente responde rapidinho.</p>
        <a class="btn duvidas-wa" href="${wa(MSG.geral)}" target="_blank" rel="noopener">${icone('whatsapp')}Chamar no WhatsApp</a>
      </div>
      <div class="faq">
        ${conteudo.faq
          .map(
            (q, i) => `<div class="faq-item">
              <h3><button type="button" aria-expanded="false" aria-controls="faq-${i}">${esc(q.pergunta)}</button></h3>
              <div id="faq-${i}" class="faq-resposta" hidden><p>${esc(q.resposta)}</p></div>
            </div>`,
          )
          .join('')}
      </div>
    </div></section>
  </main>

  <footer class="secao rodape"><div class="miolo">
    <div class="rodape-cta">
      <h2>Bateu vontade de um drink gelado?</h2>
      <a class="btn" href="${wa(MSG.geral)}" target="_blank" rel="noopener">${icone('whatsapp')}Pedir pelo WhatsApp</a>
    </div>
    <div class="rodape-base">
      <a class="marca" href="#" aria-label="Aloha Gelos, início">${marca}</a>
      <nav aria-label="Rodapé">
        <a href="#cena">Sabores</a>
        <a href="#beneficios">Por que Aloha</a>
        <a href="#revenda">Revenda</a>
        <a href="#duvidas">Dúvidas</a>
      </nav>
      <div class="rodape-sociais">
        <a href="${wa(MSG.geral)}" target="_blank" rel="noopener" aria-label="WhatsApp da Aloha Gelos">${icone('whatsapp')}</a>
        <a href="${esc(conteudo.instagram)}" target="_blank" rel="noopener" aria-label="Instagram @aloha_gelos">${icone('instagram')}</a>
      </div>
    </div>
    <p class="rodape-direitos">© ${new Date().getFullYear()} Aloha Gelos</p>
  </div></footer>

  <a class="wa-flutuante" href="${wa(MSG.geral)}" target="_blank" rel="noopener" aria-label="Pedir pelo WhatsApp">${icone('whatsapp')}</a>`;
}

/** Grade colada de fotos no estilo do feed do Instagram. Sem arquivo, o bloco usa a cor de um sabor. */
function instagram(conteudo: SiteContent, ativos: Sabor[]): string {
  const perfil = esc(conteudo.instagram);
  const tiles = conteudo.fotos
    .map((f, i) => {
      if (f.src) {
        return `<a href="${perfil}" target="_blank" rel="noopener"><img src="${esc(f.src)}" alt="${esc(f.alt)}" loading="lazy"></a>`;
      }
      const s = ativos[i % Math.max(ativos.length, 1)];
      const estilo = s ? ` style="--cor:${s.cor};--cor-escura:${s.corEscura}"` : '';
      return `<a class="insta-vazio" href="${perfil}" target="_blank" rel="noopener" aria-label="${esc(f.alt)}"${estilo}></a>`;
    })
    .join('');
  return `
    <section id="instagram" class="secao instagram"><div class="miolo">
      <div class="insta-cabeca">
        <h2>Siga a gente no Instagram!</h2>
        <a class="btn insta-perfil" href="${perfil}" target="_blank" rel="noopener">@aloha_gelos</a>
      </div>
      <div class="insta-grade">${tiles}</div>
    </div></section>`;
}


function cena(ativos: Sabor[], wa: (m: string) => string): string {
  const primeiro = ativos[0];
  return `
    <section id="cena" class="cena" aria-roledescription="carrossel" aria-label="Sabores Aloha"
      tabindex="-1" style="--cor-atual:${primeiro.cor};--cor-atual-escura:${primeiro.corEscura}">
      <div class="cena-quadro">
        <div class="cena-fundo" aria-hidden="true"></div>
        <div class="cena-revelar" aria-hidden="true"></div>
        <p class="cena-palavra" aria-hidden="true"><span>${esc(primeiro.palavraFundo ?? primeiro.nome)}</span></p>
        <canvas class="cena-canvas" aria-hidden="true"></canvas>
        <h1 class="sr-only">Aloha Gelos: gelo saborizado em saquinho pro seu drink</h1>
        <div class="cena-textos">
          ${ativos
            .map(
              (s, i) => `<article class="capitulo" data-slug="${esc(s.slug)}" data-i="${i}"
                aria-roledescription="sabor" aria-label="${i + 1} de ${ativos.length}: ${esc(s.nome)}"
                style="--cor:${s.cor};--cor-escura:${s.corEscura}">
                ${s.textura?.frente ? `<img class="capitulo-img" src="${esc(s.textura.frente)}" alt="Saquinho Aloha sabor ${esc(s.nome)}" loading="lazy">` : ''}
                <h2>${esc(s.nome)}</h2>
                <p>${esc(s.frase)}</p>
                <a class="btn" href="${wa(MSG.sabor(s.nome))}" target="_blank" rel="noopener">Pedir ${esc(s.nome)}</a>
              </article>`,
            )
            .join('')}
        </div>
        <button class="seta seta-anterior" type="button" aria-label="Sabor anterior">‹</button>
        <button class="seta seta-proximo" type="button" aria-label="Próximo sabor">›</button>
        <ol class="pontos" aria-hidden="true">
          ${ativos.map((s) => `<li style="--cor:${s.cor}"></li>`).join('')}
        </ol>
        <p class="sr-only" aria-live="polite"></p>
      </div>
    </section>`;
}
