# Site Aloha Gelos — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir uma página única estática para a Aloha Gelos. O centro é uma cena 3D do saquinho guiada pela rolagem, um capítulo por sabor ativo, e todo CTA abre o WhatsApp.

**Architecture:**
- Vite (vanilla TypeScript). Todo o conteúdo (sabores, textos, número de WhatsApp) fica em `src/content/site.ts`.
- A lógica pura (links, matemática de capítulos, geometria, qualidade) fica isolada e testada com Vitest.
- O HTML das seções é gerado do conteúdo, para que o texto exista fora do canvas.
- Three.js desenha o saquinho. GSAP ScrollTrigger mapeia a rolagem para capítulos, e o Lenis suaviza a rolagem.

**Tech Stack:** Vite 6+, TypeScript, three, gsap (ScrollTrigger), lenis, vitest + jsdom, sharp (só script de recorte).

**Spec:** [docs/superpowers/specs/2026-11-26-aloha-site-design.md](../specs/2026-11-26-aloha-site-design.md)

## Global Constraints

- **Nenhum commit pode ter Claude como coautor.** Sem `Co-Authored-By`, sem "Generated with Claude Code".
- Idioma do site: pt-BR (`<html lang="pt-BR">`).
- Pedido só via WhatsApp: `https://wa.me/<digitos>?text=<encodeURIComponent(msg)>`.
- Mensagens fixas:
  - geral: `Oi! Quero fazer um pedido de Aloha Gelos 🌴`;
  - sabor: `Oi! Quero pedir o sabor {sabor} 🌴`;
  - revenda: `Oi! Quero revender Aloha Gelos no meu negócio.`
- 9 entradas de sabor. 6 ativas: Apple, Pêssego com Morango, Melancia, Coco, Maracujá, Morango. 3 modelos com `ativo: false`, que nunca são renderizados.
- A cena se ajusta a qualquer quantidade de sabores ativos, sem mudar código.
- Troca de texto: o antigo sobe 20 px e some, e o novo entra 150 ms depois. O fundo muda em 600 ms. A luz de fundo tem intensidade 3.
- Conteúdo e CTAs existem no HTML. O canvas é decorativo (`aria-hidden="true"`).
- `prefers-reduced-motion` e falta de WebGL caem no modo estático.
- `.claude/settings.local.json` nunca é commitado.

## Review Focus

1. Número do WhatsApp escrito com máscara, como `+55 (11) 97212-5554`: o link precisa conter só dígitos. Teste na Task 2.
2. Quantidade de sabores ativos 0, 1 ou 9: `chapterAt`/`lineupPositions` não podem dividir por zero, e a cena com 0 ativos some sem erro. Testes nas Tasks 3 e 8.
3. Sabor ativo sem arte (campo `textura` vazio): usa a textura gerada provisória, sem imagem quebrada. Teste na Task 5.
4. Celular girando de retrato para paisagem: o renderer redimensiona e o ScrollTrigger recalcula. Verificação manual na Task 8.
5. Acentos e emoji na mensagem (`Maracujá`, `🌴`): precisam chegar intactos no WhatsApp. Teste na Task 2.

---

