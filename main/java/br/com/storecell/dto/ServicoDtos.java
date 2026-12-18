/*
 * Descrição: Define os formatos de entrada e saída da API para serviços e seus valores.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class ServicoDtos {

    private ServicoDtos() {
    }

    public record Request(
            @NotBlank @Size(max = 150) String nome,
            String descricao,
            @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal valor,
            @DecimalMin("0.00") @Digits(integer = 3, fraction = 2) BigDecimal tempoEstimadoHoras) {
    }

    public record Response(
            Integer servicoId,
            String nome,
            String descricao,
            BigDecimal valor,
            BigDecimal tempoEstimadoHoras) {
    }
}
