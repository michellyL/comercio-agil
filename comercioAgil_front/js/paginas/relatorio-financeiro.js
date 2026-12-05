// Financeiro: despesas do período (por vencimento) comparadas com o faturamento.
import { montarRelatorio, dinheiro } from '../componentes/relatorio.js';
import { DespesasApi, RelatoriosApi } from '../api/servicos.js';
import { moeda, dataBR, hojeISO, inicioDoMesISO } from '../componentes/formatadores.js';

const soma = l => l.reduce((s, d) => s + Number(d.valor), 0);
await montarRelatorio({
  caminho: 'Financeiro', titulo: 'Relatório financeiro', subtitulo: 'Despesas e resultado do período',
  filtros: [{ id: 'inicio', rotulo: 'De', tipo: 'date', valor: inicioDoMesISO() }, { id: 'fim', rotulo: 'Até', tipo: 'date', valor: hojeISO() },
    { id: 'situacao', rotulo: 'Situação', tipo: 'select', opcoes: [{ valor: '', texto: 'Todas' }, { valor: 'paga', texto: 'Pagas' }, { valor: 'aberta', texto: 'Em aberto' }] }],
  gerar: async f => {
    if (f.inicio > f.fim) throw new Error('A data inicial não pode ser depois da data final.');
    const [despesas, vendas] = await Promise.all([DespesasApi.listar(), RelatoriosApi.vendas(f.inicio, f.fim)]);
    const l = despesas.filter(d => d.vencimento >= f.inicio && d.vencimento <= f.fim && (!f.situacao || (f.situacao === 'paga') === d.paga));
    const hoje = hojeISO(), total = soma(l), faturamento = Number(vendas.total);
    return {
      metricas: [{ rotulo: 'Faturamento', valor: moeda(faturamento), nota: `${vendas.quantidade} vendas no período` }, { rotulo: 'Despesas', valor: moeda(total), nota: `${l.length} lançamentos`, destaque: 'pink' },
        { rotulo: 'Pagas / em aberto', valor: `${moeda(soma(l.filter(d => d.paga)))} / ${moeda(soma(l.filter(d => !d.paga)))}`, nota: 'Já quitadas / a pagar' }, { rotulo: 'Resultado', valor: moeda(faturamento - total), nota: 'Faturamento − despesas' }],
      colunas: ['Descrição', 'Categoria', 'Vencimento', 'Recorrência', 'Valor', 'Situação'],
      linhas: l.map(d => [d.descricao, d.categoria, dataBR(d.vencimento), d.recorrente ? 'Recorrente' : 'Pontual', dinheiro(d.valor), d.paga ? 'Paga' : d.vencimento < hoje ? 'Vencida' : 'Em aberto'])
    };
  }
});
