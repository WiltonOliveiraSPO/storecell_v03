/*
 * Descrição: Gerencia o cadastro e a consulta de clientes com validação e integração REST.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import { mensagemErro } from './api-error';
import { StorecellApiService } from './storecell-api.service';
import { Cliente, ClienteInput } from './storecell.models';
import { VoltarMenu } from './voltar-menu';

@Component({
  selector: 'app-clientes-page',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule, VoltarMenu],
  template: `
    <section>
      <div class="page-heading">
        <div>
          <span class="eyebrow">{{ readOnly ? 'CONSULTA' : 'CADASTRO' }} · RELACIONAMENTO</span>
          <h2>{{ readOnly ? 'Consulta de clientes' : 'Clientes' }} 👥</h2>
          <p>Informações de contato organizadas para um atendimento próximo.</p>
        </div>
        <div class="heading-actions">
          <app-voltar-menu />
          @if (!readOnly) {
            <button class="primary-button" type="button" (click)="novo()">＋ Novo cliente</button>
          }
        </div>
      </div>

      @if (erro()) {
        <div class="alert error" role="alert">⚠️ {{ erro() }}</div>
      }
      @if (sucesso()) {
        <div class="alert success" role="status">✅ {{ sucesso() }}</div>
      }

      @if (formVisivel() && !readOnly) {
        <section class="form-panel">
          <h3>{{ idEmEdicao === null ? 'Novo cliente' : 'Editar cliente' }}</h3>
          <form [formGroup]="form" (ngSubmit)="salvar()">
            <div class="form-grid">
              <div class="field">
                <label for="cliente-nome">Nome *</label>
                <input id="cliente-nome" formControlName="nome" maxlength="100" autocomplete="name">
                @if (form.controls.nome.touched && form.controls.nome.invalid) {
                  <small class="field-error">Informe um nome com até 100 caracteres.</small>
                }
              </div>
              <div class="field">
                <label for="cliente-telefone">Telefone</label>
                <input id="cliente-telefone" formControlName="telefone" maxlength="15" autocomplete="tel">
              </div>
              <div class="field">
                <label for="cliente-email">E-mail</label>
                <input id="cliente-email" type="email" formControlName="email" maxlength="100" autocomplete="email">
                @if (form.controls.email.touched && form.controls.email.invalid) {
                  <small class="field-error">Informe um e-mail válido.</small>
                }
              </div>
              <div class="field">
                <label for="cliente-cpf">CPF</label>
                <input id="cliente-cpf" formControlName="cpf" maxlength="14" inputmode="numeric">
              </div>
            </div>
            <div class="form-actions">
              <button class="primary-button" type="submit" [disabled]="salvando()">
                {{ salvando() ? 'Salvando…' : '💾 Salvar cliente' }}
              </button>
              <button class="secondary-button" type="button" (click)="cancelar()">Cancelar</button>
            </div>
          </form>
        </section>
      }

      <section class="table-panel">
        <div class="table-heading">
          <div>
            <h3>Lista de clientes</h3>
            <p>{{ clientes().length }} registro(s)</p>
          </div>
          <button class="icon-button" type="button" (click)="carregar()" [disabled]="carregando()">↻ Atualizar</button>
        </div>
        @if (carregando()) {
          <div class="loading-state">Carregando clientes…</div>
        } @else if (clientes().length === 0) {
          <div class="empty-state"><strong>👋 Nenhum cliente cadastrado</strong>Comece adicionando o primeiro cliente.</div>
        } @else {
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Telefone</th>
                  <th>E-mail</th>
                  <th>CPF</th>
                  <th>Data de cadastro</th>
                  @if (!readOnly) { <th>Ações</th> }
                </tr>
              </thead>
              <tbody>
                @for (cliente of clientes(); track cliente.clienteId) {
                  <tr>
                    <td><strong>{{ cliente.nome }}</strong></td>
                    <td>{{ cliente.telefone || '—' }}</td>
                    <td>{{ cliente.email || '—' }}</td>
                    <td>{{ cliente.cpf || '—' }}</td>
                    <td>{{ cliente.dataCadastro ? (cliente.dataCadastro | date:'dd/MM/yyyy HH:mm') : '—' }}</td>
                    @if (!readOnly) {
                      <td>
                        <div class="table-actions">
                          <button class="icon-button" type="button" (click)="editar(cliente)" aria-label="Editar cliente">✏️ Editar</button>
                          <button class="icon-button" type="button" (click)="excluir(cliente)" aria-label="Excluir cliente">🗑️</button>
                        </div>
                      </td>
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
export class ClientesPage implements OnInit {
  private readonly api = inject(StorecellApiService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  protected readonly readOnly = this.route.snapshot.data['readOnly'] === true;
  protected readonly clientes = signal<Cliente[]>([]);
  protected readonly carregando = signal(false);
  protected readonly salvando = signal(false);
  protected readonly formVisivel = signal(false);
  protected readonly erro = signal('');
  protected readonly sucesso = signal('');
  protected idEmEdicao: number | null = null;

  protected readonly form = this.formBuilder.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    telefone: ['', Validators.maxLength(15)],
    email: ['', [Validators.email, Validators.maxLength(100)]],
    cpf: ['', Validators.maxLength(14)],
  });

  ngOnInit(): void {
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.api.listarClientes()
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (clientes) => this.clientes.set(clientes),
        error: (error: unknown) => this.erro.set(mensagemErro(error)),
      });
  }

  protected novo(): void {
    this.idEmEdicao = null;
    this.form.reset({ nome: '', telefone: '', email: '', cpf: '' });
    this.erro.set('');
    this.sucesso.set('');
    this.formVisivel.set(true);
  }

  protected editar(cliente: Cliente): void {
    this.idEmEdicao = cliente.clienteId;
    this.form.patchValue({
      nome: cliente.nome,
      telefone: cliente.telefone ?? '',
      email: cliente.email ?? '',
      cpf: cliente.cpf ?? '',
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
    const dados: ClienteInput = {
      nome: valores.nome.trim(),
      telefone: valores.telefone.trim() || null,
      email: valores.email.trim() || null,
      cpf: valores.cpf.trim() || null,
    };

    this.salvando.set(true);
    this.erro.set('');
    this.api.salvarCliente(dados, this.idEmEdicao ?? undefined).subscribe({
      next: () => {
        this.formVisivel.set(false);
        this.sucesso.set(this.idEmEdicao === null ? 'Cliente cadastrado com sucesso.' : 'Cliente atualizado com sucesso.');
        this.idEmEdicao = null;
        this.carregar();
      },
      error: (error: unknown) => this.erro.set(mensagemErro(error)),
      complete: () => this.salvando.set(false),
    });
  }

  protected cancelar(): void {
    this.formVisivel.set(false);
    this.idEmEdicao = null;
    this.erro.set('');
  }

  protected excluir(cliente: Cliente): void {
    if (!window.confirm(`Deseja excluir o cliente ${cliente.nome}?`)) {
      return;
    }

    this.erro.set('');
    this.sucesso.set('');
    this.api.excluirCliente(cliente.clienteId).subscribe({
      next: () => {
        this.sucesso.set('Cliente excluído com sucesso.');
        this.carregar();
      },
      error: (error: unknown) => this.erro.set(mensagemErro(error)),
    });
  }
}
