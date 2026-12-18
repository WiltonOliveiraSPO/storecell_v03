/*
 * Descrição: Fornece as operações de persistência JPA para itens de venda.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.storecell.entity.ItemVenda;

public interface ItemVendaRepository extends JpaRepository<ItemVenda, Integer> {
}
