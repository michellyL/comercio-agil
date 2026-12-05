// Central de relatórios: números do mês + atalhos para os três relatórios.
import { montarTela, exigirAdmin, rota } from '../componentes/shell.js';
import { RelatoriosApi } from '../api/servicos.js';
import { metricas, tabela } from '../componentes/ui.js';
import { moeda } from '../componentes/formatadores.js';

exigirAdmin();
const tela = montarTela({ ativo: 'Relatórios', caminho: 'Relatórios', titulo: 'Relatórios', subtitulo: 'Faturamento, despesas e tendências da loja.' });
const cartao = (href, t, d) => `<a class="card profile-link" href="${rota(href)}"><b>${t}</b><p>${d}</p></a>`;
try {
  const p = await RelatoriosApi.painel();
  tela.conteudo.innerHTML = `${metricas([
    { rotulo: 'Faturamento do mês', valor: moeda(p.faturamentoMes), nota: `${p.vendasNoMes} vendas` },
    { rotulo: 'Despesas do mês', valor: moeda(p.despesasMes), nota: 'Pagas e em aberto', destaque: 'pink' },
    { rotulo: 'Clientes novos', valor: String(p.clientesNovos), nota: 'Neste mês' }])}
    <h2 class="sub-titulo">Relatórios para exportar <small>(PDF e Excel)</small></h2>
    <section class="profile-cards cinco">${cartao('relatorio-vendas', 'Vendas', 'Vendas por período, com pagamento, desconto e total.')}
      ${cartao('relatorio-financeiro', 'Financeiro', 'Despesas pagas e em aberto contra o faturamento.')}
      ${cartao('relatorio-estoque', 'Estoque', 'Saldos, mínimos e valor parado em estoque.')}
      ${cartao('relatorio-produtos', 'Produtos', 'Catálogo com preço de custo, venda e margem.')}
      ${cartao('relatorio-clientes', 'Clientes', 'Cadastro e total comprado por cliente.')}</section>
    <h2 class="sub-titulo">Análises</h2>
    <section class="profile-cards three">${cartao('relatorio-lucro', 'Lucro', 'Receita, custo dos produtos, despesas e lucro por produto.')}
      ${cartao('relatorio-abc', 'Classificação ABC', 'Produtos A, B e C pelo valor vendido (80% / 15% / 5%).')}
      ${cartao('relatorio-tendencias', 'Tendências de venda', 'Média móvel de 3 semanas e risco de ruptura de estoque.')}</section>
    <section class="card data-card" style="margin-top:24px"><h2 style="margin:0 0 12px;font-size:18px;font-weight:500">Mais vendidos</h2>
      ${tabela(['Código', 'Produto', 'Unidades'], p.maisVendidos.map(x => [x.codigo, x.descricao, String(x.unidades)]))}</section>`;
} catch (e) { tela.erro(e); }
