/*
 * Descrição: Define os formatos de entrada e saída da API para produtos e seus preços e estoque.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class ProdutoDtos {

    private ProdutoDtos() {
    }

    public record Request(
            @NotBlank @Size(max = 150) String nome,
            String descricao,
            @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal precoCusto,
            @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal precoVenda,
            @Min(0) Integer quantidadeEstoque,
            @Size(max = 50) String codigoBarras) {
    }

    public record Response(
            Integer produtoId,
            String nome,
            String descricao,
            BigDecimal precoCusto,
            BigDecimal precoVenda,
            Integer quantidadeEstoque,
            String codigoBarras,
            LocalDateTime dataCadastro) {
    }
}
