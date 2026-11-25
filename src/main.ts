import './styles/base.css';
import './styles/secoes.css';
import { site } from './content/site';
import { detectarQualidade, envDoNavegador } from './lib/quality';
import { saboresAtivos } from './lib/sabores';
import { validarNumero } from './lib/whatsapp';
import { initFaq } from './ui/faq';
import { initMenu } from './ui/menu';
import { renderPagina } from './ui/render';

const html = document.documentElement;
const app = document.querySelector<HTMLDivElement>('#app')!;
renderPagina(app, site);
if (import.meta.env.DEV) validarNumero(site.whatsapp).forEach((e) => console.warn('[aloha]', e));
initFaq(app);
initMenu(app);

const sabores = saboresAtivos(site.sabores);
const cena = app.querySelector<HTMLElement>('#cena');
const canvas = cena?.querySelector<HTMLCanvasElement>('canvas');
const q = detectarQualidade(envDoNavegador());

function modoEstatico() {
  html.classList.remove('modo-3d');
  html.classList.add('modo-estatico');
}

if (!cena || !canvas || q === 'estatica') {
  modoEstatico();
} else {
  html.classList.add('modo-3d');
  try {
    // 3D carregado sob demanda: o HTML aparece antes e o modo estático nem baixa o Three.js.
    const [{ PouchScene }, { initScrollStory }] = await Promise.all([
      import('./scene/PouchScene'),
      import('./scene/scrollStory'),
    ]);
    const scene = new PouchScene(canvas, sabores, q);
    const parar = initScrollStory(cena, scene, sabores);
    canvas.addEventListener('webglcontextlost', () => {
      parar();
      scene.dispose();
      modoEstatico();
    });
  } catch (erro) {
    console.error('[aloha] cena 3D indisponível, usando modo estático', erro);
    modoEstatico();
  }
}
