/*
 * Descrição: Coordena as operações de negócio CRUD e o mapeamento de clientes para DTOs.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.storecell.dto.ClienteDtos;
import br.com.storecell.entity.Cliente;
import br.com.storecell.exception.ResourceNotFoundException;
import br.com.storecell.repository.ClienteRepository;

@Service
@Transactional
public class ClienteService {

    private final ClienteRepository repository;

    public ClienteService(ClienteRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ClienteDtos.Response> listar() {
        return repository.findAll().stream().map(ClienteService::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ClienteDtos.Response buscar(Integer id) {
        return toResponse(findCliente(id));
    }

    public ClienteDtos.Response criar(ClienteDtos.Request request) {
        Cliente cliente = new Cliente();
        aplicar(cliente, request);
        return toResponse(repository.save(cliente));
    }

    public ClienteDtos.Response atualizar(Integer id, ClienteDtos.Request request) {
        Cliente cliente = findCliente(id);
        aplicar(cliente, request);
        return toResponse(repository.save(cliente));
    }

    public void excluir(Integer id) {
        repository.delete(findCliente(id));
    }

    private Cliente findCliente(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente", id));
    }

    private static void aplicar(Cliente cliente, ClienteDtos.Request request) {
        cliente.setNome(request.nome());
        cliente.setTelefone(request.telefone());
        cliente.setEmail(request.email());
        cliente.setCpf(request.cpf());
    }

    private static ClienteDtos.Response toResponse(Cliente cliente) {
        return new ClienteDtos.Response(
                cliente.getClienteId(),
                cliente.getNome(),
                cliente.getTelefone(),
                cliente.getEmail(),
                cliente.getCpf(),
                cliente.getDataCadastro());
    }
}
