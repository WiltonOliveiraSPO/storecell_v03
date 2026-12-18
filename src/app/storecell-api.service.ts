/*
 * Descrição: Centraliza as chamadas HTTP para os endpoints REST do backend Storecell.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Cliente,
  ClienteInput,
  ItemVenda,
  ItemVendaInput,
  OrdemReparo,
  OrdemReparoInput,
  Produto,
  ProdutoInput,
  Servico,
  Venda,
  VendaInput,
} from './storecell.models';

@Injectable({ providedIn: 'root' })
export class StorecellApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api';

  listarClientes(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(`${this.apiUrl}/clientes`);
  }

  salvarCliente(dados: ClienteInput, id?: number): Observable<Cliente> {
    return id === undefined
      ? this.http.post<Cliente>(`${this.apiUrl}/clientes`, dados)
      : this.http.put<Cliente>(`${this.apiUrl}/clientes/${id}`, dados);
  }

  excluirCliente(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/clientes/${id}`);
  }

  listarProdutos(): Observable<Produto[]> {
    return this.http.get<Produto[]>(`${this.apiUrl}/produtos`);
  }

  salvarProduto(dados: ProdutoInput, id?: number): Observable<Produto> {
    return id === undefined
      ? this.http.post<Produto>(`${this.apiUrl}/produtos`, dados)
      : this.http.put<Produto>(`${this.apiUrl}/produtos/${id}`, dados);
  }

  excluirProduto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/produtos/${id}`);
  }

  listarServicos(): Observable<Servico[]> {
    return this.http.get<Servico[]>(`${this.apiUrl}/servicos`);
  }

  listarVendas(): Observable<Venda[]> {
    return this.http.get<Venda[]>(`${this.apiUrl}/vendas`);
  }

  salvarVenda(dados: VendaInput, id?: number): Observable<Venda> {
    return id === undefined
      ? this.http.post<Venda>(`${this.apiUrl}/vendas`, dados)
      : this.http.put<Venda>(`${this.apiUrl}/vendas/${id}`, dados);
  }

  excluirVenda(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/vendas/${id}`);
  }

  listarItensVenda(): Observable<ItemVenda[]> {
    return this.http.get<ItemVenda[]>(`${this.apiUrl}/itens-venda`);
  }

  salvarItemVenda(dados: ItemVendaInput, id?: number): Observable<ItemVenda> {
    return id === undefined
      ? this.http.post<ItemVenda>(`${this.apiUrl}/itens-venda`, dados)
      : this.http.put<ItemVenda>(`${this.apiUrl}/itens-venda/${id}`, dados);
  }

  excluirItemVenda(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/itens-venda/${id}`);
  }

  listarOrdensReparo(): Observable<OrdemReparo[]> {
    return this.http.get<OrdemReparo[]>(`${this.apiUrl}/ordens-reparo`);
  }

  salvarOrdemReparo(dados: OrdemReparoInput, id?: number): Observable<OrdemReparo> {
    return id === undefined
      ? this.http.post<OrdemReparo>(`${this.apiUrl}/ordens-reparo`, dados)
      : this.http.put<OrdemReparo>(`${this.apiUrl}/ordens-reparo/${id}`, dados);
  }

  excluirOrdemReparo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/ordens-reparo/${id}`);
  }
}
