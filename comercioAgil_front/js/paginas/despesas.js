import { montarLista, opcoesDe } from '../componentes/lista.js';
import { celulaNome, situacao, botaoEditar, botaoExcluir, acoes } from '../componentes/ui.js';
import { confirmar } from '../componentes/modal.js';
import { DespesasApi } from '../api/servicos.js';
import { moeda, dataBR } from '../componentes/formatadores.js';
import { exigirAdmin, rota } from '../componentes/shell.js';

exigirAdmin();
const vencida = d => !d.paga && new Date(d.vencimento + 'T23:59:59') < new Date();
const soma = l => l.reduce((s, d) => s + Number(d.valor), 0);
await montarLista({
  ativo: 'Despesas', titulo: 'Despesas', subtitulo: 'Contas a pagar e já pagas.',
  acao: { texto: 'Nova despesa', href: rota('despesa-form') },
  carregar: () => DespesasApi.listar(),
  resumo: d => [{ rotulo: 'Total de despesas', valor: moeda(soma(d)), nota: `${d.length} lançamentos` },
    { rotulo: 'Pagas', valor: moeda(soma(d.filter(x => x.paga))), nota: 'Já quitadas' },
    { rotulo: 'Em aberto', valor: moeda(soma(d.filter(x => !x.paga))), nota: 'A pagar', destaque: 'pink' },
    { rotulo: 'Vencidas', valor: String(d.filter(vencida).length), nota: 'Precisam de atenção', destaque: 'danger' }],
  placeholder: 'Buscar por descrição ou categoria',
  abas: [{ nome: 'Todas', testa: () => true }, { nome: 'Em aberto', testa: d => !d.paga }, { nome: 'Pagas', testa: d => d.paga }, { nome: 'Vencidas', testa: vencida }],
  colunas: ['Despesa', 'Categoria', 'Vencimento', 'Valor', 'Situação', 'Ações'],
  texto: d => `${d.descricao} ${d.categoria}`,
  linha: d => [celulaNome(d.descricao, d.recorrente ? 'Recorrente' : 'Pontual'), d.categoria, dataBR(d.vencimento), moeda(d.valor),
    situacao(d.paga ? 'Paga' : vencida(d) ? 'Vencida' : 'Em aberto', d.paga ? 'green' : vencida(d) ? 'danger' : 'yellow'),
    acoes(d.paga ? '' : `<button type="button" class="text-action" data-baixa="${d.id}" style="height:32px;padding:0 12px">Dar baixa</button>`, botaoEditar(rota('despesa-form') + '?id=' + d.id), botaoExcluir())],
  excluir: { nome: d => `a despesa "${d.descricao}"`, executar: d => DespesasApi.excluir(d.id) },
  filtros: [
    { rotulo: 'Categoria', opcoes: l => opcoesDe(l, d => d.categoria), testa: (d, v) => d.categoria === v },
    { rotulo: 'Tipo', opcoes: () => ['Recorrente', 'Pontual'].map(v => ({ valor: v, texto: v })), testa: (d, v) => (d.recorrente ? 'Recorrente' : 'Pontual') === v }],
  unidade: 'despesas'
}).then(tela => tela.conteudo.addEventListener('click', async e => {
  const b = e.target.closest('[data-baixa]'); if (!b) return;
  if (!await confirmar({ titulo: 'Dar baixa', texto: 'Marcar esta despesa como paga?', botao: 'Dar baixa' })) return;
  try { await DespesasApi.darBaixa(b.dataset.baixa); location.reload(); } catch (err) { tela.erro(err); }
}));
