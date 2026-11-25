import {
  AmbientLight,
  DirectionalLight,
  Group,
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
import { chapterAt, lineupPositions, rotationAt } from './chapters';
import { createPouchGeometry, fatorAltura } from './pouchGeometry';
import { texturaProvisoria, texturaSabor } from './textures';

type Par = { frente: Texture; verso: Texture };

const ESPACO = 0.95; // distância entre saquinhos no alinhamento final
const FORA = 7; // de onde os saquinhos entram (x)
const ease = (t: number) => 1 - Math.pow(1 - MathUtils.clamp(t, 0, 1), 3);

/** Cena 3D: um saquinho central que gira e troca de sabor, e o alinhamento final. */
export class PouchScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(32, 1, 0.1, 50);
  private principal: Mesh;
  private grupo = new Group();
  private fila: Mesh[] = [];
  private texturas: Par[];
  private progresso = 0;
  private saborAtual = -1;
  private raf = 0;
  private visivel = true;
  private observador: IntersectionObserver;
  private canvas: HTMLCanvasElement;
  private sabores: Sabor[];
  private q: Exclude<Qualidade, 'estatica'>;

  constructor(canvas: HTMLCanvasElement, sabores: Sabor[], q: Exclude<Qualidade, 'estatica'>) {
    this.canvas = canvas;
    this.sabores = sabores;
    this.q = q;
    this.renderer = new WebGLRenderer({ canvas, antialias: q === 'alta', alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(q === 'alta' ? Math.min(devicePixelRatio, 2) : 1);
    this.camera.position.set(0, 0, 6);

    // Começa com as provisórias para nunca mostrar um saquinho vazio; troca quando as artes carregam.
    this.texturas = sabores.map((s) => ({ frente: texturaProvisoria(s, 'frente'), verso: texturaProvisoria(s, 'verso') }));
    sabores.forEach((s, i) => {
      Promise.all([texturaSabor(s, 'frente'), texturaSabor(s, 'verso')]).then(([frente, verso]) => {
        this.texturas[i] = { frente, verso };
        this.aplicar(this.principal, i, true);
        if (i < this.fila.length) this.aplicar(this.fila[i], i);
      });
    });

    const geo = createPouchGeometry();
    this.principal = new Mesh(geo, [this.material(), this.material()]);
    this.grupo.add(this.principal);
    // Um saquinho na fila para cada sabor, exceto o último: ele é o próprio saquinho principal.
    for (let i = 0; i < sabores.length - 1; i++) {
      const m = new Mesh(geo, [this.material(), this.material()]);
      this.aplicar(m, i);
      m.visible = false;
      this.fila.push(m);
      this.grupo.add(m);
    }
    this.scene.add(this.grupo);
    this.luzes();

    this.observador = new IntersectionObserver(([e]) => (this.visivel = e.isIntersecting));
    this.observador.observe(canvas);

    this.resize();
    this.setProgress(0);
    this.loop();
  }

  setProgress(p: number): void {
    this.progresso = MathUtils.clamp(p, 0, 1);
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
    this.observador.disconnect();
    this.principal.geometry.dispose();
    [this.principal, ...this.fila].forEach((m) => (m.material as Material[]).forEach((mt) => mt.dispose()));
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

  private aplicar(m: Mesh, i: number, soSeAtual = false) {
    if (soSeAtual && i !== this.saborAtual) return;
    const [f, v] = m.material as MeshStandardMaterial[];
    f.map = this.texturas[i].frente;
    v.map = this.texturas[i].verso;
    f.needsUpdate = v.needsUpdate = true;
    // Cada mockup tem sua proporção: a altura da malha acompanha a arte da frente.
    const img = f.map.image as { width?: number; height?: number } | undefined;
    m.userData.fy = fatorAltura(img?.width ?? 0, img?.height ?? 0);
  }

  private escalar(m: Mesh, e: number) {
    m.scale.set(e, e * ((m.userData.fy as number | undefined) ?? 1), e);
  }

  private luzes() {
    this.scene.add(new AmbientLight(0xffffff, 0.9));
    const frente = new DirectionalLight(0xffffff, 1.4);
    frente.position.set(1.5, 2, 5);
    // Luz forte por trás: contorno brilhante sobre o fundo escuro.
    const tras = new DirectionalLight(0xffffff, 3);
    tras.position.set(0, 1.5, -4);
    const lado = new DirectionalLight(0xfff4d6, 3);
    lado.position.set(-4, 0.5, -2);
    this.scene.add(frente, tras, lado);
  }

  /** Largura visível no plano z=0, para encaixar a fila na tela. */
  private larguraVisivel() {
    const alt = 2 * Math.tan(MathUtils.degToRad(this.camera.fov / 2)) * this.camera.position.z;
    return alt * this.camera.aspect;
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.visivel) return;
    this.atualizar(performance.now() / 1000);
    this.renderer.render(this.scene, this.camera);
  };

  private atualizar(t: number) {
    const n = this.sabores.length;
    const { index, local } = chapterAt(this.progresso, n);
    const retrato = this.camera.aspect < 0.9;
    const largo = this.larguraVisivel();

    // Saquinho à direita do texto no desktop; acima do texto no celular.
    const baseX = retrato ? 0 : Math.min(largo * 0.12, 1.1);
    const baseY = retrato ? 0.55 : 0;
    const escala = retrato ? 0.62 : 0.8;

    const sabor = Math.min(index, n - 1);
    if (sabor !== this.saborAtual) {
      this.saborAtual = sabor;
      this.aplicar(this.principal, sabor);
    }

    const p = this.principal;
    p.rotation.y = rotationAt(this.progresso, n);
    p.rotation.x = Math.sin(t * 0.8) * 0.06;
    p.rotation.z = -0.03 + Math.sin(t * 0.6) * 0.015;

    if (index < n) {
      p.position.set(baseX, baseY + Math.sin(t * 1.2) * 0.05, 0);
      this.escalar(p, escala);
      this.fila.forEach((m) => (m.visible = false));
      return;
    }

    // Alinhamento final: todos lado a lado, encaixados na largura da tela.
    const k = ease(local * 1.4);
    const fator = Math.min(1, (largo * 0.92) / (n * ESPACO));
    const alvos = lineupPositions(n, ESPACO * fator);
    const y = retrato ? 0.3 : 0.2;
    const s = fator * (retrato ? 0.75 : 0.6);

    p.position.set(MathUtils.lerp(baseX, alvos[n - 1], k), MathUtils.lerp(baseY, y, k), 0);
    this.escalar(p, MathUtils.lerp(escala, s, k));
    p.rotation.y *= 1 - k;
    this.fila.forEach((m, i) => {
      m.visible = true;
      const de = i < (n - 1) / 2 ? -FORA : FORA;
      m.position.set(MathUtils.lerp(de, alvos[i], k), y + Math.sin(t * 1.2 + i) * 0.03, 0);
      this.escalar(m, s);
      m.rotation.set(Math.sin(t * 0.8 + i) * 0.05, (1 - k) * Math.PI * (de < 0 ? -1 : 1), -0.05);
    });
  }
}