### Task 1: Base do projeto + modelo de conteúdo

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts` (com `test: { environment: 'jsdom' }`), `index.html`, `.gitignore` (inclui `node_modules`, `dist`, `.claude/settings.local.json`)
- Create: `src/content/types.ts`, `src/content/site.ts`, `src/lib/sabores.ts`
- Test: `src/lib/sabores.test.ts`

**Interfaces:**
- Produces:
  - `type Sabor = { slug: string; nome: string; frase: string; cor: string /* hex */; corEscura: string; textura?: { frente?: string; verso?: string }; ativo: boolean }`
  - `type SiteContent = { whatsapp: string; instagram: string; sabores: Sabor[]; beneficios: {icone: string; titulo: string; texto: string}[]; faq: {pergunta: string; resposta: string}[]; revenda: {titulo: string; texto: string} }`
  - `export const site: SiteContent` em `site.ts`
  - `saboresAtivos(lista: Sabor[]): Sabor[]` e `validarSabores(lista: Sabor[]): string[]` (retorna mensagens de erro; vazio = ok) em `sabores.ts`

- [ ] **Step 1:** `npm create vite@latest . -- --template vanilla-ts`, depois `npm i three gsap lenis` e `npm i -D vitest jsdom @types/three sharp`. Adicionar o script `"test": "vitest run"`.
- [ ] **Step 2: Testes que falham**, em `sabores.test.ts`:
  - `saboresAtivos(site.sabores)` tem length 6, e os slugs estão na ordem `['apple','pessego-morango','melancia','coco','maracuja','morango']`;
  - `site.sabores.length === 9` e `site.sabores.filter(s => !s.ativo).length === 3`;
  - `validarSabores(site.sabores)` é `[]`;
  - `validarSabores` acusa slug duplicado, `cor` fora de `/^#[0-9a-f]{6}$/i` e sabor ativo com `nome` vazio;
  - modelo inativo com nome vazio **não** é erro.
- [ ] **Step 3:** Rodar `npm test`. Esperado: FAIL (módulos não existem).
- [ ] **Step 4:** Implementar os tipos, `site.ts` e `sabores.ts`.
  - `whatsapp: '5500000000000'` provisório, com o comentário `// TODO: número real`.
  - Cores tiradas da imagem de referência:

    | Sabor | `cor` |
    |---|---|
    | apple | `#3FA535` |
    | pessego-morango | `#F2A23A` |
    | melancia | `#D8262E` |
    | coco | `#7CC242` |
    | maracuja | `#F7C21C` |
    | morango | `#E4343F` |

  - Os 3 modelos têm slugs `sabor-7`, `sabor-8`, `sabor-9`, `nome: ''` e `ativo: false`.
  - Benefícios e FAQ com textos provisórios do spec §6.1.
- [ ] **Step 5:** Rodar `npm test`. Esperado: PASS.
- [ ] **Step 6: Commit:** `git add -A && git commit -m "chore: base Vite + modelo de conteúdo dos sabores"`. Antes, conferir que `.claude/settings.local.json` não está staged.

### Task 2: Links de WhatsApp

**Files:** Create `src/lib/whatsapp.ts`; Test `src/lib/whatsapp.test.ts`

**Interfaces:**
- Consumes: `site.whatsapp`
- Produces:
  - `linkWhatsApp(numero: string, mensagem: string): string`
  - `MSG = { geral: string; revenda: string; sabor(nome: string): string }`

- [ ] **Step 1: Testes que falham**:
  - `linkWhatsApp('+55 (11) 97212-5554', 'oi')` é `'https://wa.me/5511972125554?text=oi'`;
  - `MSG.sabor('Maracujá')` é `'Oi! Quero pedir o sabor Maracujá 🌴'`;
  - `decodeURIComponent(new URL(linkWhatsApp('5511', MSG.sabor('Maracujá'))).searchParams.get('text')!)` traz a mensagem intacta;
  - número sem dígitos lança `Error`.
- [ ] **Step 2:** Rodar `npm test`. Esperado: FAIL.
- [ ] **Step 3:** Implementar. Remover os não-dígitos com `/\D/g` e usar `encodeURIComponent`. As mensagens são copiadas literalmente das Global Constraints.
- [ ] **Step 4:** Rodar `npm test`. Esperado: PASS.
- [ ] **Step 5: Commit:** `feat: links de WhatsApp com mensagem pronta`

### Task 3: Matemática dos capítulos

**Files:** Create `src/scene/chapters.ts`; Test `src/scene/chapters.test.ts`

**Interfaces:**
- Produces:
  - `chapterAt(progress: number, count: number): { index: number; local: number }`. `progress` vai de 0 a 1 e é limitado a esse intervalo; `local` vai de 0 a 1 dentro do capítulo. O último trecho é o **capítulo de alinhamento**, então o total de trechos é `count + 1`.
  - `rotationAt(progress: number, count: number): number`. Radianos em `rotation.y`; uma volta completa (`2π`) por capítulo de sabor.
  - `lineupPositions(count: number, spacing: number): number[]`. Posições x centradas em 0.

