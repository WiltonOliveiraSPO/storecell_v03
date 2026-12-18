/*
 * Descrição: Representa os estados permitidos de uma ordem e seus rótulos compatíveis com a API e o MySQL.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.entity;

import java.util.Arrays;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum StatusOrdemReparo {
    ABERTO("Aberto"),
    EM_REPARO("Em Reparo"),
    AGUARDANDO_PECA("Aguardando Peça"),
    PRONTO("Pronto"),
    ENTREGUE("Entregue");

    private final String valor;

    StatusOrdemReparo(String valor) {
        this.valor = valor;
    }

    @JsonValue
    public String getValor() {
        return valor;
    }

    @JsonCreator
    public static StatusOrdemReparo fromValor(String valor) {
        // Converte o rótulo persistido/recebido para o estado interno, rejeitando valores desconhecidos.
        return Arrays.stream(values())
                .filter(status -> status.valor.equals(valor))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Status de ordem de reparo inválido: " + valor));
    }
}
