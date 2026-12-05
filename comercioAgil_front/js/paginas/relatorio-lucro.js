// Lucro: receita − descontos − custo dos produtos vendidos − despesas do período.
import { montarRelatorio, dinheiro, inteiro, percentual } from '../componentes/relatorio.js';
import { RelatoriosApi } from '../api/servicos.js';
import { moeda, hojeISO, inicioDoMesISO } from '../componentes/formatadores.js';

await montarRelatorio({
  caminho: 'Lucro', titulo: 'Relatório de lucro', subtitulo: 'Receita, custos e lucro do período',
  filtros: [{ id: 'inicio', rotulo: 'De', tipo: 'date', valor: inicioDoMesISO() }, { id: 'fim', rotulo: 'Até', tipo: 'date', valor: hojeISO() }],
  gerar: async f => {
    if (f.inicio > f.fim) throw new Error('A data inicial não pode ser depois da data final.');
    const r = await RelatoriosApi.lucro(f.inicio, f.fim);
    const aviso = r.produtosSemCusto ? `${r.produtosSemCusto} produto(s) sem preço de custo` : 'Receita líquida − custo';
    return {
      metricas: [
        { rotulo: 'Receita líquida', valor: moeda(r.receitaLiquida), nota: `Bruta ${moeda(r.receitaBruta)} − descontos ${moeda(r.descontos)}` },
        { rotulo: 'Custo dos produtos', valor: moeda(r.custo), nota: 'Preço de custo × unidades vendidas' },
        { rotulo: 'Lucro bruto', valor: moeda(r.lucroBruto), nota: `${r.margemBruta.toFixed(1).replace('.', ',')}% de margem · ${aviso}` },
        { rotulo: 'Lucro líquido', valor: moeda(r.lucroLiquido), nota: `Após ${moeda(r.despesas)} de despesas · ${r.margemLiquida.toFixed(1).replace('.', ',')}%`, destaque: 'pink' }],
      colunas: ['Código', 'Produto', 'Unidades', 'Receita', 'Custo', 'Lucro', 'Margem'],
      linhas: r.produtos.map(p => [p.codigo, p.descricao, inteiro(p.unidades), dinheiro(p.receita), dinheiro(p.custo), dinheiro(p.lucro), percentual(p.margem)])
    };
  }
});
