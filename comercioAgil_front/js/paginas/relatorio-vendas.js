import { montarRelatorio, dinheiro, inteiro } from '../componentes/relatorio.js';
import { RelatoriosApi } from '../api/servicos.js';
import { moeda, dataHoraBR, numeroVenda, hojeISO, inicioDoMesISO } from '../componentes/formatadores.js';

const PAGAMENTO = { PIX: 'Pix', DINHEIRO: 'Dinheiro', CREDITO: 'Crédito', DEBITO: 'Débito' };
await montarRelatorio({
  caminho: 'Vendas', titulo: 'Relatório de vendas', subtitulo: 'Vendas do período escolhido',
  filtros: [{ id: 'inicio', rotulo: 'De', tipo: 'date', valor: inicioDoMesISO() }, { id: 'fim', rotulo: 'Até', tipo: 'date', valor: hojeISO() }],
  gerar: async f => {
    if (f.inicio > f.fim) throw new Error('A data inicial não pode ser depois da data final.');
    const r = await RelatoriosApi.vendas(f.inicio, f.fim);
    return {
      metricas: [{ rotulo: 'Total vendido', valor: moeda(r.total), nota: 'No período' }, { rotulo: 'Vendas', valor: String(r.quantidade), nota: 'Concluídas' }],
      colunas: ['Venda', 'Data', 'Cliente', 'Pagamento', 'Subtotal', 'Desconto', 'Total', 'Status'],
      linhas: r.vendas.map(v => [numeroVenda(v.id), dataHoraBR(v.dataHora), v.cliente ? v.cliente.nome : 'Consumidor final', PAGAMENTO[v.formaPagamento] || v.formaPagamento || '—',
        dinheiro(v.subtotal ?? v.total), dinheiro(v.desconto), dinheiro(v.total), v.status === 'CONCLUIDA' ? 'Concluída' : 'Cancelada'])
    };
  }
});
