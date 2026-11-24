import type { Sabor } from '../content/types';

const HEX = /^#[0-9a-f]{6}$/i;

export function saboresAtivos(lista: Sabor[]): Sabor[] {
  return lista.filter((s) => s.ativo);
}

/** Retorna mensagens de erro; lista vazia = conteúdo válido. */
export function validarSabores(lista: Sabor[]): string[] {
  const erros: string[] = [];
  const vistos = new Set<string>();
  for (const s of lista) {
    if (vistos.has(s.slug)) erros.push(`slug duplicado: ${s.slug}`);
    vistos.add(s.slug);
    if (!HEX.test(s.cor)) erros.push(`${s.slug}: cor inválida "${s.cor}"`);
    if (!HEX.test(s.corEscura)) erros.push(`${s.slug}: corEscura inválida "${s.corEscura}"`);
    if (s.ativo && !s.nome.trim()) erros.push(`${s.slug}: sabor ativo sem nome`);
  }
  return erros;
}
