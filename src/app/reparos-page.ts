/*
 * Descrição: Gerencia ordens de reparo, status e relatórios imprimíveis em PDF.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { mensagemErro } from './api-error';
import { OrdemServicoService } from './ordem-servico.service';
import { StorecellApiService } from './storecell-api.service';
import {
  Cliente,
  OrdemReparo,
  OrdemReparoInput,
  Servico,
  StatusOrdemReparo,
  statusOrdemReparo,
} from './storecell.models';
import { VoltarMenu } from './voltar-menu';

@Component({
  selector: 'app-reparos-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, VoltarMenu],
  template: `
    <section>
      <div class="page-heading">
        <div>
          <span class="eyebrow">{{ readOnly ? 'CONSULTA' : 'SERVIÇOS' }} · ASSISTÊNCIA</span>
          <h2>{{ readOnly ? 'Consulta de reparos' : 'Ordens de reparo' }} 🔧</h2>
          <p>Acompanhe cada aparelho desde a entrada até a entrega ao cliente.</p>
        </div>
        <div class="heading-actions">
          <app-voltar-menu />
          @if (!readOnly) { <button class="primary-button" type="button" (click)="novo()">＋ Nova ordem</button> }
        </div>
      </div>

      @if (erro()) { <div class="alert error" role="alert">⚠️ {{ erro() }}</div> }
      @if (sucesso()) { <div class="alert success" role="status">✅ {{ sucesso() }}</div> }

      @if (formVisivel() && !readOnly) {
        <section class="form-panel">
          <h3>{{ idEmEdicao === null ? 'Nova ordem de serviço' : 'Editar ordem #' + idEmEdicao }}</h3>
          <form [formGroup]="form" (ngSubmit)="salvar()">
            <div class="form-grid three-columns">
              <div class="field">
                <label for="reparo-cliente">Cliente *</label>
                <select id="reparo-cliente" formControlName="clienteId">
                  <option [ngValue]="null">Selecione o cliente</option>
                  @for (cliente of clientes(); track cliente.clienteId) {
                    <option [ngValue]="cliente.clienteId">{{ cliente.nome }}</option>
                  }
                </select>
                @if (form.controls.clienteId.touched && form.controls.clienteId.invalid) {
                  <small class="field-error">Selecione o cliente desta ordem.</small>
                }
              </div>
              <div class="field">
                <label for="reparo-servico">Serviço</label>
                <select id="reparo-servico" formControlName="servicoId">
                  <option [ngValue]="null">Não especificado</option>
                  @for (servico of servicos(); track servico.servicoId) {
                    <option [ngValue]="servico.servicoId">{{ servico.nome }}</option>
                  }
                </select>
              </div>
              <div class="field">
                <label for="reparo-status">Status *</label>
                <select id="reparo-status" formControlName="status">
                  @for (status of statusDisponiveis; track status) { <option [value]="status">{{ status }}</option> }
                </select>
              </div>
              <div class="field">
                <label for="reparo-modelo">Modelo do aparelho *</label>
                <input id="reparo-modelo" formControlName="dispositivoModelo" maxlength="100" placeholder="Ex.: Samsung Galaxy A54">
                @if (form.controls.dispositivoModelo.touched && form.controls.dispositivoModelo.invalid) {
                  <small class="field-error">Informe o modelo do aparelho.</small>
                }
              </div>
              <div class="field">
                <label for="reparo-valor">Valor total (R$) *</label>
                <input id="reparo-valor" type="number" formControlName="valorTotal" min="0" step="0.01">
              </div>
              <div class="field">
                <label for="reparo-previsao">Previsão de entrega</label>
                <input id="reparo-previsao" type="date" formControlName="dataPrevisaoEntrega">
              </div>
              <div class="field full-width">
                <label for="reparo-problema">Problema relatado *</label>
                <textarea id="reparo-problema" formControlName="problemaRelatado" rows="3"></textarea>
                @if (form.controls.problemaRelatado.touched && form.controls.problemaRelatado.invalid) {
                  <small class="field-error">Descreva o problema relatado pelo cliente.</small>
                }
              </div>
              <div class="field full-width">
                <label for="reparo-observacoes">Observações</label>
                <textarea id="reparo-observacoes" formControlName="observacoes" rows="2"></textarea>
              </div>
              <div class="field">
                <label for="reparo-conclusao">Data de conclusão</label>
                <input id="reparo-conclusao" type="datetime-local" formControlName="dataConclusao">
              </div>
            </div>
            <div class="form-actions">
              <button class="primary-button" type="submit" [disabled]="salvando()">
                {{ salvando() ? 'Salvando…' : '💾 Salvar ordem' }}
              </button>
              <button class="secondary-button" type="button" (click)="cancelar()">Cancelar</button>
            </div>
          </form>
        </section>
      }

      <section class="table-panel">
        <div class="table-heading">
          <div><h3>Ordens de serviço</h3><p>{{ ordens().length }} ordem(ns)</p></div>
          <button class="icon-button" type="button" (click)="carregar()" [disabled]="carregando()">↻ Atualizar</button>
        </div>
        @if (carregando()) {
          <div class="loading-state">Carregando ordens de reparo…</div>
        } @else if (ordens().length === 0) {
          <div class="empty-state"><strong>🔧 Nenhuma ordem aberta por aqui</strong>As ordens de reparo serão listadas nesta área.</div>
        } @else {
          <div class="table-scroll">
            <table>
              <thead><tr><th>OS</th><th>Cliente</th><th>Aparelho / problema</th><th>Entrada</th><th>Previsão</th><th>Status</th><th>Valor</th><th>Relatório</th>@if (!readOnly) { <th>Ações</th> }</tr></thead>
              <tbody>
                @for (ordem of ordens(); track ordem.ordemId) {
                  <tr>
                    <td><strong>#{{ ordem.ordemId }}</strong></td>
                    <td>{{ nomeCliente(ordem.clienteId) }}</td>
                    <td><strong>{{ ordem.dispositivoModelo }}</strong><small class="table-subtext">{{ ordem.problemaRelatado }}</small></td>
                    <td>{{ ordem.dataEntrada ? (ordem.dataEntrada | date:'dd/MM/yyyy') : '—' }}</td>
                    <td>{{ ordem.dataPrevisaoEntrega ? (ordem.dataPrevisaoEntrega | date:'dd/MM/yyyy') : '—' }}</td>
                    <td><span class="status-pill" [class]="'status-pill status-' + ordem.status.replace(' ', '-')">{{ ordem.status }}</span></td>
                    <td><strong>{{ ordem.valorTotal | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}</strong></td>
                    <td><button class="icon-button report-button" type="button" (click)="gerarRelatorio(ordem)">📋 OS</button></td>
                    @if (!readOnly) {
                      <td><div class="table-actions">
                        <button class="icon-button" type="button" (click)="editar(ordem)" [disabled]="ordem.status === 'Entregue'">✏️ Editar</button>
                        <button class="icon-button" type="button" (click)="excluir(ordem)" [disabled]="ordem.status === 'Entregue'" aria-label="Excluir ordem">🗑️</button>
                      </div></td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    </section>
  `,
})
export class ReparosPage implements OnInit {
  private readonly api = inject(StorecellApiService);
  private readonly osService = inject(OrdemServicoService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  protected readonly readOnly = this.route.snapshot.data['readOnly'] === true;
  protected readonly statusDisponiveis = statusOrdemReparo;
  protected readonly clientes = signal<Cliente[]>([]);
  protected readonly servicos = signal<Servico[]>([]);
  protected readonly ordens = signal<OrdemReparo[]>([]);
  protected readonly carregando = signal(false);
  protected readonly salvando = signal(false);
  protected readonly formVisivel = signal(false);
  protected readonly erro = signal('');
  protected readonly sucesso = signal('');
  protected idEmEdicao: number | null = null;

  protected readonly form = this.formBuilder.group({
    clienteId: this.formBuilder.control<number | null>(null, Validators.required),
    servicoId: this.formBuilder.control<number | null>(null),
    dataPrevisaoEntrega: this.formBuilder.nonNullable.control(''),
    dataConclusao: this.formBuilder.nonNullable.control(''),
    dispositivoModelo: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(100)]),
    problemaRelatado: this.formBuilder.nonNullable.control('', Validators.required),
    status: this.formBuilder.nonNullable.control<StatusOrdemReparo>('Aberto', Validators.required),
    valorTotal: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    observacoes: this.formBuilder.nonNullable.control(''),
  });

  ngOnInit(): void {
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.erro.set('');
    forkJoin({
      clientes: this.api.listarClientes(),
      servicos: this.api.listarServicos(),
      ordens: this.api.listarOrdensReparo(),
    }).pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (dados) => {
          this.clientes.set(dados.clientes);
          this.servicos.set(dados.servicos);
          this.ordens.set(dados.ordens);
        },
        error: (error: unknown) => this.erro.set(mensagemErro(error)),
      });
  }

  protected novo(): void {
    this.idEmEdicao = null;
    this.form.reset({
      clienteId: null,
      servicoId: null,
      dataPrevisaoEntrega: '',
      dataConclusao: '',
      dispositivoModelo: '',
      problemaRelatado: '',
      status: 'Aberto',
      valorTotal: 0,
      observacoes: '',
    });
    this.erro.set('');
    this.sucesso.set('');
    this.formVisivel.set(true);
  }

  protected editar(ordem: OrdemReparo): void {
    this.idEmEdicao = ordem.ordemId;
    this.form.reset({
      clienteId: ordem.clienteId,
      servicoId: ordem.servicoId,
      dataPrevisaoEntrega: ordem.dataPrevisaoEntrega ?? '',
      dataConclusao: ordem.dataConclusao?.slice(0, 16) ?? '',
      dispositivoModelo: ordem.dispositivoModelo,
      problemaRelatado: ordem.problemaRelatado,
      status: ordem.status,
      valorTotal: ordem.valorTotal,
      observacoes: ordem.observacoes ?? '',
    });
    this.erro.set('');
    this.sucesso.set('');
    this.formVisivel.set(true);
  }

  protected salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valores = this.form.getRawValue();
    if (valores.clienteId === null) {
      this.erro.set('Selecione o cliente desta ordem.');
      return;
    }
    const dados: OrdemReparoInput = {
      clienteId: valores.clienteId,
      servicoId: valores.servicoId,
      dataPrevisaoEntrega: valores.dataPrevisaoEntrega || null,
      dataConclusao: valores.dataConclusao ? `${valores.dataConclusao}:00` : null,
      dispositivoModelo: valores.dispositivoModelo.trim(),
      problemaRelatado: valores.problemaRelatado.trim(),
      status: valores.status,
      valorTotal: valores.valorTotal,
      observacoes: valores.observacoes.trim() || null,
    };
    const estavaEditando = this.idEmEdicao !== null;

    this.salvando.set(true);
    this.erro.set('');
    this.api.salvarOrdemReparo(dados, this.idEmEdicao ?? undefined)
      .pipe(finalize(() => this.salvando.set(false)))
      .subscribe({
        next: () => {
          this.formVisivel.set(false);
          this.idEmEdicao = null;
          this.sucesso.set(estavaEditando ? 'Ordem atualizada com sucesso.' : 'Ordem de reparo criada com sucesso. Gere o PDF pelo botão da lista.');
          this.carregar();
        },
        error: (error: unknown) => this.erro.set(mensagemErro(error)),
      });
  }

  protected cancelar(): void {
    this.formVisivel.set(false);
    this.idEmEdicao = null;
  }

  protected excluir(ordem: OrdemReparo): void {
    if (!window.confirm(`Deseja excluir a ordem de reparo #${ordem.ordemId}?`)) {
      return;
    }
    this.erro.set('');
    this.sucesso.set('');
    this.api.excluirOrdemReparo(ordem.ordemId).subscribe({
      next: () => {
        this.sucesso.set('Ordem de reparo excluída com sucesso.');
        this.carregar();
      },
      error: (error: unknown) => this.erro.set(mensagemErro(error)),
    });
  }

  protected nomeCliente(clienteId: number): string {
    return this.clientes().find((cliente) => cliente.clienteId === clienteId)?.nome ?? `Cliente #${clienteId}`;
  }

  protected gerarRelatorio(ordem: OrdemReparo): void {
    this.osService.abrir(ordem, this.clientes(), this.servicos());
  }
}
