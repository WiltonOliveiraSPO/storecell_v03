/*
 * Descrição: Registra vendas com múltiplos produtos e mantém os itens sincronizados com a API.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Observable, finalize, forkJoin, map, of, switchMap } from 'rxjs';
import { mensagemErro } from './api-error';
import { NotaFiscalService } from './nota-fiscal.service';
import { StorecellApiService } from './storecell-api.service';
import { Cliente, ItemVenda, ItemVendaInput, Produto, Venda, VendaInput } from './storecell.models';
import { VoltarMenu } from './voltar-menu';

interface ItemRascunho {
  itemVendaId?: number;
  produtoId: number;
  nomeProduto: string;
  quantidade: number;
  precoUnitario: number;
}

@Component({
  selector: 'app-vendas-page',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, VoltarMenu],
  template: `
    <section>
      <div class="page-heading">
        <div>
          <span class="eyebrow">{{ readOnly ? 'CONSULTA' : 'SERVIÇOS' }} · CAIXA</span>
          <h2>{{ readOnly ? 'Consulta de vendas' : 'Vendas' }} 🛍️</h2>
          <p>Registre cada compra com seus produtos, quantidades e forma de pagamento.</p>
        </div>
        <div class="heading-actions">
          <app-voltar-menu />
          @if (!readOnly) { <button class="primary-button" type="button" (click)="novo()">＋ Nova venda</button> }
        </div>
      </div>

      @if (erro()) { <div class="alert error" role="alert">⚠️ {{ erro() }}</div> }
      @if (sucesso()) { <div class="alert success" role="status">✅ {{ sucesso() }}</div> }

      @if (formVisivel() && !readOnly) {
        <section class="form-panel">
          <h3>{{ idEmEdicao === null ? 'Nova venda' : 'Editar venda' }}</h3>
          <form [formGroup]="form" (ngSubmit)="salvar()">
            <div class="form-grid three-columns">
              <div class="field">
                <label for="venda-cliente">Cliente</label>
                <select id="venda-cliente" formControlName="clienteId">
                  <option [ngValue]="null">Venda sem cliente identificado</option>
                  @for (cliente of clientes(); track cliente.clienteId) {
                    <option [ngValue]="cliente.clienteId">{{ cliente.nome }}</option>
                  }
                </select>
              </div>
              <div class="field">
                <label for="venda-pagamento">Método de pagamento *</label>
                <select id="venda-pagamento" formControlName="metodoPagamento">
                  <option value="Dinheiro">Dinheiro</option>
                  <option value="Débito">Débito</option>
                  <option value="Crédito">Crédito</option>
                  <option value="PIX">PIX</option>
                </select>
              </div>
              <div class="field">
                <label for="venda-desconto">Desconto (R$)</label>
                <input id="venda-desconto" type="number" formControlName="desconto" min="0" step="0.01">
              </div>
            </div>

            <div class="section-divider">
              <div><h4>Produtos da venda</h4><p>Adicione um ou mais produtos ao carrinho.</p></div>
            </div>
            <div class="add-item-row">
              <div class="field product-picker">
                <label for="venda-produto">Produto</label>
                <select id="venda-produto" [formControl]="produtoSelecionado">
                  <option [ngValue]="null">Selecione um produto</option>
                  @for (produto of produtos(); track produto.produtoId) {
                    <option [ngValue]="produto.produtoId" [disabled]="produto.quantidadeEstoque < 1">
                      {{ produto.nome }} · {{ produto.precoVenda | currency:'BRL':'symbol':'1.2-2':'pt-BR' }} · estoque {{ produto.quantidadeEstoque }}
                    </option>
                  }
                </select>
              </div>
              <div class="field quantity-picker">
                <label for="venda-quantidade">Quantidade</label>
                <input id="venda-quantidade" type="number" [formControl]="quantidadeSelecionada" min="1" step="1">
              </div>
              <button class="secondary-button add-item-button" type="button" (click)="adicionarItem()">＋ Adicionar</button>
            </div>

            @if (carrinho().length === 0) {
              <div class="empty-inline">Escolha produtos acima para montar a venda.</div>
            } @else {
              <div class="table-scroll cart-table">
                <table>
                  <thead><tr><th>Produto</th><th>Preço unitário</th><th>Quantidade</th><th>Subtotal</th>@if (!readOnly) { <th></th> }</tr></thead>
                  <tbody>
                    @for (item of carrinho(); track item.itemVendaId ?? $index) {
                      <tr>
                        <td><strong>{{ item.nomeProduto }}</strong></td>
                        <td>{{ item.precoUnitario | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}</td>
                        <td>{{ item.quantidade }}</td>
                        <td>{{ item.precoUnitario * item.quantidade | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}</td>
                        @if (!readOnly) {
                          <td><button class="icon-button" type="button" (click)="removerItem($index)" aria-label="Remover produto">🗑️</button></td>
                        }
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
            <div class="sale-totals">
              <span>Subtotal <strong>{{ subtotal() | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}</strong></span>
              <span>Desconto <strong>{{ (form.controls.desconto.value || 0) | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}</strong></span>
              <span class="grand-total">Total <strong>{{ total() | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}</strong></span>
            </div>
            <div class="form-actions">
              <button class="primary-button" type="submit" [disabled]="salvando()">
                {{ salvando() ? 'Salvando…' : '💾 Finalizar venda' }}
              </button>
              <button class="secondary-button" type="button" (click)="cancelar()">Cancelar</button>
            </div>
          </form>
        </section>
      }

      <section class="table-panel">
        <div class="table-heading">
          <div><h3>Histórico de vendas</h3><p>{{ vendas().length }} venda(s)</p></div>
          <button class="icon-button" type="button" (click)="carregar()" [disabled]="carregando()">↻ Atualizar</button>
        </div>
        @if (carregando()) {
          <div class="loading-state">Carregando vendas…</div>
        } @else if (vendas().length === 0) {
          <div class="empty-state"><strong>🧾 Ainda não há vendas</strong>As vendas finalizadas aparecerão aqui.</div>
        } @else {
          <div class="table-scroll">
            <table>
              <thead><tr><th>Venda</th><th>Data</th><th>Cliente</th><th>Produtos</th><th>Pagamento</th><th>Total</th><th>Nota</th>@if (!readOnly) { <th>Ações</th> }</tr></thead>
              <tbody>
                @for (venda of vendas(); track venda.vendaId) {
                  <tr>
                    <td><strong>#{{ venda.vendaId }}</strong></td>
                    <td>{{ venda.dataVenda ? (venda.dataVenda | date:'dd/MM/yyyy HH:mm') : '—' }}</td>
                    <td>{{ nomeCliente(venda.clienteId) }}</td>
                    <td class="sale-items-cell">{{ resumoItens(venda.vendaId) }}</td>
                    <td><span class="payment-pill">{{ venda.metodoPagamento }}</span></td>
                    <td><strong>{{ venda.valorTotal | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}</strong></td>
                    <td>
                      <button class="icon-button nota-button" type="button"
                        (click)="emitirNota(venda)"
                        title="Emitir nota fiscal">
                        🧾 Nota
                      </button>
                    </td>
                    @if (!readOnly) {
                      <td><div class="table-actions">
                        <button class="icon-button" type="button" (click)="editar(venda)">✏️ Editar</button>
                        <button class="icon-button" type="button" (click)="excluir(venda)" aria-label="Excluir venda">🗑️</button>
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
export class VendasPage implements OnInit {
  private readonly api = inject(StorecellApiService);
  private readonly notaFiscal = inject(NotaFiscalService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  protected readonly readOnly = this.route.snapshot.data['readOnly'] === true;
  protected readonly clientes = signal<Cliente[]>([]);
  protected readonly produtos = signal<Produto[]>([]);
  protected readonly vendas = signal<Venda[]>([]);
  protected readonly itens = signal<ItemVenda[]>([]);
  protected readonly carrinho = signal<ItemRascunho[]>([]);
  protected readonly carregando = signal(false);
  protected readonly salvando = signal(false);
  protected readonly formVisivel = signal(false);
  protected readonly erro = signal('');
  protected readonly sucesso = signal('');
  protected readonly subtotal = computed(() => this.carrinho().reduce((soma, item) => soma + item.precoUnitario * item.quantidade, 0));
  protected readonly total = computed(() => Math.max(0, this.subtotal() - Number(this.form.controls.desconto.value || 0)));
  protected idEmEdicao: number | null = null;
  private itensOriginais: ItemVenda[] = [];

  protected readonly form = this.formBuilder.group({
    clienteId: this.formBuilder.control<number | null>(null),
    desconto: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    metodoPagamento: this.formBuilder.nonNullable.control('Dinheiro', Validators.required),
  });
  protected readonly produtoSelecionado = this.formBuilder.control<number | null>(null);
  protected readonly quantidadeSelecionada = this.formBuilder.nonNullable.control(1, [Validators.required, Validators.min(1)]);

  ngOnInit(): void {
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.erro.set('');
    forkJoin({
      clientes: this.api.listarClientes(),
      produtos: this.api.listarProdutos(),
      vendas: this.api.listarVendas(),
      itens: this.api.listarItensVenda(),
    }).pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (dados) => {
          this.clientes.set(dados.clientes);
          this.produtos.set(dados.produtos);
          this.vendas.set(dados.vendas);
          this.itens.set(dados.itens);
        },
        error: (error: unknown) => this.erro.set(mensagemErro(error)),
      });
  }

  protected novo(): void {
    this.idEmEdicao = null;
    this.itensOriginais = [];
    this.carrinho.set([]);
    this.form.reset({ clienteId: null, desconto: 0, metodoPagamento: 'Dinheiro' });
    this.produtoSelecionado.setValue(null);
    this.quantidadeSelecionada.setValue(1);
    this.erro.set('');
    this.sucesso.set('');
    this.formVisivel.set(true);
  }

  protected editar(venda: Venda): void {
    this.idEmEdicao = venda.vendaId;
    this.itensOriginais = this.itens().filter((item) => item.vendaId === venda.vendaId);
    this.carrinho.set(this.itensOriginais.map((item) => ({
      itemVendaId: item.itemVendaId,
      produtoId: item.produtoId,
      nomeProduto: this.nomeProduto(item.produtoId),
      quantidade: item.quantidade,
      precoUnitario: item.precoUnitario,
    })));
    this.form.reset({
      clienteId: venda.clienteId,
      desconto: venda.desconto,
      metodoPagamento: venda.metodoPagamento,
    });
    this.produtoSelecionado.setValue(null);
    this.quantidadeSelecionada.setValue(1);
    this.erro.set('');
    this.sucesso.set('');
    this.formVisivel.set(true);
  }

  protected adicionarItem(): void {
    const produtoId = this.produtoSelecionado.value;
    const quantidade = this.quantidadeSelecionada.value;
    const produto = this.produtos().find((item) => item.produtoId === produtoId);

    if (!produto) {
      this.erro.set('Selecione um produto cadastrado.');
      return;
    }
    if (!Number.isInteger(quantidade) || quantidade < 1) {
      this.erro.set('A quantidade deve ser um número inteiro maior que zero.');
      return;
    }
    const quantidadeNoCarrinho = this.carrinho()
      .filter((item) => item.produtoId === produto.produtoId)
      .reduce((soma, item) => soma + item.quantidade, 0);
    const quantidadeJaVendida = this.itensOriginais
      .filter((item) => item.produtoId === produto.produtoId)
      .reduce((soma, item) => soma + item.quantidade, 0);
    const estoqueDisponivel = produto.quantidadeEstoque + quantidadeJaVendida;
    if (quantidadeNoCarrinho + quantidade > estoqueDisponivel) {
      this.erro.set(`Estoque insuficiente para ${produto.nome}. Disponível: ${estoqueDisponivel}.`);
      return;
    }

    this.erro.set('');
    this.carrinho.update((itens) => [...itens, {
      produtoId: produto.produtoId,
      nomeProduto: produto.nome,
      quantidade,
      precoUnitario: produto.precoVenda,
    }]);
    this.produtoSelecionado.setValue(null);
    this.quantidadeSelecionada.setValue(1);
  }

  protected removerItem(index: number): void {
    this.carrinho.update((itens) => itens.filter((_, itemIndex) => itemIndex !== index));
  }

  protected salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.carrinho().length === 0) {
      this.erro.set('Adicione ao menos um produto para finalizar a venda.');
      return;
    }
    const valores = this.form.getRawValue();
    const desconto = valores.desconto ?? 0;
    if (desconto > this.subtotal()) {
      this.erro.set('O desconto não pode ser maior que o subtotal da venda.');
      return;
    }
    const dados: VendaInput = {
      clienteId: valores.clienteId,
      valorTotal: this.total(),
      desconto,
      metodoPagamento: valores.metodoPagamento.trim(),
    };
    const estavaEditando = this.idEmEdicao !== null;
    let vendaPersistida = false;

    this.salvando.set(true);
    this.erro.set('');
    this.api.salvarVenda(dados, this.idEmEdicao ?? undefined)
      .pipe(
        switchMap((venda) => {
          vendaPersistida = true;
          return this.sincronizarItens(venda.vendaId).pipe(map(() => venda));
        }),
        finalize(() => this.salvando.set(false)),
      )
      .subscribe({
        next: () => {
          this.formVisivel.set(false);
          this.idEmEdicao = null;
          this.sucesso.set(estavaEditando ? 'Venda atualizada com sucesso.' : 'Venda registrada com sucesso.');
          this.carregar();
        },
        error: (error: unknown) => this.erro.set(vendaPersistida
          ? `${mensagemErro(error)} A venda foi salva, mas algum item pode não ter sido sincronizado. Atualize o histórico antes de tentar novamente.`
          : mensagemErro(error)),
      });
  }

  private sincronizarItens(vendaId: number): Observable<unknown> {
    const atuais = this.carrinho();
    const atuaisIds = new Set(atuais.flatMap((item) => item.itemVendaId === undefined ? [] : [item.itemVendaId]));
    const exclusoes: Observable<unknown>[] = [];
    const gravacoes: Observable<unknown>[] = [];

    for (const original of this.itensOriginais) {
      if (!atuaisIds.has(original.itemVendaId)) {
        exclusoes.push(this.api.excluirItemVenda(original.itemVendaId));
      }
    }
    for (const item of atuais) {
      const dados: ItemVendaInput = {
        vendaId,
        produtoId: item.produtoId,
        quantidade: item.quantidade,
        precoUnitario: item.precoUnitario,
      };
      gravacoes.push(this.api.salvarItemVenda(dados, item.itemVendaId));
    }
    const exclusoes$ = exclusoes.length === 0 ? of([]) : forkJoin(exclusoes);
    return exclusoes$.pipe(switchMap(() => gravacoes.length === 0 ? of([]) : forkJoin(gravacoes)));
  }

  protected cancelar(): void {
    this.formVisivel.set(false);
    this.idEmEdicao = null;
    this.carrinho.set([]);
    this.itensOriginais = [];
  }

  protected excluir(venda: Venda): void {
    if (!window.confirm(`Deseja excluir a venda #${venda.vendaId} e seus itens? O estoque dos produtos será atualizado.`)) {
      return;
    }
    const itensDaVenda = this.itens().filter((item) => item.vendaId === venda.vendaId);
    const exclusoes = itensDaVenda.map((item) => this.api.excluirItemVenda(item.itemVendaId));
    const excluirItens$ = exclusoes.length === 0 ? of([]) : forkJoin(exclusoes);
    this.erro.set('');
    this.sucesso.set('');
    excluirItens$.pipe(switchMap(() => this.api.excluirVenda(venda.vendaId)))
      .subscribe({
        next: () => {
          this.sucesso.set('Venda excluída e estoque atualizado.');
          this.carregar();
        },
        error: (error: unknown) => this.erro.set(mensagemErro(error)),
      });
  }

  protected emitirNota(venda: Venda): void {
    this.notaFiscal.abrir(venda, this.itens(), this.produtos(), this.clientes());
  }

  protected nomeCliente(clienteId: number | null): string {
    if (clienteId === null) {
      return 'Cliente não identificado';
    }
    return this.clientes().find((cliente) => cliente.clienteId === clienteId)?.nome ?? `Cliente #${clienteId}`;
  }

  protected nomeProduto(produtoId: number): string {
    return this.produtos().find((produto) => produto.produtoId === produtoId)?.nome ?? `Produto #${produtoId}`;
  }

  protected resumoItens(vendaId: number): string {
    const linhas = this.itens().filter((item) => item.vendaId === vendaId);
    if (linhas.length === 0) {
      return 'Sem itens';
    }
    return linhas.map((item) => `${item.quantidade}× ${this.nomeProduto(item.produtoId)}`).join(', ');
  }
}
