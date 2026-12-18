/*
 * Descrição: Fornece as operações de persistência JPA para serviços.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.storecell.entity.Servico;

public interface ServicoRepository extends JpaRepository<Servico, Integer> {
}
