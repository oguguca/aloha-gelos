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
import { createPouchGeometry, fatorAltura } from './pouchGeometry';
import { texturaProvisoria, texturaSabor } from './textures';

type Par = { frente: Texture; verso: Texture };

/** O que a troca de sabor anima; o loop lê esses valores a cada quadro. */
type Estado = { giro: number; x: number; inclinacao: number; escala: number };

/** Cena 3D da vitrine: um saquinho no centro que, a cada troca, gira, sai de lado e volta com o novo sabor. */
export class PouchScene implements CenaSaquinho {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(32, 1, 0.1, 50);
  private saquinho: Mesh;
  private texturas: Par[];
  private saborAtual = 0;
  private estado: Estado = { giro: 0, x: 0, inclinacao: 0, escala: 1 };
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
        if (i === this.saborAtual) this.aplicar(i);
      });
    });

    this.saquinho = new Mesh(createPouchGeometry(), [this.material(), this.material()]);
    this.aplicar(0);
    this.scene.add(this.saquinho);
    this.luzes();

    this.observador = new IntersectionObserver(([e]) => (this.visivel = e.isIntersecting));
    this.observador.observe(canvas);

    this.resize();
    this.loop();
  }

  /** Gira o saquinho para fora pelo lado da direção, troca a arte e traz de volta pelo outro lado. */
  trocar(indice: number, direcao: 1 | -1): void {
    this.animacao?.progress(1).kill();
    const e = this.estado;
    this.animacao = gsap
      .timeline()
      .to(e, { giro: e.giro + direcao * Math.PI, x: -direcao * 1.6, inclinacao: direcao * 0.45, escala: 0.8, duration: 0.38, ease: 'power2.in' })
      .add(() => {
        this.saborAtual = indice;
        this.aplicar(indice);
        e.x = direcao * 1.6;
        e.inclinacao = -direcao * 0.45;
      })
      .to(e, { giro: e.giro + direcao * Math.PI * 2, x: 0, inclinacao: 0, escala: 1, duration: 0.7, ease: 'back.out(1.4)' });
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
    this.saquinho.geometry.dispose();
    (this.saquinho.material as Material[]).forEach((mt) => mt.dispose());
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

  private aplicar(i: number) {
    const [f, v] = this.saquinho.material as MeshStandardMaterial[];
    f.map = this.texturas[i].frente;
    v.map = this.texturas[i].verso;
    f.needsUpdate = v.needsUpdate = true;
    // Cada mockup tem sua proporção: a altura da malha acompanha a arte da frente.
    const img = f.map.image as { width?: number; height?: number } | undefined;
    this.saquinho.userData.fy = fatorAltura(img?.width ?? 0, img?.height ?? 0);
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
    const e = this.estado;
    const base = retrato ? 0.62 : 0.68;
    const s = base * e.escala;
    const p = this.saquinho;

    // Balanço suave em repouso, somado ao giro da troca.
    p.rotation.y = e.giro + Math.sin(t * 0.6) * 0.28;
    p.rotation.x = Math.sin(t * 0.8) * 0.05;
    p.rotation.z = e.inclinacao + Math.sin(t * 0.5) * 0.02;
    p.position.set(e.x, (retrato ? 0.05 : -0.22) + Math.sin(t * 1.2) * 0.05, 0);
    p.scale.set(s, s * ((p.userData.fy as number | undefined) ?? 1), s);
    // Afasta um pouco quando sai de lado, para dar profundidade.
    p.position.z = MathUtils.lerp(0, -0.8, Math.min(1, Math.abs(e.x) / 1.6));
  }
}
