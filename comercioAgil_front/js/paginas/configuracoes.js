import { montarTela, exigirAdmin, botaoPrincipal, rota } from '../componentes/shell.js';
import { UsuariosApi } from '../api/servicos.js';
import { situacao } from '../componentes/ui.js';
import { confirmar } from '../componentes/modal.js';
import { icone } from '../componentes/icones.js';
import { esc, moeda } from '../componentes/formatadores.js';
import { sessao } from '../api/sessao.js';

exigirAdmin();
const tela = montarTela({ ativo: 'Configurações', caminho: 'Configurações', titulo: 'Configurações', subtitulo: 'Cadastre, edite e inative usuários e escolha o que cada um pode acessar.', acao: botaoPrincipal('Novo usuário', rota('usuario-form')) });
const iniciais = n => n.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase();
const pct = v => String(Number(v || 0)).replace('.', ',') + '%';
const eu = sessao();
let usuarios = [];

function desenhar() {
  const u = usuarios;
  tela.conteudo.innerHTML = `<section class="card users-card ampla"><header><h2>Usuários do sistema</h2><span>${u.length} usuários</span></header>
    <div class="users-head"><span>Usuário</span><span>Perfil</span><span>Salário • meta • comissão</span><span>Situação</span><span>Ações</span></div>
    ${u.map(x => `<article><b class="${x.perfil === 'OPERADOR' ? 'pink' : ''}">${iniciais(x.nome)}</b><div><strong>${esc(x.nome)}</strong><small>${esc(x.email)}</small></div>
      <em class="${x.perfil === 'OPERADOR' ? 'operator' : ''}">${x.perfil === 'ADMINISTRADOR' ? 'Administrador' : 'Operador'}</em>
      <div class="valores">${x.perfil === 'OPERADOR' ? `<span>Salário <b>${moeda(x.salario || 0)}</b></span><span>Meta <b>${moeda(x.metaMensal || 0)}</b> • Comissão <b>${pct(x.comissaoPercentual)}</b></span>` : '<span class="sem">Não se aplica</span>'}</div>
      ${situacao(x.ativo ? 'Ativo' : 'Inativo', x.ativo ? 'green' : 'gray')}
      <div class="acoes-linha"><a class="icon-button" href="${rota('usuario-form')}?id=${x.id}" title="Editar">${icone('editar')}</a>
        ${x.id === eu.id ? '' : `${x.ativo ? `<button type="button" class="text-action mini" data-inativar="${x.id}">Inativar</button>` : `<button type="button" class="text-action mini" data-ativar="${x.id}">Ativar</button>`}
        <button type="button" class="icon-button" data-excluir="${x.id}" title="Excluir">${icone('lixo')}</button>`}</div></article>`).join('')}</section>
    <section class="profile-cards"><div><b>Administrador</b><p>Acessa tudo, inclusive a área de Gestão: despesas, relatórios, novidades, alertas e configurações. Não tem meta, comissão nem salário no sistema.</p></div>
      <div><b>Operador</b><p>Usa vendas, produtos, estoque, clientes e fornecedores. A área de Gestão fica bloqueada. Tem salário, meta mensal e comissão.</p></div></section>`;
}
async function carregar() { try { usuarios = await UsuariosApi.listar(); desenhar(); } catch (e) { tela.erro(e); } }

tela.conteudo.addEventListener('click', async e => {
  const nome = id => (usuarios.find(x => String(x.id) === String(id)) || {}).nome;
  const ina = e.target.closest('[data-inativar]'), ati = e.target.closest('[data-ativar]'), exc = e.target.closest('[data-excluir]');
  try {
    if (ina) {
      if (!await confirmar({ titulo: 'Inativar usuário', botao: 'Inativar', texto: `Inativar ${nome(ina.dataset.inativar)}? Ele deixa de conseguir entrar no sistema, mas o histórico é mantido. Você pode reativar depois.` })) return;
      await UsuariosApi.inativar(ina.dataset.inativar); await carregar(); tela.ok('Usuário inativado.');
    } else if (ati) {
      await UsuariosApi.ativar(ati.dataset.ativar); await carregar(); tela.ok('Usuário ativado.');
    } else if (exc) {
      if (!await confirmar({ titulo: 'Excluir usuário', texto: `Excluir ${nome(exc.dataset.excluir)}? Se ele já tiver vendas, movimentações ou clientes cadastrados, será apenas inativado para manter o histórico.` })) return;
      const r = await UsuariosApi.excluir(exc.dataset.excluir); await carregar(); tela.ok((r && r.mensagem) || 'Usuário excluído.');
    }
  } catch (err) { tela.erro(err); }
});
await carregar();
