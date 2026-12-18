/*
 * Descrição: Encaminha as rotas do painel Angular para a página inicial da aplicação.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class FrontendController {

    @GetMapping({
            "/",
            "/clientes",
            "/produtos",
            "/vendas",
            "/reparos",
            "/consultas/clientes",
            "/consultas/vendas",
            "/consultas/reparos"
    })
    public String encaminharParaAplicacao() {
        return "forward:/index.html";
    }
}
