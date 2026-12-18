/*
 * Descrição: Expõe os endpoints REST para o cadastro e a consulta de serviços de reparo.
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

import br.com.storecell.dto.ServicoDtos;
import br.com.storecell.service.ServicoService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/servicos")
public class ServicoController {

    private final ServicoService service;

    public ServicoController(ServicoService service) {
        this.service = service;
    }

    @GetMapping
    public List<ServicoDtos.Response> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public ServicoDtos.Response buscar(@PathVariable Integer id) {
        return service.buscar(id);
    }

    @PostMapping
    public ResponseEntity<ServicoDtos.Response> criar(@Valid @RequestBody ServicoDtos.Request request) {
        ServicoDtos.Response response = service.criar(request);
        return ResponseEntity.created(URI.create("/api/servicos/" + response.servicoId())).body(response);
    }

    @PutMapping("/{id}")
    public ServicoDtos.Response atualizar(
            @PathVariable Integer id,
            @Valid @RequestBody ServicoDtos.Request request) {
        return service.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Integer id) {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
