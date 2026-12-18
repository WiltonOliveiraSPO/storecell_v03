/*
 * Descrição: Define os formatos de entrada e saída da API para vendas e dados de pagamento.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public final class VendaDtos {

    private VendaDtos() {
    }

    public record Request(
            @Positive Integer clienteId,
            @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal valorTotal,
            @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal desconto,
            @NotBlank @Size(max = 50) String metodoPagamento) {
    }

    public record Response(
            Integer vendaId,
            Integer clienteId,
            LocalDateTime dataVenda,
            BigDecimal valorTotal,
            BigDecimal desconto,
            String metodoPagamento) {
    }
}