- [ ] **Step 1: Testes que falham**:
  - `chapterAt(0, 6)` → `{index:0, local:0}`;
  - `chapterAt(1, 6).index === 6` (alinhamento);
  - `chapterAt(0.5, 6).index === 3`;
  - `chapterAt(-1, 6)` e `chapterAt(2, 6)` limitam o progresso;
  - `chapterAt(0.3, 0)` → `{index:0, local:0}`, sem NaN;
  - `rotationAt(1/7, 6)` ≈ `2π`;
  - `lineupPositions(3, 1)` → `[-1, 0, 1]`; `lineupPositions(1, 1)` → `[0]`; `lineupPositions(0, 1)` → `[]`;
  - a soma de `lineupPositions(9, 0.8)` ≈ 0.
- [ ] **Step 2:** Rodar `npm test`. Esperado: FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Rodar `npm test`. Esperado: PASS.
- [ ] **Step 5: Commit:** `feat: matemática de capítulos da cena`

### Task 4: Geometria do saquinho

**Files:** Create `src/scene/pouchGeometry.ts`; Test `src/scene/pouchGeometry.test.ts`

**Interfaces:**
- Produces: `createPouchGeometry(opts?: { width?: number; height?: number; bulge?: number; segX?: number; segY?: number }): THREE.BufferGeometry`.
  - Padrões: `width 1`, `height 1.75` (proporção do saquinho real), `bulge 0.12`, `segX 32`, `segY 48`.
  - Frente e verso ficam num único mesh com 2 grupos de material: grupo 0 = frente, grupo 1 = verso.
  - UVs de 0 a 1 em cada face.

- [ ] **Step 1: Testes que falham**:
  - `geometry.groups.length === 2`;
  - a bounding box tem largura ≈ 1 e altura ≈ 1.75 (tolerância 0.01);
  - a profundidade máxima (z) no centro ≈ `bulge`, e nas bordas ≈ 0 (selado);
  - todos os UV ficam em [0,1].
- [ ] **Step 2:** Rodar `npm test`. Esperado: FAIL.
- [ ] **Step 3:** Implementar. Usar dois `PlaneGeometry` subdivididos e deslocar z por `bulge * sin(πu) * sin(πv)`, com sinal + na frente e − no verso. Juntar com `mergeGeometries(..., true)` de `three/examples/jsm/utils/BufferGeometryUtils.js`. A serrilha do selo (topo e base) vai na textura, não na geometria.
- [ ] **Step 4:** Rodar `npm test`. Esperado: PASS.
- [ ] **Step 5: Commit:** `feat: geometria procedural do saquinho`

### Task 5: Texturas (recorte da referência + provisórias)

**Files:**
- Create `scripts/recortar-referencia.mjs`, `public/sabores/` (6 PNGs de frente gerados pelo script)
- Create `src/scene/textures.ts`; Test `src/scene/textures.test.ts`

**Interfaces:**
- Consumes: `Sabor`
- Produces:
  - `texturaSabor(sabor: Sabor, lado: 'frente' | 'verso'): Promise<THREE.Texture>`. Carrega `sabor.textura[lado]`; se ela faltar ou falhar, devolve `texturaProvisoria`.
  - `texturaProvisoria(sabor: Sabor, lado): THREE.CanvasTexture`. Canvas 512×896, fundo `sabor.cor`, serrilha branca no topo e na base, "ALOHA" + `sabor.nome` no centro e folhas estilizadas no topo.

- [ ] **Step 1:** Escrever o script. Com `sharp`, ele recorta os 6 saquinhos de `docs/superpowers/specs/assets/sabores-referencia.png` em caixas fixas, levemente inclinadas (medir na imagem: cerca de 75 px de largura cada, entre y≈165 e y≈420), para `public/sabores/<slug>-frente.png`. Rodar `node scripts/recortar-referencia.mjs` e conferir os 6 arquivos visualmente.
- [ ] **Step 2:** Apontar `textura.frente` dos 6 ativos para `/sabores/<slug>-frente.png`. O verso fica sem arte, para usar a provisória (spec §8.1).
- [ ] **Step 3: Testes que falham** (jsdom; mock de `HTMLCanvasElement.getContext` se preciso):
  - `texturaSabor({...coco, textura: undefined}, 'frente')` resolve uma `CanvasTexture`;
  - URL inexistente também resolve a provisória, sem rejeitar.
