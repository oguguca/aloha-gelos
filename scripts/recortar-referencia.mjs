// Recorta a frente de cada saquinho da imagem promocional (provisório até chegar a arte em alta).
// Uso: node scripts/recortar-referencia.mjs
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const ORIGEM = 'docs/superpowers/specs/assets/sabores-referencia.png';
const DESTINO = 'public/sabores';

// Caixas medidas na imagem de 489×492 px (left, top, width, height).
const CAIXAS = {
  apple: { left: 28, top: 200, width: 66, height: 200 },
  'pessego-morango': { left: 96, top: 192, width: 64, height: 196 },
  melancia: { left: 160, top: 180, width: 72, height: 200 },
  coco: { left: 238, top: 186, width: 70, height: 196 },
  maracuja: { left: 308, top: 196, width: 68, height: 196 },
  morango: { left: 380, top: 210, width: 72, height: 196 },
};

await mkdir(DESTINO, { recursive: true });
for (const [slug, caixa] of Object.entries(CAIXAS)) {
  const saida = `${DESTINO}/${slug}-frente.png`;
  await sharp(ORIGEM).extract(caixa).resize(512, 896, { fit: 'fill', kernel: 'lanczos3' }).png().toFile(saida);
  console.log('ok', saida);
}
