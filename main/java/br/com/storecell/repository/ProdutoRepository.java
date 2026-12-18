/*
 * Descrição: Fornece as operações de persistência JPA para produtos.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.storecell.entity.Produto;

public interface ProdutoRepository extends JpaRepository<Produto, Integer> {
}
