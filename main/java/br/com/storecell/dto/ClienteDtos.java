/*
 * Descrição: Define os formatos de entrada e saída da API para dados de clientes.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class ClienteDtos {

    private ClienteDtos() {
    }

    public record Request(
            @NotBlank @Size(max = 100) String nome,
            @Size(max = 15) String telefone,
            @Email @Size(max = 100) String email,
            @Size(max = 14) String cpf) {
    }

    public record Response(
            Integer clienteId,
            String nome,
            String telefone,
            String email,
            String cpf,
            LocalDateTime dataCadastro) {
    }
}
