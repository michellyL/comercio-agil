import { montarTela } from '../componentes/shell.js';
import { icone } from '../componentes/icones.js';
import { sessao } from '../api/sessao.js';

const tela = montarTela({ ativo: 'Relatórios', caminho: 'Relatórios', semTitulo: true });
const perfil = sessao().perfil === 'ADMINISTRADOR' ? 'Administrador' : 'Operador';
tela.conteudo.innerHTML = `<section class="restricted-card"><span>${icone('cadeadoGrande')}</span><b>ACESSO RESTRITO</b>
  <h1>Área exclusiva para administradores</h1>
  <p>O seu perfil é de ${perfil}. As áreas de Gestão (despesas, relatórios,<br>novidades, alertas e configurações) só podem ser abertas por um<br>administrador.</p>
  <small>Seu perfil: ${perfil}</small></section>`;
