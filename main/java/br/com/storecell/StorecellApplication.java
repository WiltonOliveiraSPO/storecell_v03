/*
 * Descrição: Inicializa a aplicação Storecell e ativa a configuração automática do Spring Boot.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class StorecellApplication {

	public static void main(String[] args) {
		SpringApplication.run(StorecellApplication.class, args);
	}

}
