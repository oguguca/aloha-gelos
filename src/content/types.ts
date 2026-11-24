export type Sabor = {
  slug: string;
  nome: string;
  frase: string;
  /** Cor principal da embalagem, hex `#rrggbb`. */
  cor: string;
  /** Tom escuro da cor, usado no gradiente de fundo da cena. */
  corEscura: string;
  /** Caminhos das artes. Se faltar, a cena usa uma textura provisória. */
  textura?: { frente?: string; verso?: string };
  /** Só sabores ativos aparecem no site. */
  ativo: boolean;
};

export type Beneficio = { icone: string; titulo: string; texto: string };
export type Pergunta = { pergunta: string; resposta: string };

export type SiteContent = {
  /** Número que recebe os pedidos. Pode ter máscara: só os dígitos são usados. */
  whatsapp: string;
  instagram: string;
  sabores: Sabor[];
  beneficios: Beneficio[];
  faq: Pergunta[];
  revenda: { titulo: string; texto: string };
};
