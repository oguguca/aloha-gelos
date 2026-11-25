import { BufferGeometry, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type PouchOpts = { width?: number; height?: number; bulge?: number; segX?: number; segY?: number };

/**
 * Saquinho procedural: dois planos subdivididos (frente e verso), selados
 * nas bordas e estufados no centro por `bulge * sin(πu) * sin(πv)`.
 * Grupo 0 = frente (+z), grupo 1 = verso (−z). UVs 0–1 em cada face.
 */
export function createPouchGeometry(opts: PouchOpts = {}): BufferGeometry {
  const { width = 1, height = 2.3, bulge = 0.12, segX = 32, segY = 80 } = opts;

  const face = (lado: 1 | -1) => {
    const p = new PlaneGeometry(width, height, segX, segY);
    // O verso olha para −z; girar mantém a arte legível vista de trás.
    if (lado === -1) p.rotateY(Math.PI);
    const pos = p.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) / width + 0.5;
      const v = pos.getY(i) / height + 0.5;
      pos.setZ(i, lado * bulge * Math.sin(Math.PI * u) * Math.sin(Math.PI * v));
    }
    p.computeVertexNormals();
    return p;
  };

  const g = mergeGeometries([face(1), face(-1)], true);
  if (!g) throw new Error('Falha ao montar a geometria do saquinho');
  return g;
}

/** Altura/largura padrão da malha (saquinho real do Coco). */
export const PROPORCAO_MALHA = 2.3;

/** Quanto esticar a altura da malha para a arte não deformar (mockups têm proporções diferentes). */
export function fatorAltura(arteLargura: number, arteAltura: number): number {
  if (!arteLargura || !arteAltura) return 1;
  // Recortes antigos (muito estreitos) não podem esticar o saquinho além da altura padrão.
  return Math.min(1, arteAltura / arteLargura / PROPORCAO_MALHA);
}
