export const MSG = {
  geral: 'Oi! Quero fazer um pedido de Aloha Gelos 🌴',
  revenda: 'Oi! Quero revender Aloha Gelos no meu negócio.',
  sabor: (nome: string) => `Oi! Quero pedir o sabor ${nome} 🌴`,
};

/** Número provisório em src/content/site.ts até o dono informar o real. */
export const NUMERO_EXEMPLO = '5500000000000';

/**
 * Número brasileiro para wa.me: 55 + DDD + 8 ou 9 dígitos (12 ou 13 dígitos no total).
 * Retorna mensagens de erro; lista vazia = número válido.
 */
export function validarNumero(numero: string): string[] {
  const d = numero.replace(/\D/g, '');
  if (d === NUMERO_EXEMPLO) return ['WhatsApp ainda é o número de exemplo: troque em src/content/site.ts'];
  const erros: string[] = [];
  if (!d.startsWith('55')) erros.push(`WhatsApp "${numero}" sem o 55 do Brasil na frente`);
  if (d.length !== 12 && d.length !== 13) erros.push(`WhatsApp "${numero}" deve ter 12 ou 13 dígitos com 55 + DDD`);
  return erros;
}

/** Link wa.me com mensagem pronta. Aceita número com máscara. */
export function linkWhatsApp(numero: string, mensagem: string): string {
  const digitos = numero.replace(/\D/g, '');
  if (!digitos) throw new Error(`Número de WhatsApp inválido: "${numero}"`);
  return `https://wa.me/${digitos}?text=${encodeURIComponent(mensagem)}`;
}
