import { montarRelatorio, dinheiro, inteiro } from '../componentes/relatorio.js';
import { ProdutosApi } from '../api/servicos.js';
import { moeda } from '../componentes/formatadores.js';

const estado = p => p.estoqueAtual === 0 ? 'Sem estoque' : p.estoqueAtual <= p.estoqueMinimo ? 'Estoque baixo' : 'Em dia';
await montarRelatorio({
  caminho: 'Estoque', titulo: 'Relatório de estoque', subtitulo: 'Saldos, mínimos e valor parado em estoque',
  filtros: [{ id: 'situacao', rotulo: 'Situação', tipo: 'select', opcoes: [{ valor: '', texto: 'Todas' }, 'Em dia', 'Estoque baixo', 'Sem estoque'] }],
  gerar: async f => {
    const todos = (await ProdutosApi.listar()).filter(p => p.ativo), l = todos.filter(p => !f.situacao || estado(p) === f.situacao);
    return {
      metricas: [{ rotulo: 'Unidades em estoque', valor: String(l.reduce((s, p) => s + p.estoqueAtual, 0)), nota: `${l.length} produtos` },
        { rotulo: 'Valor em estoque (venda)', valor: moeda(l.reduce((s, p) => s + p.preco * p.estoqueAtual, 0)), nota: 'Preço de venda × saldo' },
        { rotulo: 'Estoque baixo', valor: String(todos.filter(p => estado(p) === 'Estoque baixo').length), nota: 'Abaixo do mínimo', destaque: 'pink' },
        { rotulo: 'Sem estoque', valor: String(todos.filter(p => estado(p) === 'Sem estoque').length), nota: 'Saldo zerado', destaque: 'pink' }],
      colunas: ['Código', 'Produto', 'Categoria', 'Cor', 'Tamanho', 'Atual', 'Mínimo', 'Situação', 'Valor em estoque'],
      linhas: l.map(p => [p.codigo, p.descricao, p.categoria ? p.categoria.nome : '—', p.cor || '—', p.tamanho || '—', inteiro(p.estoqueAtual), inteiro(p.estoqueMinimo), estado(p), dinheiro(p.preco * p.estoqueAtual)])
    };
  }
});
