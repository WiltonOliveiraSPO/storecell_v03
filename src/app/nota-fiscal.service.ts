/*
 * Descrição: Gera e abre a nota fiscal de uma venda em formato PDF via janela de impressão.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { Injectable } from '@angular/core';
import { Cliente, ItemVenda, Produto, Venda } from './storecell.models';

export interface DadosEmpresa {
  nome: string;
  endereco: string;
  telefone: string;
  email: string;
  cnpj: string;
}

const EMPRESA: DadosEmpresa = {
  nome: 'StoreCell',
  endereco: 'Rua das Palmeiras, 142 – Centro – São Paulo/SP – CEP 01310-100',
  telefone: '(11) 3456-7890',
  email: 'contato@storecell.com.br',
  cnpj: '00.000.000/0001-00',
};

function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarData(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

/**
 * Gera o QR Code da SEFAZ como SVG inline, codificando a URL fictícia de consulta.
 * Em produção substitua a URL pelo chave de acesso real da NFC-e.
 */
function qrCodeSVG(vendaId: number): string {
  // Gera um QR Code 21×21 simples via SVG (padrão visual, não decodificável como NFC-e real).
  // Dimensões do módulo QR versão 1.
  const data = `https://www.sefaz.sp.gov.br/nfce/consulta?vendaId=${vendaId}&storecell=1`;
  const size = 21;
  const cell = 6;
  const quiet = 4;
  const total = size * cell + quiet * 2;

  // Cria uma matriz determinística baseada na string de dados (pseudo-QR visual).
  const matrix: boolean[][] = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (__, col) => {
      // Finder patterns (cantos)
      const inFinder = (r: number, c: number) =>
        (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
      if (inFinder(row, col)) {
        const br = row < 7 ? row : row - (size - 7);
        const bc = col < 7 ? col : col >= size - 7 ? col - (size - 7) : col;
        return (br === 0 || br === 6 || bc === 0 || bc === 6 || (br >= 2 && br <= 4 && bc >= 2 && bc <= 4));
      }
      // Timing patterns
      if (row === 6 || col === 6) return (row + col) % 2 === 0;
      // Dados pseudo-aleatórios baseados no conteúdo
      const idx = (row * size + col) % data.length;
      return (data.charCodeAt(idx) + row * 3 + col * 7) % 3 !== 0;
    })
  );

  const rects = matrix.flatMap((row, r) =>
    row.map((on, c) =>
      on ? `<rect x="${quiet + c * cell}" y="${quiet + r * cell}" width="${cell}" height="${cell}"/>` : ''
    )
  ).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="${total}" viewBox="0 0 ${total} ${total}" style="display:block;margin:0 auto">
  <rect width="${total}" height="${total}" fill="white"/>
  <g fill="black">${rects}</g>
