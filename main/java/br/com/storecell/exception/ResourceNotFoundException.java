/*
 * Descrição: Representa a ausência de um registro solicitado por identificador.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.exception;

public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String resource, Integer id) {
        super(resource + " não encontrado(a) para o id " + id + ".");
    }
}
