// Novo cliente / Editar cliente. E-mail é obrigatório (é para onde vão as Novidades). CPF é validado e vai criptografado no back-end.
import { montarFormulario, campo, valorDe, poeValor } from '../componentes/formulario.js';
import { ClientesApi } from '../api/servicos.js';
import { idDaUrl } from '../componentes/shell.js';
import { validarPessoa, mascaraCpf, mascaraTel } from '../componentes/validacao.js';

const id = idDaUrl();

const tela = montarFormulario({
  ativo: 'Clientes', caminho: id ? 'Clientes / Editar cliente' : 'Clientes / Novo cliente', titulo: id ? 'Editar cliente' : 'Novo cliente',
  secao: 'Dados pessoais', voltar: 'clientes', textoSalvar: id ? 'Salvar alterações' : 'Salvar cliente',
  campos: [
    campo({ id: 'nome', rotulo: 'Nome completo', obrigatorio: true }),
    campo({ id: 'cpf', rotulo: 'CPF (opcional)', placeholder: '000.000.000-00' }),
    campo({ id: 'telefone', rotulo: 'Telefone', obrigatorio: true, placeholder: '(00) 00000-0000' }),
    campo({ id: 'email', rotulo: 'E-mail', obrigatorio: true, placeholder: 'nome@exemplo.com', tipoInput: 'email' })
  ],
  salvar: async () => {
    const mascarado = /[•*]/.test(valorDe('cpf'));          // CPF vindo protegido do servidor não é revalidado
    validarPessoa({ nome: valorDe('nome'), email: valorDe('email'), telefone: valorDe('telefone'), cpf: mascarado ? '' : valorDe('cpf') });
    const dados = { nome: valorDe('nome'), email: valorDe('email'), telefone: valorDe('telefone'), cpf: mascarado ? null : valorDe('cpf') || null };
    await (id ? ClientesApi.atualizar(id, dados) : ClientesApi.criar(dados));
  }
});
document.getElementById('cpf').addEventListener('input', e => { e.target.value = mascaraCpf(e.target.value); });
document.getElementById('telefone').addEventListener('input', e => { e.target.value = mascaraTel(e.target.value); });
if (id) ClientesApi.buscar(id).then(c => { poeValor('nome', c.nome); poeValor('cpf', c.cpf); poeValor('telefone', c.telefone); poeValor('email', c.email); }).catch(e => tela.erro(e));
