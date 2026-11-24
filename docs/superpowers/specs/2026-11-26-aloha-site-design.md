# Site Aloha Gelos — Design

Data: 2026-11-26 · Status: aguardando aprovação

## 1. Intenção e porquê

Aloha Gelos vende gelo saborizado em saquinho (170 g / 200 ml) para colocar no drink. Hoje a marca vive só no Instagram ([@aloha_gelos](https://www.instagram.com/aloha_gelos/), ~3 mil seguidores), e o domínio `alohagelos.com.br` está na bio mas não aponta para nenhum servidor.

O site existe para **fazer a pessoa pedir pelo WhatsApp**. Quem chega vem quase sempre do Instagram, no celular. A primeira impressão precisa ser de "uau", e o caminho até o pedido precisa ser curto.

O diferencial pedido pelo dono é **efeito visual**: uma cena 3D guiada pela rolagem, no estilo deste vídeo de referência: [TikTok @webloved](https://www.tiktok.com/@webloved/video/7705116859611286806). Foi por causa desses efeitos que ele recusou plataformas prontas (WordPress/Elementor, Shopify).

## 2. Objetivos, não-objetivos, anti-objetivos

**Objetivos**
- A cena 3D com o saquinho real da Aloha, passando pelos sabores enquanto a pessoa rola.
- Todo botão de pedido abre o WhatsApp com uma mensagem pronta, citando o sabor quando houver.
- Dois caminhos visíveis: **"Quero pedir"** (consumidor) e **"Quero revender"** (bar, adega, distribuidor).
- Rápido e fluido em celular intermediário.
- Publicado de graça e com deploy automático a partir do GitHub.

**Não-objetivos (agora)**
- Carrinho, checkout, pagamento, login, painel administrativo.
- Blog, receitas, várias páginas.
- Edição de conteúdo pelo dono sem código. As mudanças passam por quem mantém o código.

**Anti-objetivos (seria fracasso mesmo funcionando)**
- A cena 3D trava ou demora a carregar no celular, e a pessoa desiste antes de ver o botão de pedido.
- O botão de WhatsApp fica escondido atrás do efeito.
- O site parece genérico ou "de template", sem a cara praia/verão da marca.

## 3. Restrições

- Repositório: `https://github.com/oguguca/aloha-gelos.git` (branch `main`).
- **Nenhum commit ou PR pode ter Claude como coautor**: sem linhas `Co-Authored-By` nem "Generated with Claude Code".
- Ainda não existe arte de embalagem em alta resolução. Só há uma imagem promocional de ~490 px de largura: [assets/sabores-referencia.png](assets/sabores-referencia.png).
- Número de WhatsApp: ainda não informado (ver §8).
- Idioma: português do Brasil.

## 4. Abordagens consideradas

| # | Abordagem | Prós | Contras |
|---|---|---|---|
| **1 ✅** | **Vite + Three.js + GSAP (ScrollTrigger) + Lenis**, página única estática | Mais leve, controle total dos efeitos, mesma base do vídeo de referência, código simples | Para virar site com muitas páginas, precisa reorganizar |
| 2 | Astro + Three.js + GSAP | Pronto para várias páginas, SEO um pouco melhor | Estrutura além do necessário para uma página só |
| 3 | Next.js + React Three Fiber | Bom se virar sistema com login/painel | Mais pesado no celular, exagero para este caso |
| ✗ | WordPress/Elementor ou Shopify (como as referências coko.com.br e cocoleve.com.br) | Edição visual | Limita os efeitos. **Recusado pelo dono.** |

**Escolhida: 1.** A cena 3D é o centro do site, e o Vite entrega o efeito mais fluido com menos camadas. Se surgir blog ou receitas, migrar para o Astro reaproveita a cena.

**Hospedagem:** Vercel (plano grátis), ligada ao repositório. Cada push em `main` vai ao ar. O domínio `alohagelos.com.br` é apontado depois pelo dono.

## 5. Decisões tomadas com o dono

- Pedido **só pelo WhatsApp**.
- Público (consumidor × revendedor) fica **para depois**. Por enquanto existem os dois CTAs.
- **Código próprio**, sem plataforma pronta.
- Efeito **igual ao vídeo de referência**, mas com o **saquinho real** no lugar da lata.
- **6 sabores**, tirados da imagem de referência:

| Sabor | Cor dominante da embalagem |
|---|---|
| Apple (maçã verde) | verde |
| Pêssego com Morango | laranja/amarelo |
| Melancia | vermelho |
| Coco | branco com verde |
| Maracujá | amarelo/laranja |
| Morango | branco com vermelho |

- **São 9 sabores no total.** Os 3 que faltam entram como **modelos vazios** no arquivo de conteúdo, para preencher depois. Cada sabor é uma entrada com nome, frase, cor, texturas (frente/verso) e o campo `ativo`. Os 3 modelos ficam com `ativo: false` e **não aparecem no site**. Para lançar um sabor, basta preencher a entrada, colocar as texturas e mudar para `ativo: true`. A cena 3D (número de capítulos, altura da seção, pontos e alinhamento final) **se ajusta sozinha** à quantidade de sabores ativos, de 6 a 9, sem mexer na lógica.

## 6. O que o site é

### 6.1 Estrutura da página (de cima para baixo)

1. **Header fixo**: logo Aloha à esquerda, links-âncora (Sabores, Benefícios, Revenda, Dúvidas, Contato) e botão "Quero pedir". No celular, vira menu hambúrguer.
2. **Cena 3D com rolagem** (coração do site):
   - Seção alta (~100vh por capítulo) com um quadro `sticky` em tela cheia. O saquinho fica sempre no centro.
   - **Um capítulo por sabor ativo** (6 hoje, até 9), cada um com:
     - à esquerda: nome do sabor, uma frase curta e o botão "Pedir [sabor]" (WhatsApp com o sabor na mensagem);
     - à direita: indicador de capítulo em pontos.
   - Durante o capítulo, o saquinho gira e a textura troca para o sabor da vez.
   - O fundo é um gradiente radial na cor do sabor, com transição de ~600 ms.
   - Uma luz forte atrás do saquinho deixa as bordas brilhando sobre o fundo escuro.
   - Troca de texto: o antigo some subindo ~20 px, e o novo entra ~150 ms depois.
   - **Capítulo final**: os outros saquinhos entram pelos lados e se alinham, mostrando todos os sabores ativos juntos, com o CTA "Quero pedir" e o CTA "Quero revender".
   - Abertura (antes do primeiro sabor): logo ou slogan, com algo como "role para descobrir".
3. **Benefícios**: 4 ícones (embalagem prática e pronta pro uso; sabor que não aguado o drink; longa durabilidade; rápido e fácil de pedir).
4. **Quem provou aprovou**: grade de fotos de festas e eventos com o produto (do Instagram).
5. **Seja revendedor**: bloco dividido, com foto de um lado, texto e CTA "Quero revender" do outro.
6. **Dúvidas frequentes**: acordeão.
7. **Rodapé**: logo, WhatsApp, Instagram, direitos.
8. **Botão flutuante de WhatsApp** em todas as telas.

### 6.2 O saquinho 3D

- Gerado no código, sem modelo externo: um plano subdividido, retangular e achatado (proporção do saquinho real), com um leve estufado no centro e bordas seladas (serrilhado no topo e na base).
- Frente e verso usam texturas por sabor.
- **Fase provisória**: as texturas saem recortadas da imagem de referência (baixa resolução). Elas ficam isoladas, de forma que trocar pela arte em alta seja só substituir os arquivos.

### 6.3 WhatsApp

- Um único lugar no código guarda o número e os textos das mensagens.
- Formato: `https://wa.me/<numero>?text=<mensagem codificada>`.
- Mensagens:
  - pedido geral: "Oi! Quero fazer um pedido de Aloha Gelos 🌴";
  - por sabor: "Oi! Quero pedir o sabor {sabor} 🌴";
  - revenda: "Oi! Quero revender Aloha Gelos no meu negócio."

### 6.4 Identidade visual

- Cores da marca: verde (folhas/logo), preto (logo), branco, mais a cor de cada sabor.
- Clima de praia/verão, com folhas de coqueiro.
- Cena 3D em fundo escuro (como no vídeo). As seções abaixo da cena podem ser claras.

## 7. Comportamento em celular, acessibilidade e desempenho

- Em celular: menos brilho e sombra, menor resolução de renderização (pixel ratio limitado) e texturas menores.
- Se WebGL não estiver disponível: mostrar imagens estáticas dos saquinhos com a mesma troca por rolagem.
- `prefers-reduced-motion`: sem giro contínuo nem rolagem suave. Os sabores aparecem como blocos simples.
- O conteúdo de texto e os CTAs existem no HTML, e não só dentro do canvas, para leitores de tela e para o Google.
- Meta tags de compartilhamento (título, descrição, imagem) para o link ficar bonito no WhatsApp e no Instagram.

## 8. Em aberto (dono precisa responder)

1. **Número de WhatsApp** que recebe os pedidos. Sem ele, os botões usam um número de exemplo.
2. **Nomes, cores e artes dos 3 sabores restantes** (dos 9). Até lá, ficam como modelos inativos.
3. **Arte das embalagens em alta resolução** (PDF/AI/PNG da gráfica), quando houver.
4. **Fotos** para "Quem provou aprovou" e "Seja revendedor". Provisoriamente, imagens de exemplo.
5. **Textos de FAQ** e condições de revenda (pedido mínimo, região atendida).
6. **Logo em arquivo** (PNG transparente ou SVG). Provisoriamente, um recorte da imagem de referência.

Nada disso bloqueia o início: tudo entra como provisório, concentrado em um único arquivo de conteúdo/config, para trocar depois sem mexer na lógica.

## 8.1 Escolhas feitas por quem escreveu (revisar)

- Verso do saquinho: textura genérica da marca (fundo da cor do sabor + logo + folhas), já que não existe foto do verso.
- Um capítulo por sabor ativo (6 hoje, até 9), em vez dos 4 do vídeo.
- Sabores-modelo ficam ocultos, sem aviso de "em breve".
- Fundo escuro só na cena 3D. O resto do site fica claro, como nas referências.
- Os 4 benefícios foram tirados da bio do Instagram e das referências.

## 9. Fica a critério de quem constrói

- Organização de pastas e arquivos, e se usa TypeScript ou JavaScript.
- Detalhes da geometria e do material do saquinho (brilho plástico, reflexo).
- Curvas de animação, tempos exatos e quantos graus o saquinho gira por capítulo.
- Ícones dos benefícios.
- Tipografia (deve ser bold e divertida, combinando com a marca).
- Configuração da Vercel.
