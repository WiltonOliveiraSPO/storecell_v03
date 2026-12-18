/*
 * Descrição: Expõe os endpoints REST para administrar itens associados às vendas.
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

import br.com.storecell.dto.ItemVendaDtos;
import br.com.storecell.service.ItemVendaService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/itens-venda")
public class ItemVendaController {

    private final ItemVendaService service;

    public ItemVendaController(ItemVendaService service) {
        this.service = service;
    }

    @GetMapping
    public List<ItemVendaDtos.Response> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public ItemVendaDtos.Response buscar(@PathVariable Integer id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<ItemVendaDtos.Response> criar(@Valid @RequestBody ItemVendaDtos.Request request) {
        ItemVendaDtos.Response response = service.criar(request);
        return ResponseEntity.created(URI.create("/api/itens-venda/" + response.itemVendaId())).body(response);
    }

    @PutMapping("/{id}")
    public ItemVendaDtos.Response atualizar(
            @PathVariable Integer id,
            @Valid @RequestBody ItemVendaDtos.Request request) {
        return service.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Integer id) {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
