import { describe, expect, it } from 'vitest';
import { chapterAt, lineupPositions, rotationAt } from './chapters';

describe('chapterAt', () => {
  it('começa no primeiro capítulo', () => {
    expect(chapterAt(0, 6)).toEqual({ index: 0, local: 0 });
  });

  it('termina no capítulo de alinhamento (índice = count)', () => {
    expect(chapterAt(1, 6).index).toBe(6);
  });

  it('meio da rolagem com 6 sabores (7 trechos) cai no capítulo 3', () => {
    expect(chapterAt(0.5, 6).index).toBe(3);
  });

  it('limita progresso fora de [0,1]', () => {
    expect(chapterAt(-1, 6)).toEqual(chapterAt(0, 6));
    expect(chapterAt(2, 6)).toEqual(chapterAt(1, 6));
  });

  it('local vai de 0 a 1 dentro do capítulo', () => {
    const c = chapterAt(1.5 / 7, 6);
    expect(c.index).toBe(1);
    expect(c.local).toBeCloseTo(0.5);
  });

  it('sem sabores não gera NaN', () => {
    expect(chapterAt(0.3, 0)).toEqual({ index: 0, local: 0 });
  });
});

describe('rotationAt', () => {
  it('uma volta completa por capítulo de sabor', () => {
    expect(rotationAt(1 / 7, 6)).toBeCloseTo(2 * Math.PI);
  });

  it('não gira mais no capítulo de alinhamento', () => {
    expect(rotationAt(1, 6)).toBeCloseTo(rotationAt(6 / 7, 6));
  });

  it('sem sabores fica parado', () => {
    expect(rotationAt(0.5, 0)).toBe(0);
  });
});

describe('lineupPositions', () => {
  it('centraliza em 0', () => {
    expect(lineupPositions(3, 1)).toEqual([-1, 0, 1]);
    expect(lineupPositions(1, 1)).toEqual([0]);
    expect(lineupPositions(0, 1)).toEqual([]);
  });

  it('soma ≈ 0 com 9 sabores', () => {
    const soma = lineupPositions(9, 0.8).reduce((a, b) => a + b, 0);
    expect(soma).toBeCloseTo(0);
  });
});
