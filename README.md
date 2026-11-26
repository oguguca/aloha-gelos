# Aloha Gelos — site

Site de uma página para a Aloha Gelos. Abre com uma vitrine 3D dos sabores: setas, teclado ou arrasto trocam o saquinho, e um círculo com a cor do próximo sabor cobre o fundo. Todo pedido sai pelo WhatsApp.

Feito com Vite + TypeScript, Three.js (3D) e GSAP (animações).

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173, atualiza sozinho ao salvar
npm test         # testes
npm run build    # gera a versão de produção em dist/
npm run preview  # abre a versão de produção localmente
```

## Trocar conteúdo

Quase tudo fica em [src/content/site.ts](src/content/site.ts):

| O quê | Onde |
|---|---|
| Número do WhatsApp | `whatsapp`. Pode ter máscara, como `+55 (11) 99999-9999`. **Hoje está um número de exemplo.** |
| Sabores (nome, frase, cores) | `sabores` |
| Benefícios, dúvidas, texto de revenda | `beneficios`, `faq`, `revenda` |
| Mensagens prontas do WhatsApp | [src/lib/whatsapp.ts](src/lib/whatsapp.ts) |

### Artes das embalagens

- Ficam em `public/sabores/<slug>-frente.png` e, opcionalmente, `<slug>-verso.png`.
- O tamanho ideal é **512×896 px** ou maior, na mesma proporção.
- Se um sabor não tiver arte, a cena desenha uma embalagem provisória com a cor e o nome dele.
- As artes atuais são recortes provisórios de baixa resolução, gerados por `node scripts/recortar-referencia.mjs`. Quando chegarem as artes da gráfica, basta substituir os arquivos.

### Ativar um dos 3 sabores-modelo

São 9 sabores no total, e 3 ficam como modelo (`sabor-7`, `sabor-8`, `sabor-9`, com `ativo: false`). Para lançar um deles:

1. Preencha `nome`, `frase`, `cor` e `corEscura` (cores hex `#rrggbb`).
2. Coloque a arte em `public/sabores/` e aponte `textura: { frente: '/sabores/<slug>-frente.png' }`.
3. Mude `ativo` para `true`.

A cena 3D (capítulos, pontos e alinhamento final) se ajusta sozinha. Rode `npm test`: ele avisa se faltar nome ou se a cor estiver em formato errado.

### Fotos da seção "Aloha no copo da galera" (Instagram)

- São 12 fotos num mosaico (6×4 no computador, 3 colunas no celular), cada uma uma única vez. A 1ª, 9ª e 11ª ficam grandes, e a 3ª, 5ª e 8ª ficam verticais: escolha a ordem em `fotos`.
- Coloque as fotos em `public/instagram/` no formato **retrato 4:5**, por exemplo 1080×1350.
- Em `fotos`, dentro de [src/content/site.ts](src/content/site.ts), preencha `src` e `alt` de cada uma:

  ```ts
  fotos: [
    { src: '/instagram/01.jpg', alt: 'Galera brindando com Aloha Melancia' },
    // ...
  ],
  ```

- Foto sem `src` aparece como um bloco na cor de um sabor.

### Imagem de compartilhamento

`public/og.png` aparece quando o link é enviado no WhatsApp ou no Instagram. Para gerar de novo: `node scripts/gerar-og.mjs`.

## Publicar (Vercel)

1. Entre em [vercel.com](https://vercel.com) e importe o repositório `oguguca/aloha-gelos`. O preset **Vite** já vem certo.
2. Cada `git push` na branch principal publica sozinho.
3. Para usar `alohagelos.com.br`, adicione o domínio em *Settings → Domains* na Vercel e siga as instruções de DNS no registro.br.

## Como o site decide o modo da cena

- **3D completo:** computador com WebGL.
- **3D leve:** celular ou aparelho com pouca memória (menos brilho, resolução menor).
- **Estático:** sem WebGL ou com "reduzir movimento" ligado no sistema. Os sabores aparecem como cartões com a foto da embalagem.

O código do 3D só é baixado quando vai ser usado.
