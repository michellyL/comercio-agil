import { montarLista } from '../componentes/lista.js';
import { celulaNome, situacao } from '../componentes/ui.js';
import { confirmar } from '../componentes/modal.js';
import { VendasApi } from '../api/servicos.js';
import { moeda, dataBR, numeroVenda } from '../componentes/formatadores.js';
import { rota } from '../componentes/shell.js';

export const PAGAMENTO = { PIX: 'Pix', DINHEIRO: 'Dinheiro', CREDITO: 'Cartão de crédito', DEBITO: 'Cartão de débito' };
const concluida = v => v.status === 'CONCLUIDA';
const diasDesde = v => (new Date() - new Date(v.dataHora)) / 864e5;

// Venda não se apaga (é registro financeiro): quando algo dá errado, a venda é CANCELADA — o status muda sozinho e o estoque volta.
await montarLista({
  ativo: 'Vendas', titulo: 'Vendas', subtitulo: 'Acompanhe e gerencie todas as vendas da sua loja.',
  acao: { texto: 'Nova venda', href: rota('nova-venda') },
  carregar: () => VendasApi.listar(),
  resumo: v => {
    const ok = v.filter(concluida), fat = ok.reduce((s, x) => s + Number(x.total), 0);
    return [{ rotulo: 'Faturamento', valor: moeda(fat), nota: 'Vendas concluídas' }, { rotulo: 'Total de vendas', valor: String(v.length), nota: 'Registradas no sistema' },
      { rotulo: 'Canceladas', valor: String(v.length - ok.length), nota: 'Estoque devolvido' }];
  },
  placeholder: 'Buscar por venda ou cliente',
  abas: [{ nome: 'Todas', testa: () => true }, { nome: 'Concluídas', testa: concluida }, { nome: 'Canceladas', testa: v => !concluida(v) }],
  filtros: [
    { rotulo: 'Pagamento', opcoes: () => Object.entries(PAGAMENTO).map(([valor, texto]) => ({ valor, texto })), testa: (v, val) => v.formaPagamento === val },
    { rotulo: 'Período', opcoes: () => ['Hoje', 'Últimos 7 dias', 'Este mês'].map(t => ({ valor: t, texto: t })),
      testa: (v, val) => { const d = new Date(v.dataHora), h = new Date(); return val === 'Hoje' ? d.toDateString() === h.toDateString() : val === 'Este mês' ? d.getMonth() === h.getMonth() && d.getFullYear() === h.getFullYear() : diasDesde(v) <= 7; } },
    { rotulo: 'Cliente', opcoes: () => ['Com cliente', 'Consumidor final'].map(t => ({ valor: t, texto: t })), testa: (v, val) => (v.cliente ? 'Com cliente' : 'Consumidor final') === val },
    { rotulo: 'Vendedor', opcoes: l => [...new Set(l.map(v => v.usuario && v.usuario.nome).filter(Boolean))].sort().map(n => ({ valor: n, texto: n })), testa: (v, val) => v.usuario && v.usuario.nome === val }],
  colunas: ['Venda', 'Cliente', 'Pagamento', 'Total', 'Status', 'Ações'],
  texto: v => `${numeroVenda(v.id)} ${v.cliente ? v.cliente.nome : 'consumidor final'}`,
  linha: v => [celulaNome(numeroVenda(v.id), dataBR(v.dataHora)),
    celulaNome(v.cliente ? v.cliente.nome : 'Consumidor final', `${v.itens.length} ${v.itens.length === 1 ? 'item' : 'itens'}`),
    PAGAMENTO[v.formaPagamento] || v.formaPagamento, moeda(v.total),
    situacao(concluida(v) ? 'Concluída' : 'Cancelada', concluida(v) ? 'green' : 'pink'),
    concluida(v) ? '<button type="button" class="outline-action botao-pequeno" data-acao="cancelar">Cancelar venda</button>' : '—'],
  aoAcao: async (v, { tela, recarregar }) => {
    const sim = await confirmar({ titulo: 'Cancelar venda', botao: 'Cancelar venda',
      texto: `Cancelar a venda ${numeroVenda(v.id)} de ${moeda(v.total)}? O status passa para "Cancelada" e os itens voltam ao estoque. Isso não pode ser desfeito.` });
    if (!sim) return;
    try { await VendasApi.cancelar(v.id); await recarregar(); tela.ok(`Venda ${numeroVenda(v.id)} cancelada: status atualizado e estoque devolvido.`); }
    catch (err) { tela.erro(err); }
  },
  unidade: 'vendas'
});
