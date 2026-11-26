import { gsap } from 'gsap';
import {
  AmbientLight,
  DirectionalLight,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Texture,
  WebGLRenderer,
  type Material,
} from 'three';
import type { Sabor } from '../content/types';
import type { Qualidade } from '../lib/quality';
import type { CenaSaquinho } from './carrossel';
import { PROPORCAO_MALHA, createPouchGeometry, fatorAltura } from './pouchGeometry';
import { ANGULO_SAIDA, posicaoNaRoda } from './roda';
import { texturaProvisoria, texturaSabor } from './textures';

type Par = { frente: Texture; verso: Texture };

/** Posição de cada saquinho na roda; a troca anima o ângulo, o loop lê a cada quadro. */
type Estado = { angulo: number; giro: number };

/** Raio da roda (unidades da cena): grande, com o centro bem abaixo da tela. */
const RAIO = 5;

/**
 * Cena 3D da vitrine: dois saquinhos numa roda invisível. A cada troca a roda gira:
 * o atual desce em arco por um lado e o próximo sobe em arco pelo outro, ao mesmo tempo.
 */
export class PouchScene implements CenaSaquinho {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(32, 1, 0.1, 50);
  private saquinhos: [Mesh, Mesh];
  private estados: [Estado, Estado] = [
    { angulo: 0, giro: 0 },
    { angulo: ANGULO_SAIDA, giro: 0 },
  ];
  /** Qual dos dois saquinhos está no centro agora (0 ou 1). */
  private frente = 0;
  private texturas: Par[];
  private saborDe: [number, number] = [0, 0];
  private animacao: gsap.core.Timeline | null = null;
  private raf = 0;
  private visivel = true;
  private observador: IntersectionObserver;
  private canvas: HTMLCanvasElement;
  private q: Exclude<Qualidade, 'estatica'>;

  constructor(canvas: HTMLCanvasElement, sabores: Sabor[], q: Exclude<Qualidade, 'estatica'>) {
    this.canvas = canvas;
    this.q = q;
    this.renderer = new WebGLRenderer({ canvas, antialias: q === 'alta', alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(q === 'alta' ? Math.min(devicePixelRatio, 2) : 1);
    this.camera.position.set(0, 0, 6);

    // Começa com as provisórias para nunca mostrar um saquinho vazio; troca quando as artes carregam.
    this.texturas = sabores.map((s) => ({ frente: texturaProvisoria(s, 'frente'), verso: texturaProvisoria(s, 'verso') }));
    sabores.forEach((s, i) => {
      Promise.all([texturaSabor(s, 'frente'), texturaSabor(s, 'verso')]).then(([frente, verso]) => {
        this.texturas[i] = { frente, verso };
        this.saquinhos.forEach((m, k) => this.saborDe[k] === i && this.aplicar(m, i));
      });
    });

    const geo = createPouchGeometry();
    this.saquinhos = [new Mesh(geo, [this.material(), this.material()]), new Mesh(geo, [this.material(), this.material()])];
    this.saquinhos.forEach((m) => {
      this.aplicar(m, 0);
      this.scene.add(m);
    });
    this.saquinhos[1].visible = false;
    this.luzes();

    this.observador = new IntersectionObserver(([e]) => (this.visivel = e.isIntersecting));
    this.observador.observe(canvas);

    this.resize();
    this.loop();
  }

  /** Gira a roda: o atual desce pelo lado oposto à direção e o novo sobe pelo lado da direção. */
  trocar(indice: number, direcao: 1 | -1): void {
    this.animacao?.progress(1).kill();
    const sai = this.frente;
    const entra = 1 - sai;
    const [mSai, mEntra] = [this.saquinhos[sai], this.saquinhos[entra]];
    const [eSai, eEntra] = [this.estados[sai], this.estados[entra]];

    this.saborDe[entra] = indice;
    this.aplicar(mEntra, indice);
    eEntra.angulo = direcao * ANGULO_SAIDA;
    eEntra.giro = -direcao * 0.9;
    mEntra.visible = true;
    this.frente = entra;

    this.animacao = gsap
      .timeline({ onComplete: () => void (mSai.visible = false) })
      .to(eSai, { angulo: -direcao * ANGULO_SAIDA, giro: direcao * 0.9, duration: 0.9, ease: 'power2.inOut' }, 0)
      .to(eEntra, { angulo: 0, giro: 0, duration: 0.9, ease: 'power2.inOut' }, 0);
  }

  resize(): void {
    const w = this.canvas.clientWidth || innerWidth;
    const h = this.canvas.clientHeight || innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  dispose(): void {
    cancelAnimationFrame(this.raf);
    this.animacao?.kill();
    this.observador.disconnect();
    this.saquinhos[0].geometry.dispose();
    this.saquinhos.forEach((m) => (m.material as Material[]).forEach((mt) => mt.dispose()));
    this.texturas.forEach((t) => {
      t.frente.dispose();
      t.verso.dispose();
    });
    this.renderer.dispose();
  }

  private material(): Material {
    return this.q === 'alta'
      ? new MeshPhysicalMaterial({ roughness: 0.32, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.25, alphaTest: 0.5 })
      : new MeshStandardMaterial({ roughness: 0.4, metalness: 0, alphaTest: 0.5 });
  }

  private aplicar(m: Mesh, i: number) {
    const [f, v] = m.material as MeshStandardMaterial[];
    f.map = this.texturas[i].frente;
    v.map = this.texturas[i].verso;
    f.needsUpdate = v.needsUpdate = true;
    // Cada mockup tem sua proporção: a altura da malha acompanha a arte da frente.
    const img = f.map.image as { width?: number; height?: number } | undefined;
    m.userData.fy = fatorAltura(img?.width ?? 0, img?.height ?? 0);
  }

  private luzes() {
    this.scene.add(new AmbientLight(0xffffff, 0.9));
    const frente = new DirectionalLight(0xffffff, 1.4);
    frente.position.set(1.5, 2, 5);
    // Luz forte por trás: contorno brilhante sobre o fundo.
    const tras = new DirectionalLight(0xffffff, 3);
    tras.position.set(0, 1.5, -4);
    const lado = new DirectionalLight(0xfff4d6, 3);
    lado.position.set(-4, 0.5, -2);
    this.scene.add(frente, tras, lado);
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.visivel) return;
    this.atualizar(performance.now() / 1000);
    this.renderer.render(this.scene, this.camera);
  };

  private atualizar(t: number) {
    const retrato = this.camera.aspect < 0.9;
    // Altura visível no plano do saquinho (unidades da cena).
    const altura = 2 * Math.tan(MathUtils.degToRad(this.camera.fov / 2)) * this.camera.position.z;
    // Desktop: grande e apoiado embaixo, como produto em vitrine. Celular: menor, no meio.
    const s = retrato ? 0.62 : 0.86;

    this.saquinhos.forEach((p, k) => {
      if (!p.visible) return;
      const e = this.estados[k];
      const fy = (p.userData.fy as number | undefined) ?? 1;
      const alturaSaquinho = PROPORCAO_MALHA * s * fy;
      const centroY = retrato ? 0.1 : -altura / 2 + altura * 0.03 + alturaSaquinho / 2;
      const roda = posicaoNaRoda(e.angulo, RAIO);
      // Sem flutuar: só um giro lento e curto para o 3D continuar vivo.
      p.rotation.y = e.giro + Math.sin(t * 0.5) * 0.12;
      p.rotation.x = 0;
      p.rotation.z = roda.inclinacao;
      p.position.set(roda.x, centroY + roda.y, 0);
      p.scale.set(s, s * fy, s);
    });
  }
}
