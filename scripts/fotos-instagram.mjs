// Prepara as fotos da grade do Instagram: corta em retrato 4:5 focando nas pessoas,
// redimensiona para 720×900 e comprime em JPEG.
// Uso: node scripts/fotos-instagram.mjs <pasta-origem> arquivo1.jpg arquivo2.jpg@top ...
// Sufixo @top/@center força a posição do corte quando o automático corta rostos.
// Saída: public/instagram/01.jpg, 02.jpg, ... na ordem dos arquivos.
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const [origem, ...arquivos] = process.argv.slice(2);
if (!origem || !arquivos.length) {
  console.error('Uso: node scripts/fotos-instagram.mjs <pasta-origem> a.jpg b.jpg ...');
  process.exit(1);
}

await mkdir('public/instagram', { recursive: true });
for (const [i, arg] of arquivos.entries()) {
  const [nome, pos] = arg.split('@');
  const saida = `public/instagram/${String(i + 1).padStart(2, '0')}.jpg`;
  await sharp(path.join(origem, nome))
    .rotate()
    .resize(720, 900, { fit: 'cover', position: pos ?? sharp.strategy.attention })
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(saida);
  console.log('ok', saida, '<-', arg);
}
