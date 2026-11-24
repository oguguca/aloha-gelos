// Gera public/og.png (1200×630), a imagem que aparece ao compartilhar o link no WhatsApp/Instagram.
// Uso: node scripts/gerar-og.mjs
import sharp from 'sharp';

const W = 1200;
const H = 630;
const fundo = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><radialGradient id="g" cx="70%" cy="50%" r="70%">
    <stop offset="0" stop-color="#3fa535"/><stop offset=".55" stop-color="#0d3320"/><stop offset="1" stop-color="#06140c"/>
  </radialGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <text x="70" y="250" font-family="Arial Black, sans-serif" font-size="110" fill="#fff">Aloha</text>
  <text x="74" y="330" font-family="Arial, sans-serif" font-weight="700" font-size="44" fill="#fff">Gelo com sabor</text>
  <text x="74" y="384" font-family="Arial, sans-serif" font-weight="700" font-size="44" fill="#fff">pro seu drink</text>
  <text x="74" y="450" font-family="Arial, sans-serif" font-size="30" fill="#cfe9c9">6 sabores. Peça pelo WhatsApp.</text>
</svg>`);

const produtos = await sharp('docs/superpowers/specs/assets/sabores-referencia.png')
  .extract({ left: 20, top: 160, width: 450, height: 270 })
  .resize(520)
  .png()
  .toBuffer();

await sharp(fundo)
  .composite([{ input: produtos, left: 640, top: 165 }])
  .png()
  .toFile('public/og.png');
console.log('ok public/og.png');
