import { CanvasTexture, SRGBColorSpace, Texture, TextureLoader } from 'three';
import type { Sabor } from '../content/types';

export type Lado = 'frente' | 'verso';
type Carregar = (url: string) => Promise<Texture>;

const W = 512;
const H = 1280; // proporção do saquinho real (1 : 2,5)
const loader = new TextureLoader();
const carregarPadrao: Carregar = (url) => loader.loadAsync(url);

/** Arte do sabor; se faltar ou falhar ao carregar, usa a textura provisória. */
export async function texturaSabor(sabor: Sabor, lado: Lado, carregar: Carregar = carregarPadrao): Promise<Texture> {
  const url = sabor.textura?.[lado];
  if (!url) return texturaProvisoria(sabor, lado);
  try {
    const t = await carregar(url);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  } catch {
    return texturaProvisoria(sabor, lado);
  }
}

/** Embalagem genérica da marca desenhada em canvas: cor do sabor, selo serrilhado, folhas, logo e nome. */
export function texturaProvisoria(sabor: Sabor, lado: Lado): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (ctx) desenhar(ctx, sabor, lado);
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function desenhar(ctx: CanvasRenderingContext2D, sabor: Sabor, lado: Lado) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, sabor.cor);
  grad.addColorStop(1, sabor.corEscura);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Folhas de coqueiro no topo
  ctx.fillStyle = '#1f7a2a';
  for (let i = 0; i < 7; i++) {
    const x = (i / 6) * W;
    ctx.beginPath();
    ctx.moveTo(x - 60, 40);
    ctx.quadraticCurveTo(x, 150 + (i % 2) * 40, x + 70, 60);
    ctx.quadraticCurveTo(x, 90, x - 60, 40);
    ctx.fill();
  }

  // Selo serrilhado no topo e na base
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const dente = 16;
  for (const y of [0, H]) {
    const dir = y === 0 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += dente) {
      ctx.lineTo(x + dente / 2, y + dir * 22);
      ctx.lineTo(x + dente, y);
    }
    ctx.lineTo(W, y);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#111';
  ctx.font = '900 110px system-ui, sans-serif';
  ctx.fillText('ALOHA', W / 2, 430);
  ctx.fillStyle = '#fff';
  ctx.font = '800 54px system-ui, sans-serif';
  ctx.fillText(sabor.nome || 'Em breve', W / 2, lado === 'frente' ? 800 : 760);
  ctx.font = '600 30px system-ui, sans-serif';
  ctx.fillText(lado === 'frente' ? 'GELO SABORIZADO' : 'Essencial no seu drink', W / 2, 880);
}
