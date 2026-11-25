// Recorta o saquinho de uma arte de divulgação usando uma máscara com o contorno do sachê
// (selo serrilhado em cima e embaixo) e gera:
//   1. <slug>-para-ia.png: saquinho centralizado em fundo azul chroma 1024×1536, para gerar o vídeo de giro na IA
//      (azul porque nenhum sabor usa azul: depois o fundo sai do vídeo sem apagar partes do saquinho);
//   2. public/sabores/<slug>-frente.png: textura da frente para a cena 3D, com fundo transparente.
// Uso: node scripts/preparar-saquinho.mjs <imagem> <slug> <left> <top> <width> <height> [saida-ia-dir] [cor-fundo]
import sharp from 'sharp';

const [img, slug, l, t, w, h, saidaIa = '.', fundo = '#0033ff'] = process.argv.slice(2);
const caixa = { left: +l, top: +t, width: +w, height: +h };
if (!img || !slug || Object.values(caixa).some(Number.isNaN)) {
  console.error('Uso: node scripts/preparar-saquinho.mjs <imagem> <slug> <left> <top> <width> <height> [saida-ia-dir]');
  process.exit(1);
}

// Contorno do sachê: dentes de 10px no topo e na base, laterais retas.
const W = caixa.width;
const H = caixa.height;
const dente = 10;
const pts = [];
for (let x = 0; x <= W; x += dente) pts.push(`${x},${x % (dente * 2) ? 0 : dente * 0.7}`);
for (let x = W; x >= 0; x -= dente) pts.push(`${x},${x % (dente * 2) ? H : H - dente * 0.7}`);
const mascara = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><polygon points="${pts.join(' ')}" fill="#fff"/></svg>`,
);

const recorte = await sharp(img)
  .extract(caixa)
  .composite([{ input: mascara, blend: 'dest-in' }])
  .png()
  .toBuffer();

// Textura da frente (proporção real do saquinho)
await sharp(recorte).resize(512, Math.round((512 * H) / W), { kernel: 'lanczos3' }).png().toFile(`public/sabores/${slug}-frente.png`);

// Imagem para a IA: fundo chroma, saquinho ocupando ~85% da altura
const alvoH = 1300;
const alvoW = Math.round((alvoH * W) / H);
const saquinho = await sharp(recorte).resize(alvoW, alvoH, { kernel: 'lanczos3' }).toBuffer();
await sharp({ create: { width: 1024, height: 1536, channels: 3, background: fundo } })
  .composite([{ input: saquinho, left: Math.round((1024 - alvoW) / 2), top: Math.round((1536 - alvoH) / 2) }])
  .png()
  .toFile(`${saidaIa}/${slug}-para-ia.png`);

console.log('ok', `public/sabores/${slug}-frente.png`, `${saidaIa}/${slug}-para-ia.png`);
