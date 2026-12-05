import { montarRelatorio, dinheiro, inteiro } from '../componentes/relatorio.js';
import { ClientesApi, VendasApi } from '../api/servicos.js';
import { moeda, dataBR } from '../componentes/formatadores.js';

await montarRelatorio({
  caminho: 'Clientes', titulo: 'Relatório de clientes', subtitulo: 'Cadastro e compras de cada cliente',
  filtros: [{ id: 'situacao', rotulo: 'Situação', tipo: 'select', opcoes: [{ valor: '', texto: 'Todos' }, { valor: 'ativo', texto: 'Ativos' }, { valor: 'inativo', texto: 'Inativos' }] }],
  gerar: async f => {
    const [clientes, vendas] = await Promise.all([ClientesApi.listar(), VendasApi.listar()]);
    const compras = new Map();
    vendas.filter(v => v.status === 'CONCLUIDA' && v.cliente).forEach(v => { const c = compras.get(v.cliente.id) || { n: 0, total: 0 }; c.n++; c.total += Number(v.total); compras.set(v.cliente.id, c); });
    const l = clientes.filter(c => !f.situacao || (f.situacao === 'ativo') === c.ativo);
    const total = l.reduce((s, c) => s + (compras.get(c.id)?.total || 0), 0);
    return {
      metricas: [{ rotulo: 'Clientes', valor: String(l.length), nota: 'No filtro escolhido' }, { rotulo: 'Ativos', valor: String(l.filter(c => c.ativo).length), nota: 'Recebem as novidades' },
        { rotulo: 'Já compraram', valor: String(l.filter(c => compras.has(c.id)).length), nota: 'Com ao menos 1 venda' }, { rotulo: 'Total comprado', valor: moeda(total), nota: 'Vendas concluídas' }],
      colunas: ['Cliente', 'E-mail', 'Telefone', 'Cadastro', 'Status', 'Compras', 'Total comprado'],
      linhas: l.map(c => [c.nome, c.email, c.telefone || '—', dataBR(c.dataCadastro), c.ativo ? 'Ativo' : 'Inativo', inteiro(compras.get(c.id)?.n || 0), dinheiro(compras.get(c.id)?.total || 0)])
    };
  }
});