</svg>`;
}

function gerarHtml(
  venda: Venda,
  itens: ItemVenda[],
  produtos: Produto[],
  clientes: Cliente[],
): string {
  const nomeCliente = venda.clienteId
    ? (clientes.find(c => c.clienteId === venda.clienteId)?.nome ?? `Cliente #${venda.clienteId}`)
    : 'Consumidor Final';

  const nomeProduto = (produtoId: number) =>
    produtos.find(p => p.produtoId === produtoId)?.nome ?? `Produto #${produtoId}`;

  const linhasItens = itens.map((item, i) => {
    const subtotal = item.precoUnitario * item.quantidade;
    return `
      <tr class="${i % 2 === 0 ? 'even' : 'odd'}">
        <td class="item-nome">${nomeProduto(item.produtoId)}</td>
        <td class="center">${item.quantidade}</td>
        <td class="right">${formatarMoeda(item.precoUnitario)}</td>
        <td class="right">${formatarMoeda(subtotal)}</td>
      </tr>`;
  }).join('');

  const subtotal = itens.reduce((s, i) => s + i.precoUnitario * i.quantidade, 0);
  const desconto = venda.desconto ?? 0;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <title>Nota Fiscal – Venda #${venda.vendaId}</title>
  <style>
    @page {
      size: 80mm auto;
      margin: 0;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      width: 80mm;
      min-height: 100vh;
      font-family: 'Courier New', Courier, monospace;
      font-size: 10pt;
      color: #000;
      background: #fff;
      padding: 6mm 5mm 10mm;
    }

    /* ── HERO ── */
    .hero {
      text-align: center;
      border-bottom: 1px dashed #000;
      padding-bottom: 5mm;
      margin-bottom: 4mm;
    }

    .hero .logo {
      font-size: 18pt;
      font-weight: 900;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-bottom: 2mm;
    }

    .hero .tagline {
      font-size: 7.5pt;
      color: #333;
      margin-bottom: 3mm;
    }

    .hero .info-line {
      font-size: 8pt;
      line-height: 1.6;
    }

    .hero .cnpj {
      font-size: 8.5pt;
      font-weight: bold;
      margin-top: 2mm;
    }

    /* ── CABEÇALHO DA NOTA ── */
    .nota-header {
      border: 1px dashed #000;
      padding: 2.5mm;
      margin-bottom: 4mm;
      font-size: 8pt;
      line-height: 1.7;
    }

    .nota-header .title {
      text-align: center;
      font-size: 10pt;
      font-weight: 900;
      letter-spacing: 1px;
      text-transform: uppercase;
      margin-bottom: 2mm;
    }

    .nota-header .row {
      display: flex;
      justify-content: space-between;
    }

    /* ── ITENS ── */
    .section-title {
      font-size: 8pt;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 1px;
      border-bottom: 1px dashed #000;
      padding-bottom: 1.5mm;
      margin-bottom: 2mm;
    }

    table.itens {
      width: 100%;
      border-collapse: collapse;
      font-size: 8pt;
      margin-bottom: 3mm;
    }

    table.itens thead th {
      font-weight: bold;
      text-transform: uppercase;
      font-size: 7pt;
      border-bottom: 1px dashed #000;
      padding-bottom: 1.5mm;
      padding-top: 1.5mm;
    }

    table.itens td, table.itens th {
      padding: 1mm 1mm;
    }

    table.itens th.right,
    table.itens td.right { text-align: right; }

    table.itens th.center,
    table.itens td.center { text-align: center; }

    table.itens td.item-nome { max-width: 38mm; word-break: break-word; white-space: normal; }

    table.itens tr.odd { background: #f8f8f8; }

    /* ── TOTAIS ── */
    .totais {
      border-top: 1px dashed #000;
      border-bottom: 1px dashed #000;
      padding: 2mm 1mm;
      margin-bottom: 4mm;
    }

    .totais .total-row {
      display: flex;
      justify-content: space-between;
      font-size: 8.5pt;
      line-height: 2;
    }

    .totais .total-row.grand {
      font-size: 11pt;
      font-weight: 900;
      border-top: 1px solid #000;
      margin-top: 1.5mm;
      padding-top: 1.5mm;
    }

    .totais .total-row.pagamento {
      font-size: 8pt;
      color: #333;
    }

    /* ── QR CODE ── */
    .qrcode-section {
      text-align: center;
      border-top: 1px dashed #000;
      padding-top: 4mm;
      margin-top: 2mm;
    }

    .qrcode-section .qr-title {
      font-size: 7.5pt;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 3mm;
      font-weight: bold;
    }

    .qrcode-section .qr-url {
      font-size: 6.5pt;
      color: #555;
      margin-top: 2mm;
      word-break: break-all;
    }

    .qrcode-section .qr-disclaimer {
      font-size: 6pt;
      color: #666;
      margin-top: 2mm;
    }

    /* ── RODAPÉ ── */
    .footer {
      text-align: center;
      font-size: 7pt;
      color: #555;
      margin-top: 5mm;
      border-top: 1px dashed #000;
      padding-top: 3mm;
    }

    @media print {
      body { padding: 0 3mm 8mm; }
    }
  </style>
</head>
<body>

  <!-- SESSÃO 1: HERO – dados da empresa -->
  <div class="hero">
    <div class="logo">${EMPRESA.nome}</div>
    <div class="tagline">Assistência Técnica &amp; Vendas de Celulares</div>
    <div class="info-line">
      ${EMPRESA.endereco}<br>
      Tel: ${EMPRESA.telefone}<br>
      ${EMPRESA.email}
    </div>
    <div class="cnpj">CNPJ: ${EMPRESA.cnpj}</div>
  </div>

  <!-- Cabeçalho da nota -->
  <div class="nota-header">
    <div class="title">Nota Fiscal – Cupom</div>
    <div class="row"><span>Nº Venda:</span><strong>#${venda.vendaId}</strong></div>
    <div class="row"><span>Data / Hora:</span><span>${formatarData(venda.dataVenda)}</span></div>
    <div class="row"><span>Cliente:</span><span>${nomeCliente}</span></div>
    <div class="row"><span>Pagamento:</span><span>${venda.metodoPagamento}</span></div>
  </div>

  <!-- SESSÃO 2: Itens de venda -->
  <div class="section-title">Itens</div>
  <table class="itens">
    <thead>
      <tr>
        <th>Descrição</th>
        <th class="center">Qtd</th>
        <th class="right">Unit.</th>
        <th class="right">Total</th>
      </tr>
    </thead>
    <tbody>
      ${linhasItens}
    </tbody>
  </table>

  <div class="totais">
    <div class="total-row">
      <span>Subtotal</span>
      <span>${formatarMoeda(subtotal)}</span>
    </div>
    ${desconto > 0 ? `<div class="total-row">
      <span>Desconto</span>
      <span>- ${formatarMoeda(desconto)}</span>
    </div>` : ''}
    <div class="total-row grand">
      <span>TOTAL</span>
      <span>${formatarMoeda(venda.valorTotal)}</span>
    </div>
    <div class="total-row pagamento">
      <span>Forma de pagamento</span>
      <span>${venda.metodoPagamento}</span>
    </div>
  </div>

  <!-- SESSÃO 3: QR Code SEFAZ -->
  <div class="qrcode-section">
    <div class="qr-title">Consulte sua NFC-e</div>
    ${qrCodeSVG(venda.vendaId)}
    <div class="qr-url">https://www.sefaz.sp.gov.br/nfce/consulta?vendaId=${venda.vendaId}</div>
    <div class="qr-disclaimer">
      Documento auxiliar da Nota Fiscal de Consumidor Eletrônica.<br>
      Consulte a validade em: www.sefaz.sp.gov.br
    </div>
  </div>

  <div class="footer">
    Obrigado pela preferência! 🛍️<br>
    ${EMPRESA.nome} &bull; ${EMPRESA.telefone}
  </div>

</body>
</html>`;
}

@Injectable({ providedIn: 'root' })
export class NotaFiscalService {
  /**
   * Abre a nota fiscal em uma nova aba e aciona o diálogo de impressão/PDF do navegador.
   */
  abrir(
    venda: Venda,
    itens: ItemVenda[],
    produtos: Produto[],
    clientes: Cliente[],
  ): void {
    const itensDaVenda = itens.filter(i => i.vendaId === venda.vendaId);
    const html = gerarHtml(venda, itensDaVenda, produtos, clientes);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const janela = window.open(url, '_blank');
    if (janela) {
      janela.addEventListener('load', () => {
        // Pequeno delay para garantir que o CSS foi aplicado
        setTimeout(() => {
          janela.print();
          // Libera a URL do blob após o usuário interagir com o diálogo
          setTimeout(() => URL.revokeObjectURL(url), 60_000);
        }, 400);
      });
    }
  }
}
