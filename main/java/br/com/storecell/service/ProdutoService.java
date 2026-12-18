/*
 * Descrição: Coordena o CRUD de produtos e aplica o valor padrão para estoque inicial omitido.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.storecell.dto.ProdutoDtos;
import br.com.storecell.entity.Produto;
import br.com.storecell.exception.ResourceNotFoundException;
import br.com.storecell.repository.ProdutoRepository;

@Service
@Transactional
public class ProdutoService {

    private final ProdutoRepository repository;

    public ProdutoService(ProdutoRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ProdutoDtos.Response> listar() {
        return repository.findAll().stream().map(ProdutoService::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ProdutoDtos.Response buscar(Integer id) {
        return toResponse(findProduto(id));
    }

    public ProdutoDtos.Response criar(ProdutoDtos.Request request) {
        Produto produto = new Produto();
        aplicar(produto, request);
        return toResponse(repository.save(produto));
    }

    public ProdutoDtos.Response atualizar(Integer id, ProdutoDtos.Request request) {
        Produto produto = findProduto(id);
        aplicar(produto, request);
        return toResponse(repository.save(produto));
    }

    public void excluir(Integer id) {
        repository.delete(findProduto(id));
    }

    private Produto findProduto(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produto", id));
    }

    private static void aplicar(Produto produto, ProdutoDtos.Request request) {
        produto.setNome(request.nome());
        produto.setDescricao(request.descricao());
        produto.setPrecoCusto(request.precoCusto());
        produto.setPrecoVenda(request.precoVenda());
        produto.setQuantidadeEstoque(request.quantidadeEstoque() == null ? 0 : request.quantidadeEstoque());
        produto.setCodigoBarras(request.codigoBarras());
    }

    private static ProdutoDtos.Response toResponse(Produto produto) {
        return new ProdutoDtos.Response(
                produto.getProdutoId(),
                produto.getNome(),
                produto.getDescricao(),
                produto.getPrecoCusto(),
                produto.getPrecoVenda(),
                produto.getQuantidadeEstoque(),
                produto.getCodigoBarras(),
                produto.getDataCadastro());
    }
}
