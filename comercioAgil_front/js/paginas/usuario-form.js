// Novo usuário / Editar usuário (editar = a mesma tela com ?id=).
// Administrador NÃO tem meta, comissão nem salário: esses campos ficam escondidos e travados quando o perfil é Administrador.
import { montarFormulario, campo, valorDe, poeValor } from '../componentes/formulario.js';
import { UsuariosApi } from '../api/servicos.js';
import { exigirAdmin, idDaUrl } from '../componentes/shell.js';
import { emailValido, cpfValido, mascaraCpf, sugestaoEmail } from '../componentes/validacao.js';

exigirAdmin();
const id = idDaUrl();
const numero = v => Number(String(v || '').trim().replace(/\./g, '').replace(',', '.'));
const dinheiro = v => (Number.isFinite(v) ? v.toFixed(2).replace('.', ',') : '');

const tela = montarFormulario({
  ativo: 'Configurações', caminho: id ? 'Configurações / Editar usuário' : 'Configurações / Novo usuário', titulo: id ? 'Editar usuário' : 'Novo usuário',
  secao: 'Dados do usuário', voltar: 'configuracoes', textoSalvar: id ? 'Salvar alterações' : 'Salvar usuário',
  campos: [campo({ id: 'nome', rotulo: 'Nome completo', obrigatorio: true }), campo({ id: 'email', rotulo: 'E-mail', obrigatorio: true, tipoInput: 'email' }),
    campo({ id: 'cpf', rotulo: 'CPF', obrigatorio: !id, placeholder: id ? 'Deixe em branco para manter o atual' : '000.000.000-00' }),
    campo({ id: 'senha', rotulo: id ? 'Nova senha' : 'Senha', obrigatorio: !id, tipoInput: 'password', placeholder: id ? 'Deixe em branco para manter a atual' : 'Mínimo 6 caracteres' }),
    campo({ id: 'perfil', rotulo: 'Perfil de acesso', obrigatorio: true, tipo: 'select', opcoes: [{ valor: 'OPERADOR', texto: 'Operador' }, { valor: 'ADMINISTRADOR', texto: 'Administrador' }] }),
    ...(id ? [campo({ id: 'status', rotulo: 'Situação', tipo: 'select', opcoes: [{ valor: 'true', texto: 'Ativo' }, { valor: 'false', texto: 'Inativo (não consegue entrar)' }] })] : []),
    campo({ id: 'salario', rotulo: 'Salário mensal (R$) — operador', placeholder: '1800,00' }),
    campo({ id: 'meta', rotulo: 'Meta mensal de vendas (R$) — operador', placeholder: '25000,00' }),
    campo({ id: 'comissao', rotulo: 'Comissão (%) — operador', placeholder: '7' })],
  salvar: async () => {
    const erros = [], admin = valorDe('perfil') === 'ADMINISTRADOR';
    if (valorDe('nome').length < 3) erros.push('Informe o nome completo.');
    if (!emailValido(valorDe('email'))) erros.push('E-mail inválido. Use o formato nome@dominio.com.');
    else if (sugestaoEmail(valorDe('email'))) erros.push(`O domínio do e-mail parece errado. Você quis dizer ${sugestaoEmail(valorDe('email'))}?`);
    if ((!id || valorDe('cpf')) && !cpfValido(valorDe('cpf'))) erros.push('CPF inválido. Confira os números digitados.');
    if ((!id || valorDe('senha')) && valorDe('senha').length < 6) erros.push('A senha precisa ter pelo menos 6 caracteres.');
    const salario = numero(valorDe('salario')), meta = numero(valorDe('meta')), comissao = numero(valorDe('comissao'));
    if (!admin) {
      if (valorDe('salario') !== '' && !(salario >= 0)) erros.push('O salário é inválido.');
      if (valorDe('meta') !== '' && !(meta >= 0)) erros.push('A meta mensal é inválida.');
      if (valorDe('comissao') !== '' && !(comissao >= 0 && comissao <= 100)) erros.push('A comissão deve estar entre 0 e 100%.');
    }
    if (erros.length) { const e = new Error('Corrija os campos abaixo para continuar.'); e.lista = erros; throw e; }
    const dados = { nome: valorDe('nome'), email: valorDe('email'), cpf: valorDe('cpf'), senha: valorDe('senha'), perfil: valorDe('perfil'),
      salario: admin ? 0 : salario || 0, metaMensal: admin ? 0 : meta || 0, comissaoPercentual: admin ? 0 : comissao || 0, ativo: id ? valorDe('status') === 'true' : true };
    await (id ? UsuariosApi.atualizar(id, dados) : UsuariosApi.criar(dados));
  }
});
document.getElementById('cpf').addEventListener('input', e => { e.target.value = mascaraCpf(e.target.value); });
['salario', 'meta'].forEach(i => document.getElementById(i).addEventListener('input', e => { e.target.value = e.target.value.replace(/[^\d,]/g, ''); }));
document.getElementById('comissao').addEventListener('input', e => { e.target.value = e.target.value.replace(/[^\d,]/g, ''); });

// Administrador: esconde e trava salário, meta e comissão (e limpa o que estava digitado).
const CAMPOS_OPERADOR = ['salario', 'meta', 'comissao'];
function ajustarPerfil() {
  const admin = valorDe('perfil') === 'ADMINISTRADOR';
  CAMPOS_OPERADOR.forEach(i => { const el = document.getElementById(i); el.disabled = admin; if (admin) el.value = ''; el.closest('label').hidden = admin; });
}
document.getElementById('perfil').addEventListener('change', ajustarPerfil);
ajustarPerfil();

if (id) {
  try {
    const u = (await UsuariosApi.listar()).find(x => String(x.id) === String(id));
    if (!u) throw new Error('Usuário não encontrado.');
    poeValor('nome', u.nome); poeValor('email', u.email); poeValor('perfil', u.perfil); poeValor('status', String(u.ativo));
    document.getElementById('cpf').placeholder = `Atual: ${u.cpf || '—'} (deixe em branco para manter)`;
    poeValor('salario', u.salario != null ? dinheiro(Number(u.salario)) : ''); poeValor('meta', u.metaMensal != null ? dinheiro(Number(u.metaMensal)) : '');
    poeValor('comissao', u.comissaoPercentual != null ? String(u.comissaoPercentual).replace('.', ',') : '');
    ajustarPerfil();
  } catch (e) { tela.erro(e); }
}
