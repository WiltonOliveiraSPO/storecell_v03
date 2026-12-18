/*
 * Descrição: Coordena o CRUD de serviços e aplica o tempo estimado padrão quando omitido.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.storecell.dto.ServicoDtos;
import br.com.storecell.entity.Servico;
import br.com.storecell.exception.ResourceNotFoundException;
import br.com.storecell.repository.ServicoRepository;

@Service
@Transactional
public class ServicoService {

    private final ServicoRepository repository;

    public ServicoService(ServicoRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ServicoDtos.Response> listar() {
        return repository.findAll().stream().map(ServicoService::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ServicoDtos.Response buscar(Integer id) {
        return toResponse(findServico(id));
    }

    public ServicoDtos.Response criar(ServicoDtos.Request request) {
        Servico servico = new Servico();
        aplicar(servico, request);
        return toResponse(repository.save(servico));
    }

    public ServicoDtos.Response atualizar(Integer id, ServicoDtos.Request request) {
        Servico servico = findServico(id);
        aplicar(servico, request);
        return toResponse(repository.save(servico));
    }

    public void excluir(Integer id) {
        repository.delete(findServico(id));
    }

    private Servico findServico(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Serviço", id));
    }

    private static void aplicar(Servico servico, ServicoDtos.Request request) {
        servico.setNome(request.nome());
        servico.setDescricao(request.descricao());
        servico.setValor(request.valor());
        servico.setTempoEstimadoHoras(
                request.tempoEstimadoHoras() == null ? new BigDecimal("1.00") : request.tempoEstimadoHoras());
    }

    private static ServicoDtos.Response toResponse(Servico servico) {
        return new ServicoDtos.Response(
                servico.getServicoId(),
                servico.getNome(),
                servico.getDescricao(),
                servico.getValor(),
                servico.getTempoEstimadoHoras());
    }
}
