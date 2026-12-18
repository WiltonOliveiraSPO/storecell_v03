/*
 * Descrição: Gera e abre a OS de reparo em formato A4 via janela de impressão/PDF.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { Injectable } from '@angular/core';
import { Cliente, OrdemReparo, Servico } from './storecell.models';

const EMPRESA = {
  nome: 'StoreCell',
  slogan: 'Assistência Técnica & Vendas de Celulares',
  endereco: 'Rua das Palmeiras, 142 – Centro – São Paulo/SP – CEP 01310-100',
  telefone: '(11) 3456-7890',
  email: 'contato@storecell.com.br',
  cnpj: '00.000.000/0001-00',
};

const STATUS_COR: Record<string, string> = {
  'Aberto':          '#1a6fbd',
  'Em Reparo':       '#a05c08',
  'Aguardando Peça': '#7a3f00',
  'Pronto':          '#276827',
  'Entregue':        '#4b4b4b',
};

function esc(v: string): string {
  return v.replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] ?? c));
}

function data(iso: string | null, comHora = false): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    ...(comHora ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(new Date(iso));
}

function moeda(v: number): string {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function gerarHtml(
  ordem: OrdemReparo,
  clientes: Cliente[],
  servicos: Servico[],
): string {
  const cliente = clientes.find(c => c.clienteId === ordem.clienteId);
  const servico = servicos.find(s => s.servicoId === ordem.servicoId);
  const statusCor = STATUS_COR[ordem.status] ?? '#333';

  /* ── assinatura ── */
  const linhaAssinatura = `
    <div class="assinatura-bloco">
      <div class="assinatura-linha"></div>
      <p>Assinatura do cliente</p>
    </div>
    <div class="assinatura-bloco">
      <div class="assinatura-linha"></div>
      <p>Assinatura do técnico</p>
    </div>`;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <title>OS #${ordem.ordemId} – ${EMPRESA.nome}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm 18mm 20mm;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 10.5pt;
      color: #1e1a14;
      background: #fff;
    }

    /* ═══════════════════════════════
       SESSÃO 1 — HERO
    ═══════════════════════════════ */
    .hero {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      padding-bottom: 12pt;
      border-bottom: 3px solid #d9942e;
      margin-bottom: 10pt;
    }

    .hero-marca .nome {
      font-size: 26pt;
      font-weight: 900;
      letter-spacing: -1px;
      color: #9c6418;
      line-height: 1;
    }

    .hero-marca .slogan {
      font-size: 8.5pt;
      color: #7a6245;
      margin-top: 3pt;
      letter-spacing: 0.3px;
    }

    .hero-info {
      text-align: right;
      font-size: 8.5pt;
      line-height: 1.8;
      color: #4a3e2e;
    }

    .hero-info strong {
      display: block;
      font-size: 7.5pt;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #9c6418;
      margin-bottom: 1pt;
    }

    /* ═══════════════════════════════
       FAIXA DO TÍTULO DA OS
    ═══════════════════════════════ */
    .os-titulo {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #fdf5e8;
      border: 1px solid #e8d8bb;
      border-radius: 6pt;
      padding: 8pt 12pt;
      margin-bottom: 12pt;
    }

    .os-titulo h1 {
      font-size: 15pt;
      font-weight: 800;
      color: #31291f;
    }

    .os-titulo h1 span {
      color: #d9942e;
    }

    .status-badge {
      display: inline-block;
      padding: 4pt 10pt;
      border-radius: 20pt;
      color: #fff;
      font-size: 9pt;
      font-weight: 700;
      letter-spacing: 0.5px;
      background-color: ${statusCor};
    }

    /* ═══════════════════════════════
       SESSÃO 2 — ITENS DA OS
    ═══════════════════════════════ */
    .secao-titulo {
      font-size: 7.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      color: #9c6418;
      border-bottom: 1.5pt solid #e8d8bb;
      padding-bottom: 4pt;
      margin: 14pt 0 8pt;
    }

    /* grade de 2 colunas para dados curtos */
    .grade-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0;
    }

    .campo {
      padding: 7pt 10pt;
      border-bottom: 1px solid #f0e8da;
    }

    .campo:nth-child(odd) {
      border-right: 1px solid #f0e8da;
    }

    .campo .rotulo {
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #9c8060;
      margin-bottom: 2pt;
    }

    .campo .valor {
      font-size: 10pt;
      color: #1e1a14;
      line-height: 1.4;
    }

    /* campos de texto longo — linha inteira */
    .campo.full {
      grid-column: 1 / -1;
      border-right: none;
    }

    /* destaque para valor total */
    .campo.destaque-total .valor {
      font-size: 14pt;
      font-weight: 800;
      color: #9c6418;
    }

    /* ═══════════════════════════════
       TERMOS & ASSINATURAS
    ═══════════════════════════════ */
    .termos {
      margin-top: 14pt;
      padding: 8pt 10pt;
      background: #fdf5e8;
      border: 1px solid #e8d8bb;
      border-radius: 5pt;
      font-size: 7.5pt;
      color: #5e4f39;
      line-height: 1.6;
    }

    .termos strong {
      display: block;
      margin-bottom: 3pt;
      font-size: 7pt;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #9c6418;
    }

    .assinaturas {
      display: flex;
      gap: 40pt;
      margin-top: 24pt;
    }

    .assinatura-bloco {
      flex: 1;
      text-align: center;
    }

    .assinatura-linha {
      border-top: 1px solid #31291f;
      margin-bottom: 5pt;
    }

    .assinatura-bloco p {
      font-size: 8pt;
      color: #5e4f39;
    }

    /* ═══════════════════════════════
       RODAPÉ
    ═══════════════════════════════ */
    .rodape {
      margin-top: 18pt;
      padding-top: 8pt;
      border-top: 1px dashed #c9b89a;
      display: flex;
      justify-content: space-between;
      font-size: 7.5pt;
      color: #9c8060;
    }

    /* ═══════════════════════════════
       IMPRESSÃO
    ═══════════════════════════════ */
    .no-print {
      text-align: center;
      margin: 24pt 0 0;
    }

    .btn-imprimir {
      padding: 9pt 22pt;
      border: none;
      border-radius: 8pt;
      background: #d9942e;
      color: #fff;
      font-size: 11pt;
      font-weight: 700;
      cursor: pointer;
    }

    @media print {
      .no-print { display: none; }
    }
  </style>
