/*
 * Descrição: Expõe os endpoints REST para consultar e administrar vendas.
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

import br.com.storecell.dto.VendaDtos;
import br.com.storecell.service.VendaService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/vendas")
public class VendaController {

    private final VendaService service;

    public VendaController(VendaService service) {
        this.service = service;
    }

    @GetMapping
    public List<VendaDtos.Response> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public VendaDtos.Response buscar(@PathVariable Integer id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<VendaDtos.Response> criar(@Valid @RequestBody VendaDtos.Request request) {
        VendaDtos.Response response = service.criar(request);
        return ResponseEntity.created(URI.create("/api/vendas/" + response.vendaId())).body(response);
    }

    @PutMapping("/{id}")
    public VendaDtos.Response atualizar(
            @PathVariable Integer id,
            @Valid @RequestBody VendaDtos.Request request) {
        return service.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Integer id) {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
