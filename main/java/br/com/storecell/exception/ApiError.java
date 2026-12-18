/*
 * Descrição: Estrutura o corpo JSON usado para informar erros da API ao cliente.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.exception;

import java.time.LocalDateTime;
import java.util.Map;

public record ApiError(
        LocalDateTime timestamp,
        int status,
        String erro,
        String mensagem,
        Map<String, String> detalhes) {
}
