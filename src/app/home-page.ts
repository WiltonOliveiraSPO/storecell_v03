/*
 * Descrição: Apresenta a imagem da loja e os atalhos visuais da página inicial.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { Component } from '@angular/core';

@Component({
  selector: 'app-home-page',
  standalone: true,
  template: `
    <section class="home-page">
      <div class="welcome-copy">
        <span class="eyebrow">Storecell · tecnologia e cuidado</span>
        <h2>Uma loja conectada ao que importa ✨</h2>
        <p>Cadastros, vendas e reparos organizados em um só lugar.</p>
      </div>
      <figure class="store-image-frame">
        <img
          src="assets/images/Storecell.png"
          alt="Interior da loja Storecell, com prateleiras de celulares e balcão central"
          fetchpriority="high">
      </figure>
      <div class="home-highlights" aria-label="Recursos do sistema">
        <span>👥 Clientes</span>
        <span>📦 Produtos e estoque</span>
        <span>🛍️ Vendas</span>
        <span>🔧 Reparos</span>
      </div>
    </section>
  `,
})
export class HomePage {}
