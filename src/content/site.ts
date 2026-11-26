import type { SiteContent } from './types';

/**
 * Para adicionar um sabor: coloque o mockup em artes/originais/ e rode
 * node scripts/saquinho-png.mjs artes/originais/<slug>-mockup.png <slug>,
 * depois inclua a entrada abaixo. Use ativo: false para esconder sem apagar.
 * A cena 3D se ajusta sozinha à quantidade de sabores ativos.
 */
export const site: SiteContent = {
  // TODO: número real
  whatsapp: '5500000000000',
  instagram: 'https://www.instagram.com/aloha_gelos/',

  sabores: [
    {
      slug: 'coco',
      textura: { frente: '/sabores/coco-frente.png', verso: '/sabores/coco-frente.png' },
      nome: 'Coco',
      frase: 'O clássico da Aloha: água de coco que vira gelo.',
      cor: '#7cc242',
      corEscura: '#1d3b12',
      ativo: true,
    },
    {
      slug: 'apple',
      textura: { frente: '/sabores/apple-frente.png', verso: '/sabores/apple-frente.png' },
      nome: 'Apple',
      frase: 'Maçã verde azedinha que acorda qualquer drink.',
      cor: '#3fa535',
      corEscura: '#0f3a0c',
      ativo: true,
    },
    {
      slug: 'pessego-morango',
      textura: { frente: '/sabores/pessego-morango-frente.png', verso: '/sabores/pessego-morango-frente.png' },
      nome: 'Pêssego com Morango',
      palavraFundo: 'Pêssego',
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
      // Oculto até chegar o mockup em alta (o recorte atual fica borrado).
      ativo: false,
    },
    {
      slug: 'maracuja',
      textura: { frente: '/sabores/maracuja-frente.png' },
      nome: 'Maracujá',
      frase: 'Tropical, intenso e do jeito que o drink pede.',
      cor: '#f7c21c',
      corEscura: '#4a3805',
      // Oculto até chegar o mockup em alta (o recorte atual fica borrado).
      ativo: false,
    },
    {
      slug: 'morango',
      textura: { frente: '/sabores/morango-frente.png', verso: '/sabores/morango-frente.png' },
      nome: 'Morango',
      frase: 'Vermelhinho, docinho e sempre pronto pra festa.',
      cor: '#e4343f',
      corEscura: '#430a0f',
      ativo: true,
    },
    {
      slug: 'laranja',
      textura: { frente: '/sabores/laranja-frente.png', verso: '/sabores/laranja-frente.png' },
      nome: 'Laranja',
      frase: 'Cítrico na medida, cara de fim de tarde na praia.',
      cor: '#f28c1e',
      corEscura: '#4a2504',
      ativo: true,
    },
    {
      slug: 'limao',
      textura: { frente: '/sabores/limao-frente.png', verso: '/sabores/limao-frente.png' },
      nome: 'Limão',
      frase: 'Azedinho e refrescante, parceiro de toda caipirinha.',
      cor: '#8cc63f',
      corEscura: '#25400c',
      ativo: true,
    },
    {
      slug: 'pitaya',
      textura: { frente: '/sabores/pitaya-frente.png', verso: '/sabores/pitaya-frente.png' },
      nome: 'Pitaya',
      frase: 'Rosa, exótica e impossível de passar despercebida.',
      cor: '#c2268f',
      corEscura: '#3b0a2e',
      ativo: true,
    },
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
    { pergunta: 'Quais sabores vocês têm?', resposta: 'Coco (o tradicional), Apple, Pêssego com Morango, Morango, Laranja, Limão e Pitaya. E vem mais por aí.' },
    { pergunta: 'Quero revender. Como funciona?', resposta: 'Chama a gente pelo botão "Quero revender" que explicamos condições e entrega na sua região.' },
  ],

  // Grade do Instagram (fotos do @aloha_gelos em public/instagram/, retrato 4:5).
  // Para trocar: node scripts/fotos-instagram.mjs <pasta> a.jpg b.jpg ... e ajuste os textos abaixo.
  fotos: [
    // Ordem pensada para o mosaico: 1ª, 9ª e 11ª ficam grandes; 3ª, 5ª e 8ª ficam verticais.
    { src: '/instagram/01.jpg', alt: 'Três amigas brindando com drinks verdes no copo Aloha na fila de um show' },
    { src: '/instagram/04.jpg', alt: 'Garota mostrando o copo Aloha com drink vermelho, com o mar ao fundo' },
    { src: '/instagram/02.jpg', alt: 'Garota bebendo drink de laranja e segurando o saquinho Aloha sabor Laranja' },
    { src: '/instagram/05.jpg', alt: 'Duas amigas numa festa segurando saquinhos de Aloha Melancia' },
    { src: '/instagram/03.jpg', alt: 'Garota sorrindo na balada com um drink vermelho no copo Aloha' },
    { src: '/instagram/08.jpg', alt: 'MC cantando ao lado de uma mesa com bebidas e copos Aloha' },
    { src: '/instagram/09.jpg', alt: 'Equipe de uma adega segurando saquinhos e o balde da Aloha' },
    { src: '/instagram/07.jpg', alt: 'Garota mandando um beijo para o copo Aloha com drink amarelo, na praia' },
    { src: '/instagram/06.jpg', alt: 'Três amigos no píer segurando a bandeira da Aloha Gelo de Coco' },
    { src: '/instagram/11.jpg', alt: 'Garota numa festa segurando o saquinho Aloha Melancia' },
    { src: '/instagram/10.jpg', alt: 'Garota no mar com o saquinho Aloha e o gelo na taça' },
    { src: '/instagram/12.jpg', alt: 'Garota brindando com o copo Aloha em frente a balões vermelhos e amarelos' },
  ],

  revenda: {
    titulo: 'Leve Aloha pro seu negócio',
    texto: 'Bar, adega, quiosque ou distribuidora: o gelo saborizado que seus clientes vão pedir de novo.',
  },
};
