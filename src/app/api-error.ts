/*
 * Descrição: Extrai uma mensagem de erro útil das respostas HTTP do backend.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { HttpErrorResponse } from '@angular/common/http';

export function mensagemErro(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as { mensagem?: string; message?: string } | null;
    return body?.mensagem ?? body?.message ?? 'Não foi possível concluir a operação.';
  }
  return 'Ocorreu um erro inesperado. Tente novamente.';
}
