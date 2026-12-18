/*
 * Descrição: Mapeia as rotas de navegação do painel e as telas CRUD e de consulta.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { Routes } from '@angular/router';
import { ClientesPage } from './clientes-page';
import { HomePage } from './home-page';
import { ProdutosPage } from './produtos-page';
import { ReparosPage } from './reparos-page';
import { VendasPage } from './vendas-page';

export const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'clientes', component: ClientesPage },
  { path: 'produtos', component: ProdutosPage },
  { path: 'vendas', component: VendasPage },
  { path: 'reparos', component: ReparosPage },
  { path: 'consultas/clientes', component: ClientesPage, data: { readOnly: true } },
  { path: 'consultas/vendas', component: VendasPage, data: { readOnly: true } },
  { path: 'consultas/reparos', component: ReparosPage, data: { readOnly: true } },
  { path: '**', redirectTo: '' }
];