</head>
<body>

  <!-- ═══════════════════════════════
       SESSÃO 1: HERO
  ═══════════════════════════════ -->
  <header class="hero">
    <div class="hero-marca">
      <div class="nome">${esc(EMPRESA.nome)}</div>
      <div class="slogan">${esc(EMPRESA.slogan)}</div>
    </div>
    <div class="hero-info">
      <strong>Endereço</strong>${esc(EMPRESA.endereco)}
      <strong style="margin-top:5pt">Contato</strong>
      Tel: ${esc(EMPRESA.telefone)} · ${esc(EMPRESA.email)}
      <strong style="margin-top:5pt">CNPJ</strong>${esc(EMPRESA.cnpj)}
    </div>
  </header>

  <div class="os-titulo">
    <h1>Ordem de Serviço <span>#${ordem.ordemId}</span></h1>
    <span class="status-badge">${esc(ordem.status)}</span>
  </div>

  <!-- ═══════════════════════════════
       SESSÃO 2: ITENS DA OS
  ═══════════════════════════════ -->
  <div class="secao-titulo">Dados do cliente</div>
  <div class="grade-2">
    <div class="campo">
      <div class="rotulo">Nome</div>
      <div class="valor">${esc(cliente?.nome ?? `Cliente #${ordem.clienteId}`)}</div>
    </div>
    <div class="campo">
      <div class="rotulo">CPF</div>
      <div class="valor">${esc(cliente?.cpf ?? '—')}</div>
    </div>
    <div class="campo">
      <div class="rotulo">Telefone</div>
      <div class="valor">${esc(cliente?.telefone ?? '—')}</div>
    </div>
    <div class="campo">
      <div class="rotulo">E-mail</div>
      <div class="valor">${esc(cliente?.email ?? '—')}</div>
    </div>
  </div>

  <div class="secao-titulo">Dados do aparelho e serviço</div>
  <div class="grade-2">
    <div class="campo">
      <div class="rotulo">Modelo do aparelho</div>
      <div class="valor">${esc(ordem.dispositivoModelo)}</div>
    </div>
    <div class="campo">
      <div class="rotulo">Serviço</div>
      <div class="valor">${esc(servico?.nome ?? 'Não especificado')}</div>
    </div>
    <div class="campo full">
      <div class="rotulo">Problema relatado pelo cliente</div>
      <div class="valor">${esc(ordem.problemaRelatado)}</div>
    </div>
    ${ordem.observacoes ? `
    <div class="campo full">
      <div class="rotulo">Observações técnicas</div>
      <div class="valor">${esc(ordem.observacoes)}</div>
    </div>` : ''}
  </div>

  <div class="secao-titulo">Prazos e valores</div>
  <div class="grade-2">
    <div class="campo">
      <div class="rotulo">Data de entrada</div>
      <div class="valor">${data(ordem.dataEntrada)}</div>
    </div>
    <div class="campo">
      <div class="rotulo">Previsão de entrega</div>
      <div class="valor">${data(ordem.dataPrevisaoEntrega)}</div>
    </div>
    <div class="campo">
      <div class="rotulo">Data de conclusão</div>
      <div class="valor">${data(ordem.dataConclusao, true)}</div>
    </div>
    <div class="campo destaque-total">
      <div class="rotulo">Valor total do serviço</div>
      <div class="valor">${moeda(ordem.valorTotal)}</div>
    </div>
  </div>

  <!-- Termos -->
  <div class="termos">
    <strong>Termos e condições</strong>
    O cliente declara ter entregue o aparelho descrito acima para reparo nas condições relatadas.
    A empresa não se responsabiliza por dados armazenados no dispositivo. O prazo de garantia do serviço é de
    90 dias para defeitos decorrentes do reparo realizado. Aparelhos não retirados em até 60 dias após o aviso
    de conclusão poderão ser descartados conforme legislação vigente.
  </div>

  <!-- Assinaturas -->
  <div class="assinaturas">
    ${linhaAssinatura}
  </div>

  <!-- Rodapé -->
  <div class="rodape">
    <span>${esc(EMPRESA.nome)} · ${esc(EMPRESA.cnpj)}</span>
    <span>OS #${ordem.ordemId} · Emitida em ${data(new Date().toISOString())}</span>
  </div>

  <div class="no-print">
    <button class="btn-imprimir" onclick="window.print()">🖨️ Imprimir / Salvar PDF</button>
  </div>

</body>
</html>`;
}

@Injectable({ providedIn: 'root' })
export class OrdemServicoService {
  /**
   * Abre a OS em nova aba e aciona o diálogo de impressão/PDF.
   */
  abrir(
    ordem: OrdemReparo,
    clientes: Cliente[],
    servicos: Servico[],
  ): void {
    const html = gerarHtml(ordem, clientes, servicos);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const janela = window.open(url, '_blank');
    if (janela) {
      janela.addEventListener('load', () => {
        setTimeout(() => {
          janela.print();
          setTimeout(() => URL.revokeObjectURL(url), 60_000);
        }, 400);
      });
    }
  }
}
