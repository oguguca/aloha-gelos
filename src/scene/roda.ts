/**
 * Os saquinhos ficam numa roda grande cujo centro está abaixo da tela.
 * Ângulo 0 é o topo da roda (centro da vitrine); girar a roda faz o atual
 * descer por um lado enquanto o próximo sobe pelo outro.
 */

/** Quanto a roda gira em cada troca (rad): o suficiente para o saquinho sair da tela. */
export const ANGULO_SAIDA = 0.95;

export function posicaoNaRoda(angulo: number, raio: number): { x: number; y: number; inclinacao: number } {
  return {
    x: raio * Math.sin(angulo),
    y: raio * Math.cos(angulo) - raio,
    // Acompanha a tangente da roda: inclina para fora ao descer.
    inclinacao: -angulo,
  };
}
