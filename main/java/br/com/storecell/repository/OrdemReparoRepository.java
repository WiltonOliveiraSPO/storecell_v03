/*
 * Descrição: Fornece as operações de persistência JPA para ordens de reparo.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import br.com.storecell.entity.OrdemReparo;

public interface OrdemReparoRepository extends JpaRepository<OrdemReparo, Integer> {
}
