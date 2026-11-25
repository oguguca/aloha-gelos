import { describe, expect, it } from 'vitest';
import { createPouchGeometry, fatorAltura } from './pouchGeometry';

describe('createPouchGeometry', () => {
  const g = createPouchGeometry();
  const pos = g.getAttribute('position');

  it('tem dois grupos de material: frente e verso', () => {
    expect(g.groups).toHaveLength(2);
    expect(g.groups.map((gr) => gr.materialIndex)).toEqual([0, 1]);
  });

  it('tem a proporção do saquinho real (1 × 2.3)', () => {
    g.computeBoundingBox();
    const b = g.boundingBox!;
    expect(b.max.x - b.min.x).toBeCloseTo(1, 2);
    expect(b.max.y - b.min.y).toBeCloseTo(2.3, 2);
  });

  it('estufa no centro e fica selado nas bordas', () => {
    let zCentro = 0;
    let zBordaMax = 0;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = Math.abs(pos.getZ(i));
      if (Math.abs(x) < 1e-6 && Math.abs(y) < 1e-6) zCentro = Math.max(zCentro, z);
      if (Math.abs(Math.abs(x) - 0.5) < 1e-6 || Math.abs(Math.abs(y) - 1.15) < 1e-6) {
        zBordaMax = Math.max(zBordaMax, z);
      }
    }
    expect(zCentro).toBeCloseTo(0.12, 3);
    expect(zBordaMax).toBeLessThan(1e-6);
  });

  it('frente estufa para +z e verso para -z', () => {
    g.computeBoundingBox();
    expect(g.boundingBox!.max.z).toBeCloseTo(0.12, 3);
    expect(g.boundingBox!.min.z).toBeCloseTo(-0.12, 3);
  });

  it('UVs ficam em [0,1]', () => {
    const uv = g.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) {
      expect(uv.getX(i)).toBeGreaterThanOrEqual(0);
      expect(uv.getX(i)).toBeLessThanOrEqual(1);
      expect(uv.getY(i)).toBeGreaterThanOrEqual(0);
      expect(uv.getY(i)).toBeLessThanOrEqual(1);
    }
  });
});

describe('fatorAltura', () => {
  it('arte na mesma proporção da malha não muda a altura', () => {
    expect(fatorAltura(100, 230)).toBeCloseTo(1);
  });

  it('arte mais larga (1:1.8) achata o saquinho', () => {
    expect(fatorAltura(100, 180)).toBeCloseTo(1.8 / 2.3);
  });

  it('arte sem dimensão conhecida mantém 1', () => {
    expect(fatorAltura(0, 0)).toBe(1);
  });
});

describe('fatorAltura com recorte estreito', () => {
  it('nunca deixa o saquinho mais alto que a malha padrão', () => {
    expect(fatorAltura(60, 192)).toBe(1);
  });
});
