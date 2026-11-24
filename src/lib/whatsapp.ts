export const MSG = {
  geral: 'Oi! Quero fazer um pedido de Aloha Gelos 🌴',
  revenda: 'Oi! Quero revender Aloha Gelos no meu negócio.',
  sabor: (nome: string) => `Oi! Quero pedir o sabor ${nome} 🌴`,
};

/** Link wa.me com mensagem pronta. Aceita número com máscara. */
export function linkWhatsApp(numero: string, mensagem: string): string {
  const digitos = numero.replace(/\D/g, '');
  if (!digitos) throw new Error(`Número de WhatsApp inválido: "${numero}"`);
  return `https://wa.me/${digitos}?text=${encodeURIComponent(mensagem)}`;
}
