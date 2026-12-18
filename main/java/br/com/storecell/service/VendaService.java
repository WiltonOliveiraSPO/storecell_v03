/*
 * Descrição: Coordena o CRUD de vendas e resolve a referência opcional ao cliente.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.storecell.dto.VendaDtos;
import br.com.storecell.entity.Cliente;
import br.com.storecell.entity.Venda;
import br.com.storecell.exception.ResourceNotFoundException;
import br.com.storecell.repository.ClienteRepository;
import br.com.storecell.repository.VendaRepository;

@Service
@Transactional
public class VendaService {

    private final VendaRepository repository;
    private final ClienteRepository clienteRepository;

    public VendaService(VendaRepository repository, ClienteRepository clienteRepository) {
        this.repository = repository;
        this.clienteRepository = clienteRepository;
    }

    @Transactional(readOnly = true)
    public List<VendaDtos.Response> listar() {
        return repository.findAll().stream().map(VendaService::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public VendaDtos.Response buscar(Integer id) {
        return toResponse(findVenda(id));
    }

    public VendaDtos.Response criar(VendaDtos.Request request) {
        Venda venda = new Venda();
        aplicar(venda, request);
        return toResponse(repository.save(venda));
    }

    public VendaDtos.Response atualizar(Integer id, VendaDtos.Request request) {
        Venda venda = findVenda(id);
        aplicar(venda, request);
        return toResponse(repository.save(venda));
    }

    public void excluir(Integer id) {
        repository.delete(findVenda(id));
    }

    private Venda findVenda(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venda", id));
    }

    private void aplicar(Venda venda, VendaDtos.Request request) {
        if (request.clienteId() == null) {
            venda.setCliente(null);
        } else {
            Cliente cliente = clienteRepository.findById(request.clienteId())
                    .orElseThrow(() -> new ResourceNotFoundException("Cliente", request.clienteId()));
            venda.setCliente(cliente);
        }
        venda.setValorTotal(request.valorTotal());
        venda.setDesconto(request.desconto() == null ? BigDecimal.ZERO : request.desconto());
        venda.setMetodoPagamento(request.metodoPagamento());
    }

    private static VendaDtos.Response toResponse(Venda venda) {
        return new VendaDtos.Response(
                venda.getVendaId(),
                venda.getCliente() == null ? null : venda.getCliente().getClienteId(),
                venda.getDataVenda(),
                venda.getValorTotal(),
                venda.getDesconto(),
                venda.getMetodoPagamento());
    }
}
