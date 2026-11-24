// Prévia provisória enquanto o site é construído. Substituída na Task 8.
import { site } from './content/site';
import { saboresAtivos } from './lib/sabores';

const app = document.querySelector<HTMLDivElement>('#app')!;
document.body.style.cssText = 'margin:0;font-family:system-ui,sans-serif;background:#0b0f0a;color:#fff';
app.innerHTML = `
  <main style="padding:40px;max-width:960px;margin:auto">
    <h1 style="margin:0 0 4px">🌴 Aloha Gelos — em construção</h1>
    <p style="opacity:.7;margin:0 0 32px">Esta página atualiza sozinha a cada etapa.</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:16px">
      ${saboresAtivos(site.sabores)
        .map(
          (s) => `<div style="border-radius:16px;padding:20px;min-height:120px;
            background:radial-gradient(circle at 50% 30%, ${s.cor}, ${s.corEscura})">
            <strong>${s.nome}</strong></div>`,
        )
        .join('')}
    </div>
  </main>`;
