import { describe, expect, it } from 'vitest';
import { MSG, linkWhatsApp } from './whatsapp';

describe('linkWhatsApp', () => {
  it('usa só os dígitos de um número com máscara', () => {
    expect(linkWhatsApp('+55 (11) 97212-5554', 'oi')).toBe('https://wa.me/5511972125554?text=oi');
  });

  it('preserva acentos e emoji na mensagem', () => {
    const msg = MSG.sabor('Maracujá');
    const url = new URL(linkWhatsApp('5511', msg));
    expect(url.searchParams.get('text')).toBe(msg);
  });

  it('rejeita número sem dígitos', () => {
    expect(() => linkWhatsApp('(  ) -', 'oi')).toThrow(Error);
  });
});

describe('MSG', () => {
  it('mensagem por sabor', () => {
    expect(MSG.sabor('Maracujá')).toBe('Oi! Quero pedir o sabor Maracujá 🌴');
  });

  it('mensagens fixas do spec', () => {
    expect(MSG.geral).toBe('Oi! Quero fazer um pedido de Aloha Gelos 🌴');
    expect(MSG.revenda).toBe('Oi! Quero revender Aloha Gelos no meu negócio.');
  });
});
