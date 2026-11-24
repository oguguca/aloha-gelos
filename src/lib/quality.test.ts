import { describe, expect, it } from 'vitest';
import { detectarQualidade } from './quality';

const desktop = { webgl: true, reducedMotion: false, larguraTela: 1440, memoriaGB: 8 };

describe('detectarQualidade', () => {
  it('sem WebGL → estática', () => {
    expect(detectarQualidade({ ...desktop, webgl: false })).toBe('estatica');
  });

  it('prefers-reduced-motion → estática', () => {
    expect(detectarQualidade({ ...desktop, reducedMotion: true })).toBe('estatica');
  });

  it('tela de celular → baixa', () => {
    expect(detectarQualidade({ ...desktop, larguraTela: 375 })).toBe('baixa');
  });

  it('pouca memória → baixa', () => {
    expect(detectarQualidade({ ...desktop, memoriaGB: 4 })).toBe('baixa');
  });

  it('desktop com WebGL → alta', () => {
    expect(detectarQualidade(desktop)).toBe('alta');
    expect(detectarQualidade({ ...desktop, memoriaGB: undefined })).toBe('alta');
  });
});
