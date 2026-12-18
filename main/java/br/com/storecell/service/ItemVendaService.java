/*
 * Descrição: Coordena o CRUD de itens e associa cada item à venda e ao produto informados.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.storecell.dto.ItemVendaDtos;
import br.com.storecell.entity.ItemVenda;
import br.com.storecell.exception.ResourceNotFoundException;
import br.com.storecell.repository.ItemVendaRepository;
import br.com.storecell.repository.ProdutoRepository;
import br.com.storecell.repository.VendaRepository;

@Service
@Transactional
public class ItemVendaService {

    private final ItemVendaRepository repository;
    private final VendaRepository vendaRepository;
    private final ProdutoRepository produtoRepository;

    public ItemVendaService(
            ItemVendaRepository repository,
            VendaRepository vendaRepository,
            ProdutoRepository produtoRepository) {
        this.repository = repository;
        this.vendaRepository = vendaRepository;
        this.produtoRepository = produtoRepository;
    }

    @Transactional(readOnly = true)
    public List<ItemVendaDtos.Response> listar() {
        return repository.findAll().stream().map(ItemVendaService::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ItemVendaDtos.Response buscar(Integer id) {
        return toResponse(findItem(id));
    }

    public ItemVendaDtos.Response criar(ItemVendaDtos.Request request) {
        ItemVenda item = new ItemVenda();
        aplicar(item, request);
        // No MySQL, os triggers associados à tabela atualizam o estoque na gravação do item.
        return toResponse(repository.save(item));
    }

    public ItemVendaDtos.Response atualizar(Integer id, ItemVendaDtos.Request request) {
        ItemVenda item = findItem(id);
        aplicar(item, request);
        return toResponse(repository.save(item));
    }

    public void excluir(Integer id) {
        repository.delete(findItem(id));
    }

    private ItemVenda findItem(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item de venda", id));
    }

    private void aplicar(ItemVenda item, ItemVendaDtos.Request request) {
        item.setVenda(vendaRepository.findById(request.vendaId())
                .orElseThrow(() -> new ResourceNotFoundException("Venda", request.vendaId())));
        item.setProduto(produtoRepository.findById(request.produtoId())
                .orElseThrow(() -> new ResourceNotFoundException("Produto", request.produtoId())));
        item.setQuantidade(request.quantidade());
        item.setPrecoUnitario(request.precoUnitario());
    }

    private static ItemVendaDtos.Response toResponse(ItemVenda item) {
        return new ItemVendaDtos.Response(
                item.getItemVendaId(),
                item.getVenda().getVendaId(),
                item.getProduto().getProdutoId(),
                item.getQuantidade(),
                item.getPrecoUnitario());
    }
}
