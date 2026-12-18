/*
 * Descrição: Converte os estados Java da ordem para os rótulos ENUM usados pela coluna MySQL.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter
public class StatusOrdemReparoConverter implements AttributeConverter<StatusOrdemReparo, String> {

    @Override
    public String convertToDatabaseColumn(StatusOrdemReparo status) {
        return status == null ? null : status.getValor();
    }

    @Override
    public StatusOrdemReparo convertToEntityAttribute(String valor) {
        return valor == null ? null : StatusOrdemReparo.fromValor(valor);
    }
}
