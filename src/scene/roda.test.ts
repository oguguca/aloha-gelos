import { describe, expect, it } from 'vitest';
import { ANGULO_SAIDA, posicaoNaRoda } from './roda';

describe('posicaoNaRoda', () => {
  it('ângulo 0 = topo da roda, centro da tela, sem inclinação', () => {
    const p = posicaoNaRoda(0, 5);
    expect(p.x).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(0);
    expect(p.inclinacao).toBeCloseTo(0);
  });

  it('ângulo negativo desce pela esquerda e inclina para fora', () => {
    const p = posicaoNaRoda(-ANGULO_SAIDA, 5);
    expect(p.x).toBeLessThan(-3);
    expect(p.y).toBeLessThan(-1);
    expect(p.inclinacao).toBeGreaterThan(0);
  });

  it('ângulo positivo sobe pela direita (simétrico)', () => {
    const esq = posicaoNaRoda(-0.5, 5);
    const dir = posicaoNaRoda(0.5, 5);
    expect(dir.x).toBeCloseTo(-esq.x);
    expect(dir.y).toBeCloseTo(esq.y);
    expect(dir.inclinacao).toBeCloseTo(-esq.inclinacao);
  });
});
