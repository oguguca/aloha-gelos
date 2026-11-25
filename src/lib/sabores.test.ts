import { describe, expect, it } from 'vitest';
import { site } from '../content/site';
import type { Sabor } from '../content/types';
import { saboresAtivos, validarSabores } from './sabores';

const base: Sabor = {
  slug: 'teste',
  nome: 'Teste',
  frase: 'Frase',
  cor: '#123456',
  corEscura: '#012345',
  ativo: true,
};

describe('conteúdo dos sabores', () => {
  it('tem os 9 sabores ativos na ordem do site', () => {
    expect(saboresAtivos(site.sabores).map((s) => s.slug)).toEqual([
      'apple',
      'pessego-morango',
      'melancia',
      'coco',
      'maracuja',
      'morango',
      'laranja',
      'limao',
      'pitaya',
    ]);
  });

  it('todo sabor ativo tem arte de frente', () => {
    expect(site.sabores).toHaveLength(9);
    expect(saboresAtivos(site.sabores).filter((s) => !s.textura?.frente)).toEqual([]);
  });

  it('o conteúdo real é válido', () => {
    expect(validarSabores(site.sabores)).toEqual([]);
  });
});

describe('validarSabores', () => {
  it('acusa slug duplicado', () => {
    expect(validarSabores([base, { ...base }])).not.toEqual([]);
  });

  it('acusa cor fora do formato hex', () => {
    expect(validarSabores([{ ...base, cor: 'verde' }])).not.toEqual([]);
  });

  it('acusa sabor ativo sem nome', () => {
    expect(validarSabores([{ ...base, nome: '' }])).not.toEqual([]);
  });

  it('aceita modelo inativo sem nome', () => {
    expect(validarSabores([{ ...base, nome: '', ativo: false }])).toEqual([]);
  });
});
