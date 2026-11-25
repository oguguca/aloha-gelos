import { CanvasTexture, Texture } from 'three';
import { describe, expect, it } from 'vitest';
import type { Sabor } from '../content/types';
import { texturaProvisoria, texturaSabor } from './textures';

const coco: Sabor = { slug: 'coco', nome: 'Coco', frase: '', cor: '#7cc242', corEscura: '#1d3b12', ativo: true };

describe('texturaSabor', () => {
  it('sem arte usa a textura provisória', async () => {
    const t = await texturaSabor({ ...coco, textura: undefined }, 'frente');
    expect(t).toBeInstanceOf(CanvasTexture);
  });

  it('arte que falha ao carregar cai na provisória sem rejeitar', async () => {
    const carregar = () => Promise.reject(new Error('404'));
    const t = await texturaSabor({ ...coco, textura: { frente: '/nao-existe.png' } }, 'frente', carregar);
    expect(t).toBeInstanceOf(CanvasTexture);
  });

  it('arte que carrega é usada', async () => {
    const arte = new Texture();
    const carregar = () => Promise.resolve(arte);
    const t = await texturaSabor({ ...coco, textura: { frente: '/sabores/coco-frente.png' } }, 'frente', carregar);
    expect(t).toBe(arte);
  });
});

describe('texturaProvisoria', () => {
  it('gera canvas 512×1280 (proporção do saquinho)', () => {
    const t = texturaProvisoria(coco, 'verso');
    const img = t.image as HTMLCanvasElement;
    expect([img.width, img.height]).toEqual([512, 1280]);
  });
});
