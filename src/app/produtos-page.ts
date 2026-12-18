/*
 * Descrição: Gerencia o catálogo e o estoque de produtos por meio da API Storecell.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { mensagemErro } from './api-error';
import { StorecellApiService } from './storecell-api.service';
import { Produto, ProdutoInput } from './storecell.models';
import { VoltarMenu } from './voltar-menu';

@Component({
  selector: 'app-produtos-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, VoltarMenu],
  template: `
    <section>
      <div class="page-heading">
        <div>
          <span class="eyebrow">CADASTRO · CATÁLOGO</span>
          <h2>Produtos 📦</h2>
          <p>Cuide do catálogo, dos preços e do estoque em um só lugar.</p>
        </div>
        <div class="heading-actions">
          <app-voltar-menu />
          <button class="primary-button" type="button" (click)="novo()">＋ Novo produto</button>
        </div>
      </div>

      @if (erro()) { <div class="alert error" role="alert">⚠️ {{ erro() }}</div> }
      @if (sucesso()) { <div class="alert success" role="status">✅ {{ sucesso() }}</div> }

      @if (formVisivel()) {
        <section class="form-panel">
          <h3>{{ idEmEdicao === null ? 'Novo produto' : 'Editar produto' }}</h3>
          <form [formGroup]="form" (ngSubmit)="salvar()">
            <div class="form-grid three-columns">
              <div class="field">
                <label for="produto-nome">Nome *</label>
                <input id="produto-nome" formControlName="nome" maxlength="150">
                @if (form.controls.nome.touched && form.controls.nome.invalid) {
                  <small class="field-error">Informe o nome do produto.</small>
                }
              </div>
              <div class="field">
                <label for="produto-codigo">Código de barras</label>
                <input id="produto-codigo" formControlName="codigoBarras" maxlength="50">
              </div>
              <div class="field">
                <label for="produto-estoque">Estoque *</label>
                <input id="produto-estoque" type="number" formControlName="quantidadeEstoque" min="0" step="1">
                @if (form.controls.quantidadeEstoque.touched && form.controls.quantidadeEstoque.invalid) {
                  <small class="field-error">Use uma quantidade inteira igual ou maior que zero.</small>
                }
              </div>
              <div class="field">
                <label for="produto-custo">Preço de custo *</label>
                <input id="produto-custo" type="number" formControlName="precoCusto" min="0" step="0.01">
              </div>
              <div class="field">
                <label for="produto-venda">Preço de venda *</label>
                <input id="produto-venda" type="number" formControlName="precoVenda" min="0" step="0.01">
              </div>
              <div class="field full-width">
                <label for="produto-descricao">Descrição</label>
                <textarea id="produto-descricao" formControlName="descricao" rows="2"></textarea>
              </div>
            </div>
            <div class="form-actions">
              <button class="primary-button" type="submit" [disabled]="salvando()">
                {{ salvando() ? 'Salvando…' : '💾 Salvar produto' }}
              </button>
              <button class="secondary-button" type="button" (click)="cancelar()">Cancelar</button>
            </div>
          </form>
        </section>
      }

      <section class="table-panel">
        <div class="table-heading">
          <div><h3>Catálogo de produtos</h3><p>{{ produtos().length }} produto(s) cadastrado(s)</p></div>
          <button class="icon-button" type="button" (click)="carregar()" [disabled]="carregando()">↻ Atualizar</button>
        </div>
        @if (carregando()) {
          <div class="loading-state">Carregando produtos…</div>
        } @else if (produtos().length === 0) {
          <div class="empty-state"><strong>📦 Seu catálogo está vazio</strong>Cadastre o primeiro produto para começar.</div>
        } @else {
          <div class="table-scroll">
            <table>
              <thead><tr><th>Produto</th><th>Código</th><th>Custo</th><th>Venda</th><th>Estoque</th><th>Cadastro</th><th>Ações</th></tr></thead>
              <tbody>
                @for (produto of produtos(); track produto.produtoId) {
                  <tr>
                    <td><strong>{{ produto.nome }}</strong>@if (produto.descricao) { <small class="table-subtext">{{ produto.descricao }}</small> }</td>
                    <td>{{ produto.codigoBarras || '—' }}</td>
                    <td>{{ produto.precoCusto | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}</td>
                    <td><strong>{{ produto.precoVenda | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}</strong></td>
                    <td><span class="stock-pill" [class.low-stock]="produto.quantidadeEstoque < 5">{{ produto.quantidadeEstoque }} un.</span></td>
                    <td>{{ produto.dataCadastro ? (produto.dataCadastro | date:'dd/MM/yyyy') : '—' }}</td>
                    <td><div class="table-actions">
                      <button class="icon-button" type="button" (click)="editar(produto)">✏️ Editar</button>
                      <button class="icon-button" type="button" (click)="excluir(produto)" [attr.aria-label]="'Excluir ' + produto.nome">🗑️</button>
                    </div></td>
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
export class ProdutosPage implements OnInit {
  private readonly api = inject(StorecellApiService);
  private readonly formBuilder = inject(FormBuilder);
  protected readonly produtos = signal<Produto[]>([]);
  protected readonly carregando = signal(false);
  protected readonly salvando = signal(false);
  protected readonly formVisivel = signal(false);
  protected readonly erro = signal('');
  protected readonly sucesso = signal('');
  protected idEmEdicao: number | null = null;

  protected readonly form = this.formBuilder.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(150)]],
    descricao: [''],
    precoCusto: [0, [Validators.required, Validators.min(0)]],
    precoVenda: [0, [Validators.required, Validators.min(0)]],
    quantidadeEstoque: [0, [Validators.required, Validators.min(0)]],
    codigoBarras: ['', Validators.maxLength(50)],
  });

  ngOnInit(): void {
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.api.listarProdutos()
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (produtos) => this.produtos.set(produtos),
        error: (error: unknown) => this.erro.set(mensagemErro(error)),
      });
  }

  protected novo(): void {
    this.idEmEdicao = null;
    this.form.reset({ nome: '', descricao: '', precoCusto: 0, precoVenda: 0, quantidadeEstoque: 0, codigoBarras: '' });
    this.erro.set('');
    this.sucesso.set('');
    this.formVisivel.set(true);
  }

  protected editar(produto: Produto): void {
    this.idEmEdicao = produto.produtoId;
    this.form.reset({
      nome: produto.nome,
      descricao: produto.descricao ?? '',
      precoCusto: produto.precoCusto,
      precoVenda: produto.precoVenda,
      quantidadeEstoque: produto.quantidadeEstoque,
      codigoBarras: produto.codigoBarras ?? '',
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
    const dados: ProdutoInput = {
      nome: valores.nome.trim(),
      descricao: valores.descricao.trim() || null,
      precoCusto: valores.precoCusto,
      precoVenda: valores.precoVenda,
      quantidadeEstoque: valores.quantidadeEstoque,
      codigoBarras: valores.codigoBarras.trim() || null,
    };
    const estavaEditando = this.idEmEdicao !== null;

    this.salvando.set(true);
    this.erro.set('');
    this.api.salvarProduto(dados, this.idEmEdicao ?? undefined)
      .pipe(finalize(() => this.salvando.set(false)))
      .subscribe({
        next: () => {
          this.formVisivel.set(false);
          this.idEmEdicao = null;
          this.sucesso.set(estavaEditando ? 'Produto atualizado com sucesso.' : 'Produto cadastrado com sucesso.');
          this.carregar();
        },
        error: (error: unknown) => this.erro.set(mensagemErro(error)),
      });
  }

  protected cancelar(): void {
    this.formVisivel.set(false);
    this.idEmEdicao = null;
  }

  protected excluir(produto: Produto): void {
    if (!window.confirm(`Deseja excluir o produto ${produto.nome}?`)) {
      return;
    }
    this.erro.set('');
    this.sucesso.set('');
    this.api.excluirProduto(produto.produtoId).subscribe({
      next: () => {
        this.sucesso.set('Produto excluído com sucesso.');
        this.carregar();
      },
      error: (error: unknown) => this.erro.set(mensagemErro(error)),
    });
  }
}
