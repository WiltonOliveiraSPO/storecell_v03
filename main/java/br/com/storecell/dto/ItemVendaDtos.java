/*
 * Descrição: Define os formatos de entrada e saída da API para itens de venda.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public final class ItemVendaDtos {

    private ItemVendaDtos() {
    }

    public record Request(
            @NotNull @Positive Integer vendaId,
            @NotNull @Positive Integer produtoId,
            @NotNull @Min(1) Integer quantidade,
            @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal precoUnitario) {
    }

    public record Response(
            Integer itemVendaId,
            Integer vendaId,
            Integer produtoId,
            Integer quantidade,
            BigDecimal precoUnitario) {
    }
}
