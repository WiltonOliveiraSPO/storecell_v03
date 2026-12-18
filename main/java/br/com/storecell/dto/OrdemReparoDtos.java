/*
 * Descrição: Define os formatos de entrada e saída da API para ordens de reparo.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import br.com.storecell.entity.StatusOrdemReparo;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public final class OrdemReparoDtos {

    private OrdemReparoDtos() {
    }

    public record Request(
            @NotNull @Positive Integer clienteId,
            @Positive Integer servicoId,
            LocalDate dataPrevisaoEntrega,
            LocalDateTime dataConclusao,
            @NotBlank @Size(max = 100) String dispositivoModelo,
            @NotBlank String problemaRelatado,
            StatusOrdemReparo status,
            @NotNull @DecimalMin("0.00") @Digits(integer = 8, fraction = 2) BigDecimal valorTotal,
            String observacoes) {
    }

    public record Response(
            Integer ordemId,
            Integer clienteId,
            Integer servicoId,
            LocalDateTime dataEntrada,
            LocalDate dataPrevisaoEntrega,
            LocalDateTime dataConclusao,
            String dispositivoModelo,
            String problemaRelatado,
            StatusOrdemReparo status,
            BigDecimal valorTotal,
            String observacoes) {
    }
}
