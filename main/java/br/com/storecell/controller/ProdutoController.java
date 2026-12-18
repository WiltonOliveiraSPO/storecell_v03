/*
 * Descrição: Expõe os endpoints REST de gerenciamento do catálogo e do estoque de produtos.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.storecell.dto.ProdutoDtos;
import br.com.storecell.service.ProdutoService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/produtos")
public class ProdutoController {

    private final ProdutoService service;

    public ProdutoController(ProdutoService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProdutoDtos.Response> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public ProdutoDtos.Response buscar(@PathVariable Integer id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<ProdutoDtos.Response> criar(@Valid @RequestBody ProdutoDtos.Request request) {
        ProdutoDtos.Response response = service.criar(request);
        return ResponseEntity.created(URI.create("/api/produtos/" + response.produtoId())).body(response);
    }

    @PutMapping("/{id}")
    public ProdutoDtos.Response atualizar(
            @PathVariable Integer id,
            @Valid @RequestBody ProdutoDtos.Request request) {
        return service.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Integer id) {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
