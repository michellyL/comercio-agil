import { montarRelatorio, dinheiro, percentual } from '../componentes/relatorio.js';
import { ProdutosApi } from '../api/servicos.js';
import { moeda } from '../componentes/formatadores.js';

await montarRelatorio({
  caminho: 'Produtos', titulo: 'Relatório de produtos', subtitulo: 'Catálogo com preços e margem de lucro',
  filtros: [{ id: 'situacao', rotulo: 'Situação', tipo: 'select', opcoes: [{ valor: '', texto: 'Todos' }, { valor: 'ativo', texto: 'Ativos' }, { valor: 'inativo', texto: 'Inativos' }] }],
  gerar: async f => {
    const l = (await ProdutosApi.listar()).filter(p => !f.situacao || (f.situacao === 'ativo') === p.ativo);
    const comMargem = l.filter(p => p.margem != null);
    return {
      metricas: [{ rotulo: 'Produtos', valor: String(l.length), nota: 'No filtro escolhido' }, { rotulo: 'Ativos', valor: String(l.filter(p => p.ativo).length), nota: 'Disponíveis para venda' },
        { rotulo: 'Preço médio de venda', valor: moeda(l.length ? l.reduce((s, p) => s + p.preco, 0) / l.length : 0), nota: 'Média do catálogo' },
        { rotulo: 'Margem média', valor: comMargem.length ? (comMargem.reduce((s, p) => s + p.margem, 0) / comMargem.length).toFixed(1).replace('.', ',') + '%' : '—', nota: 'Onde há preço de custo' }],
      colunas: ['Código', 'Produto', 'Categoria', 'Cor', 'Tamanho', 'Preço de custo', 'Preço de venda', 'Margem', 'Status'],
      linhas: l.map(p => [p.codigo, p.descricao, p.categoria ? p.categoria.nome : '—', p.cor || '—', p.tamanho || '—', p.precoCusto != null ? dinheiro(p.precoCusto) : '—', dinheiro(p.preco), p.margem != null ? percentual(p.margem) : '—', p.ativo ? 'Ativo' : 'Inativo'])
    };
  }
});
