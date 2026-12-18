/*
 * Descrição: Declara os contratos TypeScript correspondentes às respostas da API Storecell.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
export interface Cliente {
  clienteId: number;
  nome: string;
  telefone: string | null;
  email: string | null;
  cpf: string | null;
  dataCadastro: string | null;
}

export interface ClienteInput {
  nome: string;
  telefone: string | null;
  email: string | null;
  cpf: string | null;
}

export interface Produto {
  produtoId: number;
  nome: string;
  descricao: string | null;
  precoCusto: number;
  precoVenda: number;
  quantidadeEstoque: number;
  codigoBarras: string | null;
  dataCadastro: string | null;
}

export interface ProdutoInput {
  nome: string;
  descricao: string | null;
  precoCusto: number;
  precoVenda: number;
  quantidadeEstoque: number;
  codigoBarras: string | null;
}

export interface Servico {
  servicoId: number;
  nome: string;
  descricao: string | null;
  valor: number;
  tempoEstimadoHoras: number | null;
}

export interface Venda {
  vendaId: number;
  clienteId: number | null;
  dataVenda: string | null;
  valorTotal: number;
  desconto: number;
  metodoPagamento: string;
}

export interface VendaInput {
  clienteId: number | null;
  valorTotal: number;
  desconto: number;
  metodoPagamento: string;
}

export interface ItemVenda {
  itemVendaId: number;
  vendaId: number;
  produtoId: number;
  quantidade: number;
  precoUnitario: number;
}

export interface ItemVendaInput {
  vendaId: number;
  produtoId: number;
  quantidade: number;
  precoUnitario: number;
}

export const statusOrdemReparo = [
  'Aberto',
  'Em Reparo',
  'Aguardando Peça',
  'Pronto',
  'Entregue',
] as const;

export type StatusOrdemReparo = (typeof statusOrdemReparo)[number];

export interface OrdemReparo {
  ordemId: number;
  clienteId: number;
  servicoId: number | null;
  dataEntrada: string | null;
  dataPrevisaoEntrega: string | null;
  dataConclusao: string | null;
  dispositivoModelo: string;
  problemaRelatado: string;
  status: StatusOrdemReparo;
  valorTotal: number;
  observacoes: string | null;
}

export interface OrdemReparoInput {
  clienteId: number;
  servicoId: number | null;
  dataPrevisaoEntrega: string | null;
  dataConclusao: string | null;
  dispositivoModelo: string;
  problemaRelatado: string;
  status: StatusOrdemReparo;
  valorTotal: number;
  observacoes: string | null;
}
