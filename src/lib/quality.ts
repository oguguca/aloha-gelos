export type Qualidade = 'alta' | 'baixa' | 'estatica';
export type Ambiente = { webgl: boolean; reducedMotion: boolean; larguraTela: number; memoriaGB?: number };

export function detectarQualidade(env: Ambiente): Qualidade {
  if (!env.webgl || env.reducedMotion) return 'estatica';
  if (env.larguraTela < 768 || (env.memoriaGB !== undefined && env.memoriaGB <= 4)) return 'baixa';
  return 'alta';
}

export function envDoNavegador(): Ambiente {
  let webgl = false;
  try {
    const c = document.createElement('canvas');
    webgl = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    webgl = false;
  }
  return {
    webgl,
    reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    larguraTela: window.innerWidth,
    memoriaGB: (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
  };
}
