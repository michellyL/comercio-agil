import { montarFormulario, campo, valorDe, poeValor } from '../componentes/formulario.js';
import { FornecedoresApi } from '../api/servicos.js';
import { idDaUrl } from '../componentes/shell.js';
import { validarPessoa, mascaraCnpj, mascaraTel } from '../componentes/validacao.js';

const id = idDaUrl();
const tela = montarFormulario({
  ativo: 'Fornecedores', caminho: id ? 'Fornecedores / Editar fornecedor' : 'Fornecedores / Novo fornecedor', titulo: id ? 'Editar fornecedor' : 'Novo fornecedor',
  secao: 'Informações do fornecedor', voltar: 'fornecedores', textoSalvar: id ? 'Salvar alterações' : 'Salvar fornecedor',
  campos: [
    campo({ id: 'nome', rotulo: 'Nome / razão social', obrigatorio: true }),
    campo({ id: 'cnpj', rotulo: 'CNPJ', placeholder: '00.000.000/0000-00' }),
    campo({ id: 'telefone', rotulo: 'Telefone', obrigatorio: true }),
    campo({ id: 'email', rotulo: 'E-mail', obrigatorio: true, tipoInput: 'email' }),
    campo({ id: 'tipo', rotulo: 'Tipo de fornecimento', obrigatorio: true, tipo: 'select', opcoes: ['Vestuário', 'Calçados', 'Acessórios', 'Embalagens', 'Outros'] }),
    campo({ id: 'cidade', rotulo: 'Cidade' }), campo({ id: 'uf', rotulo: 'UF' })
  ],
  salvar: async () => {
    validarPessoa({ nome: valorDe('nome'), email: valorDe('email'), telefone: valorDe('telefone'), cnpj: valorDe('cnpj') });
    const dados = { nome: valorDe('nome'), cnpj: valorDe('cnpj'), telefone: valorDe('telefone'), email: valorDe('email'), tipoFornecimento: valorDe('tipo'), cidade: valorDe('cidade'), uf: valorDe('uf') };
    await (id ? FornecedoresApi.atualizar(id, dados) : FornecedoresApi.criar(dados));
  }
});
document.getElementById('cnpj').addEventListener('input', e => { e.target.value = mascaraCnpj(e.target.value); });
document.getElementById('telefone').addEventListener('input', e => { e.target.value = mascaraTel(e.target.value); });
if (id) FornecedoresApi.buscar(id).then(f => { poeValor('nome', f.nome); poeValor('cnpj', f.cnpj); poeValor('telefone', f.telefone); poeValor('email', f.email); poeValor('tipo', f.tipoFornecimento); poeValor('cidade', f.cidade); poeValor('uf', f.uf); }).catch(e => tela.erro(e));
