// Um objeto por assunto. Cada função = uma rota do back-end (controller).
import { http, httpArquivo } from './http.js';

export const AuthApi = {
  entrar: (email, senha) => http('/auth/login', 'POST', { email, senha }),
  sair: () => http('/auth/logout', 'POST')
};
export const ProdutosApi = {
  listar: () => http('/produtos'), buscar: id => http('/produtos/' + id),
  criar: d => http('/produtos', 'POST', d), atualizar: (id, d) => http('/produtos/' + id, 'PUT', d),
  inativar: id => http('/produtos/' + id + '/inativar', 'PUT'),
  excluir: id => http('/produtos/' + id, 'DELETE'), enviarFoto: (id, arquivo) => httpArquivo('/produtos/' + id + '/imagem', 'arquivo', arquivo)
};
export const CategoriasApi = { listar: () => http('/categorias'), criar: nome => http('/categorias', 'POST', { nome }) };
export const EstoqueApi = {
  historico: () => http('/estoque/historico'),
  entrada: d => http('/estoque/entrada', 'POST', d),
  ajuste: d => http('/estoque/ajuste', 'POST', d)
};
export const VendasApi = {
  listar: () => http('/vendas'), registrar: d => http('/vendas', 'POST', d), cancelar: id => http('/vendas/' + id + '/cancelar', 'PUT')
};
export const ClientesApi = {
  listar: () => http('/clientes'), buscar: id => http('/clientes/' + id), criar: d => http('/clientes', 'POST', d),
  atualizar: (id, d) => http('/clientes/' + id, 'PUT', d), inativar: id => http('/clientes/' + id + '/inativar', 'PUT'),
  ativar: id => http('/clientes/' + id + '/ativar', 'PUT'), excluir: id => http('/clientes/' + id, 'DELETE')
};
export const FornecedoresApi = {
  listar: () => http('/fornecedores'), buscar: id => http('/fornecedores/' + id), criar: d => http('/fornecedores', 'POST', d),
  atualizar: (id, d) => http('/fornecedores/' + id, 'PUT', d), inativar: id => http('/fornecedores/' + id + '/inativar', 'PUT'), excluir: id => http('/fornecedores/' + id, 'DELETE')
};
export const DespesasApi = {
  listar: () => http('/despesas'), buscar: id => http('/despesas/' + id), criar: d => http('/despesas', 'POST', d),
  atualizar: (id, d) => http('/despesas/' + id, 'PUT', d), darBaixa: id => http('/despesas/' + id + '/baixa', 'PUT'), excluir: id => http('/despesas/' + id, 'DELETE')
};
export const AlertasApi = { listar: () => http('/alertas'), recalcular: () => http('/alertas/recalcular', 'POST'),
  marcarLido: id => http(`/alertas/${id}/lido`, 'POST'), marcarTodosLidos: () => http('/alertas/lidos', 'POST') };
export const RelatoriosApi = {
  painel: () => http('/relatorios/painel'),
  vendas: (inicio, fim) => http(`/relatorios/vendas?inicio=${inicio}&fim=${fim}`),
  lucro: (inicio, fim) => http(`/relatorios/lucro?inicio=${inicio}&fim=${fim}`),
  abc: (inicio, fim) => http(`/relatorios/abc?inicio=${inicio}&fim=${fim}`),
  tendencias: () => http('/relatorios/tendencias')
};
export const NovidadesApi = {
  modelos: () => http('/novidades/modelos'), historico: () => http('/novidades'), previa: d => http('/novidades/previa', 'POST', d), enviar: d => http('/novidades/enviar', 'POST', d)
};
export const UsuariosApi = {
  listar: () => http('/usuarios'), criar: d => http('/usuarios', 'POST', d), atualizar: (id, d) => http('/usuarios/' + id, 'PUT', d),
  inativar: id => http('/usuarios/' + id + '/inativar', 'PUT'), ativar: id => http('/usuarios/' + id + '/ativar', 'PUT'), excluir: id => http('/usuarios/' + id, 'DELETE')
};
export const OperadorApi = { resumo: () => http('/operador/resumo') };