- [ ] **Step 4:** Rodar `npm test`. Esperado: FAIL. Depois implementar e rodar de novo. Esperado: PASS.
- [ ] **Step 5: Commit:** `feat: texturas dos sabores com provisória`

### Task 6: Nível de qualidade

**Files:** Create `src/lib/quality.ts`; Test `src/lib/quality.test.ts`

**Interfaces:**
- Produces:
  - `type Qualidade = 'alta' | 'baixa' | 'estatica'`;
  - `detectarQualidade(env: { webgl: boolean; reducedMotion: boolean; larguraTela: number; memoriaGB?: number }): Qualidade`;
  - `envDoNavegador(): Parameters<typeof detectarQualidade>[0]`.

- [ ] **Step 1: Testes que falham**:
  - sem webgl → `'estatica'`;
  - reducedMotion → `'estatica'`;
  - `larguraTela < 768` ou `memoriaGB <= 4` → `'baixa'`;
  - desktop com webgl → `'alta'`.
- [ ] **Step 2:** Rodar. Esperado: FAIL. Implementar e rodar de novo. Esperado: PASS.
- [ ] **Step 3: Commit:** `feat: detecção de nível de qualidade`

### Task 7: Página HTML a partir do conteúdo (sem 3D)

**Files:**
- Create `src/ui/render.ts`, `src/ui/faq.ts`, `src/ui/menu.ts`
- Create `src/styles/base.css`, `src/styles/secoes.css`
- Modify `index.html` (meta tags OG/Twitter, `lang="pt-BR"`, fontes)
- Test `src/ui/render.test.ts`

**Interfaces:**
- Consumes: `site`, `saboresAtivos`, `linkWhatsApp`, `MSG`
- Produces:
  - `renderPagina(raiz: HTMLElement, conteudo: SiteContent): void`. Monta, nesta ordem: header, `#cena` (com `<canvas aria-hidden="true">`, a abertura, um `<article class="capitulo" data-slug>` por sabor ativo e o capítulo final), `#beneficios`, `#aprovou`, `#revenda`, `#duvidas`, footer e o botão flutuante `.wa-flutuante`.
  - `initFaq(raiz)`: acordeão com `aria-expanded`.
  - `initMenu(raiz)`: hambúrguer abaixo de 768 px.

- [ ] **Step 1: Testes que falham**:
  - existem 6 `article.capitulo`, e nenhum com `data-slug="sabor-7"`;
  - o botão do capítulo `maracuja` tem `href` contendo `wa.me/` e `encodeURIComponent('Maracujá')`;
  - existem link "Quero revender" com a mensagem de revenda e `.wa-flutuante`;
  - clicar numa pergunta do FAQ troca `aria-expanded` para `"true"`;
  - com 0 sabores ativos, `#cena` não é renderizado.
- [ ] **Step 2:** Rodar. Esperado: FAIL. Implementar e rodar de novo. Esperado: PASS.
- [ ] **Step 3:** Estilo.
  - Seções claras abaixo da cena, cards arredondados, verde e preto da marca.
  - Tipografia display bold divertida: escolha do builder, Google Fonts com `display=swap`.
  - Fotos de "Quem provou aprovou" e "Revenda" usam placeholders em `public/fotos/` (marcados TODO).
  - Rodar `npm run dev` e conferir no navegador, em largura 375 e 1440, que todas as seções aparecem e os links abrem o WhatsApp.
- [ ] **Step 4: Commit:** `feat: seções da página geradas do conteúdo`

### Task 8: Cena 3D + história da rolagem

