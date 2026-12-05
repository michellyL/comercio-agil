import { icone } from '../componentes/icones.js';
import { montarLista, opcoesDe } from '../componentes/lista.js';
import { celulaNome, situacao, botaoEditar } from '../componentes/ui.js';
import { foto } from '../componentes/modal.js';
import { ProdutosApi, EstoqueApi } from '../api/servicos.js';
import { rota } from '../componentes/shell.js';
import { dataHoraBR } from '../componentes/formatadores.js';

const estado = p => p.estoqueAtual === 0 ? 'Sem estoque' : p.estoqueAtual <= p.estoqueMinimo ? 'Estoque baixo' : 'Em dia';
const tom = { 'Sem estoque': 'pink', 'Estoque baixo': 'yellow', 'Em dia': 'green' };
const classeNum = p => (p.estoqueAtual === 0 ? 'zero' : p.estoqueAtual <= p.estoqueMinimo ? 'baixo' : '');
const TIPO = { ENTRADA: 'Entrada', VENDA: 'Saída', AJUSTE: 'Ajuste' };
const hoje = () => new Date().toISOString().slice(0, 10);

await montarLista({
  ativo: 'Estoque', titulo: 'Estoque', subtitulo: 'Acompanhe saldos, mínimos e movimentações dos produtos.',
  extra: `<a class="link-historico" href="${rota('estoque-historico')}">${icone('historico')}Histórico</a>`,
  acao: { texto: 'Registrar entrada', href: rota('estoque-entrada'), icone: false },
  carregar: async () => {
    const [produtos, historico] = await Promise.all([ProdutosApi.listar(), EstoqueApi.historico().catch(() => [])]);
    const ultima = new Map();
    historico.forEach(m => { if (!ultima.has(m.produto.id)) ultima.set(m.produto.id, m); });   // histórico vem do mais novo para o mais antigo
    produtos.forEach(p => { p.ultima = ultima.get(p.id) || null; });
    produtos.movHoje = historico.filter(m => String(m.dataHora).slice(0, 10) === hoje()).length;
    return produtos;
  },
  resumo: p => [{ rotulo: 'Unidades em estoque', valor: String(p.reduce((s, x) => s + x.estoqueAtual, 0)), nota: 'Somando todas as variações' },
    { rotulo: 'Produtos monitorados', valor: String(p.length), nota: 'Todos os itens do catálogo' },
    { rotulo: 'Precisam de reposição', valor: String(p.filter(x => estado(x) !== 'Em dia').length), nota: `${p.filter(x => estado(x) === 'Estoque baixo').length} com estoque baixo • ${p.filter(x => estado(x) === 'Sem estoque').length} sem estoque`, destaque: 'pink' },
    { rotulo: 'Movimentações hoje', valor: String(p.movHoje || 0), nota: 'Entradas, saídas e ajustes' }],
  placeholder: 'Buscar por produto, código ou código de barras',
  abas: [{ nome: 'Todos', testa: () => true }, { nome: 'Em dia', testa: p => estado(p) === 'Em dia' },
    { nome: 'Estoque baixo', testa: p => estado(p) === 'Estoque baixo' }, { nome: 'Sem estoque', testa: p => estado(p) === 'Sem estoque' }],
  colunas: ['Produto', 'Atual', 'Mínimo', 'Situação', 'Última movimentação', 'Ações'],
  texto: p => `${p.descricao} ${p.codigo}`,
  linha: p => [`<div class="prod-cell">${foto(p)}${celulaNome(p.descricao, `${p.codigo} • ${p.cor || '-'} • ${p.tamanho || '-'}${p.ativo ? '' : ' • Inativo'}`)}</div>`,
    `<span class="num ${classeNum(p)}">${p.estoqueAtual}</span>`, String(p.estoqueMinimo), situacao(estado(p), tom[estado(p)]),
    p.ultima ? `<div class="ultima">${dataHoraBR(p.ultima.dataHora).replace(', ', ' • ')}<small>${TIPO[p.ultima.tipo]} • ${p.ultima.origem ? p.ultima.origem.split(' • ')[0] : ''}</small></div>` : '—',
    botaoEditar(rota('estoque-ajuste') + '?id=' + p.id)],
  filtros: [
    { rotulo: 'Categoria', opcoes: l => opcoesDe(l, p => p.categoria && p.categoria.nome), testa: (p, v) => p.categoria && p.categoria.nome === v },
    { rotulo: 'Situação', opcoes: () => ['Em dia', 'Estoque baixo', 'Sem estoque'].map(v => ({ valor: v, texto: v })), testa: (p, v) => estado(p) === v },
    { rotulo: 'Última movimentação', opcoes: () => ['Entrada', 'Saída', 'Ajuste', 'Sem movimentação'].map(v => ({ valor: v, texto: v })), testa: (p, v) => (p.ultima ? TIPO[p.ultima.tipo] : 'Sem movimentação') === v },
    { rotulo: 'Cadastro', opcoes: () => ['Ativo', 'Inativo'].map(v => ({ valor: v, texto: v })), testa: (p, v) => (p.ativo ? 'Ativo' : 'Inativo') === v }],
  unidade: 'produtos'
});
