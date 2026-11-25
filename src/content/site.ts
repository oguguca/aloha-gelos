import type { Sabor, SiteContent } from './types';

/**
 * Para lançar um sabor-modelo: preencha nome, frase, cores e textura,
 * coloque as artes em public/sabores/ e mude `ativo` para true.
 * A cena 3D se ajusta sozinha à quantidade de sabores ativos.
 */
const modelo = (n: number): Sabor => ({
  slug: `sabor-${n}`,
  nome: '',
  frase: '',
  cor: '#7cc242',
  corEscura: '#1d3b12',
  ativo: false,
});

export const site: SiteContent = {
  // TODO: número real
  whatsapp: '5500000000000',
  instagram: 'https://www.instagram.com/aloha_gelos/',

  sabores: [
    {
      slug: 'apple',
      textura: { frente: '/sabores/apple-frente.png' },
      nome: 'Apple',
      frase: 'Maçã verde azedinha que acorda qualquer drink.',
      cor: '#3fa535',
      corEscura: '#0f3a0c',
      ativo: true,
    },
    {
      slug: 'pessego-morango',
      textura: { frente: '/sabores/pessego-morango-frente.png' },
      nome: 'Pêssego com Morango',
      frase: 'A dupla mais doce do verão, no seu copo.',
      cor: '#f2a23a',
      corEscura: '#4a2a06',
      ativo: true,
    },
    {
      slug: 'melancia',
      textura: { frente: '/sabores/melancia-frente.png' },
      nome: 'Melancia',
      frase: 'Refrescância de beira de praia em cada gole.',
      cor: '#d8262e',
      corEscura: '#3f070a',
      ativo: true,
    },
    {
      slug: 'coco',
      textura: { frente: '/sabores/coco-frente.png' },
      nome: 'Coco',
      frase: 'O clássico da Aloha: água de coco que vira gelo.',
      cor: '#7cc242',
      corEscura: '#1d3b12',
      ativo: true,
    },
    {
      slug: 'maracuja',
      textura: { frente: '/sabores/maracuja-frente.png' },
      nome: 'Maracujá',
      frase: 'Tropical, intenso e do jeito que o drink pede.',
      cor: '#f7c21c',
      corEscura: '#4a3805',
      ativo: true,
    },
    {
      slug: 'morango',
      textura: { frente: '/sabores/morango-frente.png' },
      nome: 'Morango',
      frase: 'Vermelhinho, docinho e sempre pronto pra festa.',
      cor: '#e4343f',
      corEscura: '#430a0f',
      ativo: true,
    },
    modelo(7),
    modelo(8),
    modelo(9),
  ],

  beneficios: [
    { icone: 'pacote', titulo: 'Prático e pronto pro uso', texto: 'Abriu, colocou no copo, pronto. Sem cortar fruta, sem bagunça.' },
    { icone: 'gota', titulo: 'Sabor que não aguado', texto: 'O gelo derrete e o drink fica mais saboroso, não mais fraco.' },
    { icone: 'relogio', titulo: 'Dura mais', texto: 'Gelo firme que segura o drink gelado por muito mais tempo.' },
    { icone: 'zap', titulo: 'Rápido e fácil de pedir', texto: 'Escolheu o sabor? Chama no WhatsApp e pronto.' },
  ],

  // TODO: textos definitivos com o dono
  faq: [
    { pergunta: 'O que é a Aloha Gelos?', resposta: 'Gelo saborizado em saquinho, feito pra deixar seu drink mais gelado e mais gostoso.' },
    { pergunta: 'Como faço um pedido?', resposta: 'É só tocar em qualquer botão de pedido. Ele abre o WhatsApp com a mensagem pronta.' },
    { pergunta: 'Quais sabores vocês têm?', resposta: 'Apple, Pêssego com Morango, Melancia, Coco, Maracujá e Morango. E vem mais por aí.' },
    { pergunta: 'Quero revender. Como funciona?', resposta: 'Chama a gente pelo botão "Quero revender" que explicamos condições e entrega na sua região.' },
  ],

  // Grade do Instagram: coloque as fotos em public/instagram/ e preencha `src`, ex.: '/instagram/01.jpg'.
  // TODO: 12 fotos reais do @aloha_gelos
  fotos: Array.from({ length: 12 }, (_, i) => ({ alt: `Foto ${i + 1} do Instagram da Aloha Gelos` })),

  revenda: {
    titulo: 'Leve Aloha pro seu negócio',
    texto: 'Bar, adega, quiosque ou distribuidora: o gelo saborizado que seus clientes vão pedir de novo.',
  },
};
