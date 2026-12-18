/*
 * Descrição: Expõe os endpoints REST de criação, consulta, atualização e exclusão de clientes.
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

import br.com.storecell.dto.ClienteDtos;
import br.com.storecell.service.ClienteService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteService service;

    public ClienteController(ClienteService service) {
        this.service = service;
    }

    @GetMapping
    public List<ClienteDtos.Response> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public ClienteDtos.Response buscar(@PathVariable Integer id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<ClienteDtos.Response> criar(@Valid @RequestBody ClienteDtos.Request request) {
        ClienteDtos.Response response = service.criar(request);
        return ResponseEntity.created(URI.create("/api/clientes/" + response.clienteId())).body(response);
    }

    @PutMapping("/{id}")
    public ClienteDtos.Response atualizar(
            @PathVariable Integer id,
            @Valid @RequestBody ClienteDtos.Request request) {
        return service.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Integer id) {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
