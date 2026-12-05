import { montarLista, opcoesDe } from '../componentes/lista.js';
import { celulaNome, situacao, botaoEditar, botaoExcluir, acoes } from '../componentes/ui.js';
import { foto, detalheProduto } from '../componentes/modal.js';
import { ProdutosApi } from '../api/servicos.js';
import { moeda } from '../componentes/formatadores.js';
import { rota } from '../componentes/shell.js';

const baixo = p => p.estoqueAtual > 0 && p.estoqueAtual <= p.estoqueMinimo;
const estado = p => p.estoqueAtual === 0 ? 'Sem estoque' : baixo(p) ? 'Estoque baixo' : 'Em dia';
await montarLista({
  ativo: 'Produtos', titulo: 'Produtos', subtitulo: 'Catálogo, preços e variações',
  acao: { texto: 'Novo produto', href: rota('produto-form') },
  carregar: () => ProdutosApi.listar(),
  resumo: p => [{ rotulo: 'Produtos cadastrados', valor: String(p.length), nota: 'No catálogo da loja' },
    { rotulo: 'Produtos ativos', valor: String(p.filter(x => x.ativo).length), nota: 'Disponíveis para venda' },
    { rotulo: 'Estoque baixo', valor: String(p.filter(x => x.estoqueAtual <= x.estoqueMinimo).length), nota: 'Abaixo do estoque mínimo', destaque: 'pink' },
    { rotulo: 'Unidades em estoque', valor: String(p.reduce((s, x) => s + x.estoqueAtual, 0)), nota: 'Somando todas as variações' }],
  placeholder: 'Buscar por nome ou código',
  abas: [{ nome: 'Todos', testa: () => true }, { nome: 'Ativos', testa: p => p.ativo }, { nome: 'Inativos', testa: p => !p.ativo }],
  aoClicar: (p, { excluir }) => detalheProduto(p, { aoExcluir: excluir }),
  excluir: { nome: p => `o produto ${p.descricao}`, executar: p => ProdutosApi.excluir(p.id) },
  colunas: ['Produto', 'Categoria', 'Preço de venda', 'Estoque', 'Status', 'Ações'],
  texto: p => `${p.descricao} ${p.codigo} ${p.cor || ''} ${p.tamanho || ''}`,
  linha: p => [`<div class="prod-cell">${foto(p)}${celulaNome(p.descricao, `${p.codigo} • ${p.cor || '-'} • ${p.tamanho || '-'}`)}</div>`, p.categoria ? p.categoria.nome : '—', moeda(p.preco),
    `${p.estoqueAtual} un.${p.estoqueAtual === 0 ? ' • Sem estoque' : baixo(p) ? ' • Estoque baixo' : ''}`,
    situacao(p.ativo ? 'Ativo' : 'Inativo', p.ativo ? 'green' : 'gray'), acoes(botaoEditar(rota('produto-form') + '?id=' + p.id), botaoExcluir())],
  filtros: [
    { rotulo: 'Categoria', opcoes: l => opcoesDe(l, p => p.categoria && p.categoria.nome), testa: (p, v) => p.categoria && p.categoria.nome === v },
    { rotulo: 'Estoque', opcoes: () => ['Em dia', 'Estoque baixo', 'Sem estoque'].map(v => ({ valor: v, texto: v })), testa: (p, v) => estado(p) === v },
    { rotulo: 'Tamanho', opcoes: l => opcoesDe(l, p => p.tamanho), testa: (p, v) => p.tamanho === v }],
  unidade: 'produtos'
});
