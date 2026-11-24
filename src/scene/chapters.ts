const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Divide a rolagem em `count + 1` trechos: um por sabor e o último
 * para o alinhamento final. `local` é o progresso dentro do trecho.
 */
export function chapterAt(progress: number, count: number): { index: number; local: number } {
  if (count <= 0) return { index: 0, local: 0 };
  const trechos = count + 1;
  const pos = clamp01(progress) * trechos;
  const index = Math.min(trechos - 1, Math.floor(pos));
  return { index, local: pos - index };
}

/** rotation.y em radianos: uma volta por capítulo de sabor, parado no alinhamento. */
export function rotationAt(progress: number, count: number): number {
  if (count <= 0) return 0;
  const voltas = Math.min(clamp01(progress) * (count + 1), count);
  return voltas * 2 * Math.PI;
}

/** Posições x centradas em 0 para alinhar `count` saquinhos. */
export function lineupPositions(count: number, spacing: number): number[] {
  return Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * spacing);
}
