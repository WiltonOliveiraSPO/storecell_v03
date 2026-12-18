/*
 * Descrição: Fornece as operações de persistência JPA para vendas.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.storecell.entity.Venda;

public interface VendaRepository extends JpaRepository<Venda, Integer> {
}
