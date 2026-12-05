// Tela de login (index.html na raiz do front)
import { htmlErro } from '../componentes/shell.js';
import { AuthApi } from '../api/servicos.js';
import { salvarSessao, sessao } from '../api/sessao.js';
import { URL_LOGO, icone } from '../componentes/icones.js';

if (sessao()) location.href = 'paginas/inicio.html';
let perfil = 'ADMINISTRADOR';
document.body.innerHTML = `
  <div class="login-page">
    <header class="login-header"><img src="${URL_LOGO}" alt="Comércio Ágil"><span>Acesso ao sistema</span></header>
    <form class="login-card" id="form">
      <div class="welcome"><h1>Bem-vindo(a)!</h1><i></i><p>Entre na sua conta para continuar.</p></div>
      <div class="caixa-erro" id="erro" hidden></div>
      <div><label>Como você deseja entrar?</label><div class="role-switch">
        <button type="button" class="active" data-perfil="ADMINISTRADOR">Administrador</button>
        <button type="button" data-perfil="OPERADOR">Operador</button></div></div>
      <label class="form-field">E-mail <b>*</b><input id="email" type="email" autofocus placeholder="Digite seu e-mail"></label>
      <label class="form-field password">Senha <b>*</b><span><input id="senha" type="password" placeholder="Digite sua senha"><button type="button" id="ver">${icone('olho')}</button></span></label>
      <button class="login-submit">Entrar</button>
    </form>
  </div>`;
document.querySelectorAll('[data-perfil]').forEach(b => b.addEventListener('click', () => {
  perfil = b.dataset.perfil;
  document.querySelectorAll('[data-perfil]').forEach(x => x.classList.toggle('active', x === b));
}));
document.getElementById('ver').addEventListener('click', () => { const s = document.getElementById('senha'); s.type = s.type === 'password' ? 'text' : 'password'; });
document.getElementById('form').addEventListener('submit', async e => {
  e.preventDefault();
  const erro = document.getElementById('erro'); erro.hidden = true;
  try {
    const r = await AuthApi.entrar(document.getElementById('email').value.trim(), document.getElementById('senha').value);
    if (r.perfil !== perfil) throw new Error(`Este usuário não é ${perfil === 'ADMINISTRADOR' ? 'Administrador' : 'Operador'}. Troque a opção acima.`);
    salvarSessao(r);
    location.href = 'paginas/inicio.html';
  } catch (err) { erro.className = 'caixa-erro'; erro.innerHTML = htmlErro(err); erro.hidden = false; }
});
