import { describe, expect, it } from 'vitest';
import { site } from '../content/site';
import { MSG, NUMERO_EXEMPLO, linkWhatsApp, validarNumero } from './whatsapp';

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

describe('validarNumero', () => {
  it('aceita celular brasileiro com 55 + DDD', () => {
    expect(validarNumero('+55 (11) 97212-5554')).toEqual([]);
    expect(validarNumero('551132125554')).toEqual([]);
  });

  it('acusa número sem o 55 do país (abriria a conversa errada)', () => {
    expect(validarNumero('11 97212-5554')).not.toEqual([]);
  });

  it('acusa o número de exemplo', () => {
    expect(validarNumero(NUMERO_EXEMPLO)).not.toEqual([]);
  });

  it('o número do site tem formato de número brasileiro', () => {
    // O número de exemplo passa aqui só no formato; o aviso de exemplo aparece no console em dev.
    const erros = validarNumero(site.whatsapp).filter((e) => !e.includes('exemplo'));
    expect(erros).toEqual([]);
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
