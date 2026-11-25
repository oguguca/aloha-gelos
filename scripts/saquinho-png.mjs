// Usa um PNG de saquinho que JÁ tem fundo transparente (mockup em alta) e gera:
//   1. public/sabores/<slug>-frente.png: textura 3D, recortada no contorno do saquinho;
//   2. artes/ia/<slug>-para-ia.png: saquinho em fundo azul chroma 1024×1536, base para vídeo de giro na IA.
// Uso: node scripts/saquinho-png.mjs <imagem.png> <slug>
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const [img, slug] = process.argv.slice(2);
if (!img || !slug) {
  console.error('Uso: node scripts/saquinho-png.mjs <imagem.png> <slug>');
  process.exit(1);
}

const { data, info } = await sharp(img).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
// Pixels com fundo transparente guardam cor "lixo"; zera para não vazar brilho na textura.
let [x0, y0, x1, y1] = [info.width, info.height, 0, 0];
for (let y = 0; y < info.height; y++) {
  for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 4;
    if (data[i + 3] < 8) {
      data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
    } else if (data[i + 3] > 128) {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  }
}
const caixa = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
const recorte = await sharp(data, { raw: info }).extract(caixa).png().toBuffer();

await sharp(recorte)
  .resize(512, Math.round((512 * caixa.height) / caixa.width), { kernel: 'lanczos3' })
  .png()
  .toFile(`public/sabores/${slug}-frente.png`);

await mkdir('artes/ia', { recursive: true });
const alvoH = 1300;
const alvoW = Math.round((alvoH * caixa.width) / caixa.height);
const saquinho = await sharp(recorte).resize(alvoW, alvoH).toBuffer();
await sharp({ create: { width: 1024, height: 1536, channels: 3, background: '#0033ff' } })
  .composite([{ input: saquinho, left: Math.round((1024 - alvoW) / 2), top: Math.round((1536 - alvoH) / 2) }])
  .png()
  .toFile(`artes/ia/${slug}-para-ia.png`);

console.log('ok', slug, caixa, `proporção 1:${(caixa.height / caixa.width).toFixed(2)}`);
