import { montarLista, opcoesDe } from '../componentes/lista.js';
import { celulaNome, situacao, botaoEditar, botaoExcluir, acoes } from '../componentes/ui.js';
import { FornecedoresApi } from '../api/servicos.js';
import { rota } from '../componentes/shell.js';

await montarLista({
  ativo: 'Fornecedores', titulo: 'Fornecedores', subtitulo: 'Quem abastece a sua loja.',
  acao: { texto: 'Novo fornecedor', href: rota('fornecedor-form') },
  carregar: () => FornecedoresApi.listar(),
  resumo: f => [{ rotulo: 'Fornecedores', valor: String(f.length), nota: 'Cadastrados' },
    { rotulo: 'Ativos', valor: String(f.filter(x => x.ativo).length), nota: 'Em atividade' },
    { rotulo: 'Inativos', valor: String(f.filter(x => !x.ativo).length), nota: 'Sem fornecimento', destaque: 'pink' },
    { rotulo: 'Tipos de fornecimento', valor: String(new Set(f.map(x => x.tipoFornecimento)).size), nota: 'Categorias diferentes' }],
  placeholder: 'Buscar por nome ou CNPJ',
  abas: [{ nome: 'Todos', testa: () => true }, { nome: 'Ativos', testa: f => f.ativo }, { nome: 'Inativos', testa: f => !f.ativo }],
  colunas: ['Fornecedor', 'CNPJ', 'Telefone', 'Fornecimento', 'Status', 'Ações'],
  texto: f => `${f.nome} ${f.cnpj || ''}`,
  linha: f => [celulaNome(f.nome, f.email || ''), f.cnpj || '—', f.telefone || '—', f.tipoFornecimento || '—', situacao(f.ativo ? 'Ativo' : 'Inativo', f.ativo ? 'green' : 'gray'),
    acoes(botaoEditar(rota('fornecedor-form') + '?id=' + f.id), botaoExcluir())],
  excluir: { nome: f => `o fornecedor ${f.nome}`, executar: f => FornecedoresApi.excluir(f.id) },
  filtros: [
    { rotulo: 'Fornecimento', opcoes: l => opcoesDe(l, f => f.tipoFornecimento), testa: (f, v) => f.tipoFornecimento === v },
    { rotulo: 'Cidade', opcoes: l => opcoesDe(l, f => f.cidade), testa: (f, v) => f.cidade === v },
    { rotulo: 'UF', opcoes: l => opcoesDe(l, f => f.uf), testa: (f, v) => f.uf === v }],
  unidade: 'fornecedores'
});
