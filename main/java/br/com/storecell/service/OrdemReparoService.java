/*
 * Descrição: Coordena o CRUD de ordens e protege registros que já foram entregues.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
package br.com.storecell.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.storecell.dto.OrdemReparoDtos;
import br.com.storecell.entity.Cliente;
import br.com.storecell.entity.OrdemReparo;
import br.com.storecell.entity.Servico;
import br.com.storecell.entity.StatusOrdemReparo;
import br.com.storecell.exception.BusinessRuleViolationException;
import br.com.storecell.exception.ResourceNotFoundException;
import br.com.storecell.repository.ClienteRepository;
import br.com.storecell.repository.OrdemReparoRepository;
import br.com.storecell.repository.ServicoRepository;

@Service
@Transactional
public class OrdemReparoService {

    private final OrdemReparoRepository repository;
    private final ClienteRepository clienteRepository;
    private final ServicoRepository servicoRepository;

    public OrdemReparoService(
            OrdemReparoRepository repository,
            ClienteRepository clienteRepository,
            ServicoRepository servicoRepository) {
        this.repository = repository;
        this.clienteRepository = clienteRepository;
        this.servicoRepository = servicoRepository;
    }

    @Transactional(readOnly = true)
    public List<OrdemReparoDtos.Response> listar() {
        return repository.findAll().stream().map(OrdemReparoService::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public OrdemReparoDtos.Response buscar(Integer id) {
        return toResponse(findOrdem(id));
    }

    public OrdemReparoDtos.Response criar(OrdemReparoDtos.Request request) {
        OrdemReparo ordem = new OrdemReparo();
        aplicar(ordem, request, true);
        return toResponse(repository.save(ordem));
    }

    public OrdemReparoDtos.Response atualizar(Integer id, OrdemReparoDtos.Request request) {
        OrdemReparo ordem = findOrdem(id);
        validarNaoEntregue(ordem);
        aplicar(ordem, request, false);
        return toResponse(repository.save(ordem));
    }

    public void excluir(Integer id) {
        OrdemReparo ordem = findOrdem(id);
        validarNaoEntregue(ordem);
        repository.delete(ordem);
    }

    private OrdemReparo findOrdem(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ordem de reparo", id));
    }

    private void aplicar(OrdemReparo ordem, OrdemReparoDtos.Request request, boolean criar) {
        Cliente cliente = clienteRepository.findById(request.clienteId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente", request.clienteId()));
        ordem.setCliente(cliente);

        if (request.servicoId() == null) {
            ordem.setServico(null);
        } else {
            Servico servico = servicoRepository.findById(request.servicoId())
                    .orElseThrow(() -> new ResourceNotFoundException("Serviço", request.servicoId()));
            ordem.setServico(servico);
        }

        ordem.setDataPrevisaoEntrega(request.dataPrevisaoEntrega());
        ordem.setDataConclusao(request.dataConclusao());
        ordem.setDispositivoModelo(request.dispositivoModelo());
        ordem.setProblemaRelatado(request.problemaRelatado());
        if (request.status() != null) {
            ordem.setStatus(request.status());
        } else if (criar) {
            // Uma ordem nova sem status explícito começa no estado padrão definido pelo negócio.
            ordem.setStatus(StatusOrdemReparo.ABERTO);
        }
        ordem.setValorTotal(request.valorTotal());
        ordem.setObservacoes(request.observacoes());
    }

    private static void validarNaoEntregue(OrdemReparo ordem) {
        if (ordem.getStatus() == StatusOrdemReparo.ENTREGUE) {
            // Mantém a regra do banco também na API para retornar um conflito compreensível.
            throw new BusinessRuleViolationException(
                    "Esta ordem de reparo já foi entregue e não pode ser alterada ou excluída.");
        }
    }

    private static OrdemReparoDtos.Response toResponse(OrdemReparo ordem) {
        return new OrdemReparoDtos.Response(
                ordem.getOrdemId(),
                ordem.getCliente().getClienteId(),
                ordem.getServico() == null ? null : ordem.getServico().getServicoId(),
                ordem.getDataEntrada(),
                ordem.getDataPrevisaoEntrega(),
                ordem.getDataConclusao(),
                ordem.getDispositivoModelo(),
                ordem.getProblemaRelatado(),
                ordem.getStatus(),
                ordem.getValorTotal(),
                ordem.getObservacoes());
    }
}
