/*
 * Descrição: Expõe os endpoints REST para consultar e administrar ordens de reparo.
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

import br.com.storecell.dto.OrdemReparoDtos;
import br.com.storecell.service.OrdemReparoService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/ordens-reparo")
public class OrdemReparoController {

    private final OrdemReparoService service;

    public OrdemReparoController(OrdemReparoService service) {
        this.service = service;
    }

    @GetMapping
    public List<OrdemReparoDtos.Response> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public OrdemReparoDtos.Response buscar(@PathVariable Integer id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<OrdemReparoDtos.Response> criar(
            @Valid @RequestBody OrdemReparoDtos.Request request) {
        OrdemReparoDtos.Response response = service.criar(request);
        return ResponseEntity.created(URI.create("/api/ordens-reparo/" + response.ordemId())).body(response);
    }

    @PutMapping("/{id}")
    public OrdemReparoDtos.Response atualizar(
            @PathVariable Integer id,
            @Valid @RequestBody OrdemReparoDtos.Request request) {
        return service.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Integer id) {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
