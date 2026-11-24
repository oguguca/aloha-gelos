import './styles/base.css';
import './styles/secoes.css';
import { site } from './content/site';
import { initFaq } from './ui/faq';
import { initMenu } from './ui/menu';
import { renderPagina } from './ui/render';

const app = document.querySelector<HTMLDivElement>('#app')!;
renderPagina(app, site);
initFaq(app);
initMenu(app);
document.documentElement.classList.add('modo-estatico');
