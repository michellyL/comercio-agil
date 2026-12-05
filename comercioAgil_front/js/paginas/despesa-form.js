import { montarFormulario, campo, valorDe, poeValor } from '../componentes/formulario.js';
import { DespesasApi } from '../api/servicos.js';
import { exigirAdmin, idDaUrl } from '../componentes/shell.js';

exigirAdmin();
const id = idDaUrl();
const tela = montarFormulario({
  ativo: 'Despesas', caminho: id ? 'Despesas / Editar despesa' : 'Despesas / Nova despesa', titulo: id ? 'Editar despesa' : 'Nova despesa',
  secao: 'Informações da despesa', voltar: 'despesas', textoSalvar: id ? 'Salvar alterações' : 'Salvar despesa',
  campos: [
    campo({ id: 'descricao', rotulo: 'Descrição', obrigatorio: true }),
    campo({ id: 'categoria', rotulo: 'Categoria', obrigatorio: true, tipo: 'select', opcoes: ['Ocupação', 'Energia', 'Água', 'Internet', 'Pessoal', 'Marketing', 'Outros'] }),
    campo({ id: 'valor', rotulo: 'Valor (R$)', obrigatorio: true, placeholder: '0,00' }),
    campo({ id: 'vencimento', rotulo: 'Vencimento', obrigatorio: true, tipoInput: 'date' }),
    campo({ id: 'recorrente', rotulo: 'Recorrência', tipo: 'select', opcoes: [{ valor: 'false', texto: 'Pontual' }, { valor: 'true', texto: 'Recorrente (todo mês)' }] })
  ],
  salvar: async () => {
    const valor = Number(valorDe('valor').replace(/\./g, '').replace(',', '.'));
    if (!valorDe('descricao') || !valor || !valorDe('vencimento')) throw new Error('Preencha descrição, valor e vencimento.');
    const dados = { descricao: valorDe('descricao'), categoria: valorDe('categoria'), valor, vencimento: valorDe('vencimento'), recorrente: valorDe('recorrente') === 'true' };
    await (id ? DespesasApi.atualizar(id, dados) : DespesasApi.criar(dados));
  }
});
if (id) DespesasApi.buscar(id).then(d => { poeValor('descricao', d.descricao); poeValor('categoria', d.categoria); poeValor('valor', String(d.valor).replace('.', ',')); poeValor('vencimento', d.vencimento); poeValor('recorrente', String(d.recorrente)); }).catch(e => tela.erro(e));
