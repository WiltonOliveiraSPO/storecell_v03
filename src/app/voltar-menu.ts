/*
 * Descrição: Botão compartilhado que retorna de qualquer módulo ao Menu Principal.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-voltar-menu',
  standalone: true,
  imports: [RouterLink],
  template: `
    <a class="secondary-button home-link" routerLink="/" aria-label="Retornar ao Menu Principal">
      🏠 Menu Principal
    </a>
  `,
})
export class VoltarMenu {}
