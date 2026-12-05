import { montarLista } from '../componentes/lista.js';
import { celulaNome, situacao, botaoEditar, botaoExcluir, acoes } from '../componentes/ui.js';
import { ClientesApi } from '../api/servicos.js';
import { dataBR } from '../componentes/formatadores.js';
import { rota } from '../componentes/shell.js';

await montarLista({
  ativo: 'Clientes', titulo: 'Clientes', subtitulo: 'Cadastro de clientes e contatos.',
  acao: { texto: 'Novo cliente', href: rota('cliente-form') },
  carregar: () => ClientesApi.listar(),
  resumo: c => [{ rotulo: 'Clientes cadastrados', valor: String(c.length), nota: 'Todos com e-mail' },
    { rotulo: 'Clientes ativos', valor: String(c.filter(x => x.ativo).length), nota: 'Recebem as novidades' },
    { rotulo: 'Inativos', valor: String(c.filter(x => !x.ativo).length), nota: 'Fora das campanhas', destaque: 'pink' },
    { rotulo: 'Com telefone', valor: String(c.filter(x => x.telefone).length), nota: 'Contato rápido' }],
  placeholder: 'Buscar por nome, e-mail ou telefone',
  abas: [{ nome: 'Todos', testa: () => true }, { nome: 'Ativos', testa: c => c.ativo }, { nome: 'Inativos', testa: c => !c.ativo }],
  colunas: ['Cliente', 'CPF', 'Telefone', 'Cadastro', 'Status', 'Ações'],
  texto: c => `${c.nome} ${c.email} ${c.telefone || ''}`,
  linha: c => [celulaNome(c.nome, c.email), c.cpf || '—', c.telefone || '—', dataBR(c.dataCadastro), situacao(c.ativo ? 'Ativo' : 'Inativo', c.ativo ? 'green' : 'gray'),
    acoes(botaoEditar(rota('cliente-form') + '?id=' + c.id), botaoExcluir())],
  excluir: { nome: c => `o cliente ${c.nome}`, executar: c => ClientesApi.excluir(c.id) },
  filtros: [
    { rotulo: 'Telefone', opcoes: () => ['Com telefone', 'Sem telefone'].map(v => ({ valor: v, texto: v })), testa: (c, v) => (c.telefone ? 'Com telefone' : 'Sem telefone') === v },
    { rotulo: 'Cadastro', opcoes: () => ['Últimos 7 dias', 'Este mês'].map(v => ({ valor: v, texto: v })), testa: (c, v) => { const d = new Date(c.dataCadastro), h = new Date(); return v === 'Este mês' ? d.getMonth() === h.getMonth() && d.getFullYear() === h.getFullYear() : (h - d) / 864e5 <= 7; } }],
  unidade: 'clientes'
});
