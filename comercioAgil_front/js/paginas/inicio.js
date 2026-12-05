// Início: administrador vê o resumo do mês; operador vê a meta e a comissão dele.
import { montarTela, rota } from '../componentes/shell.js';
import { icone } from '../componentes/icones.js';
import { moeda, dataCurta, numeroVenda, esc } from '../componentes/formatadores.js';
import { RelatoriosApi, VendasApi, OperadorApi } from '../api/servicos.js';
import { sessao, ehAdmin } from '../api/sessao.js';
import { tabela, celulaNome, situacao } from '../componentes/ui.js';

const nome = sessao().nome.split(' ')[0];
const m = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
const mes = m.charAt(0).toUpperCase() + m.slice(1) + ' ⌄';
const tela = montarTela({
  ativo: 'Início', caminho: 'Visão geral', dashboard: true, lado: mes, titulo: `Bem-vindo(a), ${nome}!`,
  subtitulo: ehAdmin() ? 'Um olhar simples para o que move a sua loja.' : 'Veja como está o seu mês até agora.'
});
const situacaoVenda = v => v.status === 'CONCLUIDA' ? situacao('Concluída') : situacao('Cancelada', 'gray');

async function administrador() {
  const [p, vendas] = await Promise.all([RelatoriosApi.painel(), VendasApi.listar()]);
  const vendidos = vendas.filter(v => v.status === 'CONCLUIDA').reduce((s, v) => s + v.itens.reduce((q, i) => q + i.quantidade, 0), 0);
  const linhas = vendas.slice(0, 4).map(v => [celulaNome(v.cliente ? v.cliente.nome : 'Consumidor final', dataCurta(v.dataHora)), numeroVenda(v.id), moeda(v.total), situacaoVenda(v)]);
  tela.conteudo.innerHTML = `
    <section class="hero-metrics">
      <div class="revenue"><span>Faturamento do mês</span><strong class="rosa">${moeda(p.faturamentoMes)}</strong><p>Em ${p.vendasNoMes} vendas neste mês</p></div>
      <div><span>Vendas</span><strong class="rosa">${p.vendasNoMes}</strong></div>
      <div><span>Produtos vendidos</span><strong>${vendidos}</strong></div>
    </section>
    <section class="dashboard-table card">
      <div class="card-title"><h2>Vendas recentes</h2><a href="${rota('vendas')}" class="link-ver">Ver todas</a></div>
      <div class="table-wrap">${tabela(['Cliente', 'Venda', 'Total', 'Status'], linhas)}</div>
    </section>
    <div class="reports-link"><div><strong>Mais detalhes, quando você precisar.</strong><span>Faturamento, despesas e tendências ficam nos relatórios.</span></div>
      <a class="botao-contorno" href="${rota('relatorios')}">Ver relatórios</a></div>`;
}

async function operador() {
  const [r, vendas] = await Promise.all([OperadorApi.resumo(), VendasApi.listar()]);
  const pct = Math.min(100, Math.round(r.percentualDaMeta));
  const comissao = Number(r.comissaoPercentual) / 100;
  const linhas = vendas.slice(0, 4).map(v => [celulaNome(v.cliente ? v.cliente.nome : 'Consumidor final', dataCurta(v.dataHora)), numeroVenda(v.id), moeda(v.total),
    v.status === 'CONCLUIDA' ? `<b class="commission">+ ${moeda(v.total * comissao)}</b>` : '—', situacaoVenda(v)]);
  const estat = (ic, rotulo, valor, nota) => `<div><span class="operator-icon">${icone(ic)}</span><p><small>${rotulo}</small><strong>${valor}</strong><em>${nota}</em></p></div>`;
  tela.conteudo.innerHTML = `
    <section class="operator-goal">
      <div class="goal-main"><span>Sua meta do mês</span>
        <div class="goal-value"><strong>${moeda(r.vendidoNoMes)}</strong><small>de ${moeda(r.metaMensal)}</small></div>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <div class="goal-footer"><b>${r.bateuMeta ? 'Meta batida! Parabéns!' : `Faltam ${moeda(r.faltaParaMeta)} para bater a meta`}</b><em>${pct}% da meta</em></div></div>
      <div class="goal-days"><span>Faltam</span><strong>${r.diasRestantes} dias</strong><small>para fechar o mês</small>
        <b>Ritmo: ${moeda(r.diasRestantes ? Number(r.faltaParaMeta) / r.diasRestantes : 0)} por dia</b></div>
    </section>
    <section class="operator-stats">
      ${estat('comissao', 'Minha comissão', moeda(r.comissaoDoMes), `${r.comissaoPercentual}% sobre as vendas do mês`)}
      ${estat('vendasMes', 'Vendas no mês', r.vendasNoMes, 'Registradas por você')}
      ${estat('clientesNovos', 'Clientes cadastrados', r.clientesCadastrados ?? 0, 'por você neste mês')}
    </section>
    <section class="card operator-table"><div class="card-title"><h2>Minhas vendas recentes</h2><a href="${rota('vendas')}" class="link-ver">Ver todas</a></div>
      <div class="table-wrap">${tabela(['Cliente', 'Venda', 'Total', 'Comissão', 'Situação'], linhas)}</div></section>`;
}
(ehAdmin() ? administrador() : operador()).catch(e => tela.erro(e));
