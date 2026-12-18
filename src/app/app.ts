/*
 * Descrição: Controla o layout do painel, a navegação lateral e o estado dos menus expansíveis.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

type MenuSection = 'cadastro' | 'servicos' | 'consultas';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly expandedMenu = signal<MenuSection | null>('cadastro');

  protected isOpen(section: MenuSection): boolean {
    return this.expandedMenu() === section;
  }

  protected toggleMenu(section: MenuSection): void {
    this.expandedMenu.update((current) => current === section ? null : section);
  }
}