**Files:**
- Create `src/scene/PouchScene.ts`, `src/scene/scrollStory.ts`
- Create `src/main.ts` (orquestra)
- Modify `src/styles/secoes.css` (cena sticky)

**Interfaces:**
- Consumes: `createPouchGeometry`, `texturaSabor`, `chapterAt`, `rotationAt`, `lineupPositions`, `detectarQualidade`, `renderPagina`
- Produces:
  - `class PouchScene { constructor(canvas: HTMLCanvasElement, sabores: Sabor[], q: Exclude<Qualidade,'estatica'>); setProgress(p: number): void; resize(): void; dispose(): void }`
  - `initScrollStory(cena: HTMLElement, scene: PouchScene | null, sabores: Sabor[]): () => void` (retorna cleanup)

- [ ] **Step 1:** Implementar o `PouchScene`.
  - Um mesh principal mais um mesh por sabor para o alinhamento.
  - `MeshPhysicalMaterial` com brilho plástico.
  - Luz traseira com intensidade 3 e luz de preenchimento fraca.
  - `pixelRatio`: `min(devicePixelRatio, 2)` em alta e 1 em baixa; sem sombras em baixa.
  - `setProgress`:
    - usa `chapterAt`;
    - aplica `rotationAt`;
    - troca a textura ao mudar de capítulo;
    - no capítulo de alinhamento, interpola os meshes laterais de fora da tela até `lineupPositions(n, 0.85)`, usando `local`.
- [ ] **Step 2:** Implementar `initScrollStory`.
  - A seção tem altura `(n + 1) * 100vh` e o quadro é `position: sticky`.
  - Um `ScrollTrigger` com `scrub` chama `scene.setProgress`.
  - Ao mudar `index`:
    - texto antigo: `gsap.to(old, {y:-20, opacity:0})`;
    - texto novo: entra com `delay: 0.15`;
    - fundo: `--cor-sabor` em 0.6 s (gradiente radial no CSS);
    - pontos: o ponto ativo é atualizado.
  - O Lenis é ligado ao `ScrollTrigger.update`.
  - `resize` e `orientationchange` chamam `scene.resize()` e `ScrollTrigger.refresh()`.
- [ ] **Step 3:** Ligar no `main.ts`.
  - `renderPagina`, depois `detectarQualidade(envDoNavegador())`.
  - `'estatica'` → sem `PouchScene` nem Lenis; os capítulos viram blocos empilhados com a imagem de frente.
  - Em `webglcontextlost`, cair para o modo estático.
- [ ] **Step 4: Verificar** com `npm run dev` e o navegador:
  - rolar a cena inteira em 1440×900, com 6 capítulos, cor e texto trocando e o alinhamento final com 6 saquinhos;
  - em 375×812, fluido e sem travar;
  - girar para 812×375, sem esticar;
  - em DevTools → Rendering → `prefers-reduced-motion: reduce`, modo estático;
  - mudar um modelo para `ativo: true` com nome "Teste": 7 capítulos e 7 no alinhamento; depois **reverter**.
  - `npm test` e `npm run build` precisam passar.
- [ ] **Step 5: Commit:** `feat: cena 3D do saquinho guiada pela rolagem`

### Task 9: Publicação

**Files:** Create `README.md` (como rodar, onde trocar número, sabores e artes, como ativar um sabor-modelo)

- [ ] **Step 1:** README com:
  - `npm i`, `npm run dev`, `npm test`, `npm run build`;
  - a seção "Trocar conteúdo", apontando para `src/content/site.ts` e `public/sabores/`.
- [ ] **Step 2:** `npm run build && npx vite preview`. Conferir o `dist/` funcionando.
- [ ] **Step 3: Commit:** `docs: README de manutenção`.
- [ ] **Step 4: Push.** `git push -u origin main`, **só com confirmação do dono**.
- [ ] **Step 5: Vercel.** O dono cria ou entra na conta Vercel e importa `oguguca/aloha-gelos` (preset Vite, padrão). Depois aponta o domínio `alohagelos.com.br` no painel da Vercel. Criar conta e mexer em DNS são passos dele.
