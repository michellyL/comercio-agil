// Desenha o que se repete em TODAS as telas: menu lateral, barra do topo e título.
// Cada tela chama montarTela({...}) e recebe de volta o <div> onde coloca o seu conteúdo.
import { sessao, ehAdmin, limparSessao } from '../api/sessao.js';
import { AuthApi, AlertasApi } from '../api/servicos.js';
import { icone, URL_LOGO } from './icones.js';
import { esc } from './formatadores.js';

const PAGINAS = new URL('../../paginas/', import.meta.url).href;
const RAIZ = new URL('../../', import.meta.url).href;      // index.html = login
export const rota = pagina => PAGINAS + pagina + '.html';
export const idDaUrl = () => new URLSearchParams(location.search).get('id');

const MENU = [
  { nome: 'Início', pagina: 'inicio', icone: 'inicio' },
  { nome: 'Vendas', pagina: 'vendas', icone: 'vendas', grupo: 'OPERAÇÃO' },
  { nome: 'Produtos', pagina: 'produtos', icone: 'produtos' },
  { nome: 'Estoque', pagina: 'estoque', icone: 'estoque' },
  { nome: 'Clientes', pagina: 'clientes', icone: 'clientes' },
  { nome: 'Fornecedores', pagina: 'fornecedores', icone: 'fornecedores' },
  { nome: 'Despesas', pagina: 'despesas', icone: 'despesas', grupo: 'GESTÃO', gestao: true },
  { nome: 'Relatórios', pagina: 'relatorios', icone: 'relatorios', gestao: true },
  { nome: 'Novidades', pagina: 'novidades', icone: 'novidades', gestao: true },
  { nome: 'Alertas', pagina: 'alertas', icone: 'alertas', gestao: true },
  { nome: 'Configurações', pagina: 'configuracoes', icone: 'configuracoes', gestao: true }
];

export function exigirLogin() { if (!sessao()) location.href = RAIZ + 'index.html'; }
export function exigirAdmin() { exigirLogin(); if (!ehAdmin()) location.href = rota('acesso-restrito'); }

const htmlMenu = ativo => MENU.map(m => {
  const bloqueado = m.gestao && !ehAdmin();
  const classes = ['nav-item', m.nome === ativo ? 'active' : '', bloqueado ? 'locked' : ''].join(' ');
  const fim = bloqueado ? icone('cadeado', 'lock-icon') : m.nome === 'Alertas' ? '<span class="badge" id="selo-alertas" hidden></span>' : '';
  return `<div>${m.grupo ? `<div class="nav-group">${m.grupo}</div>` : ''}
    <a class="${classes}" href="${rota(bloqueado ? 'acesso-restrito' : m.pagina)}">${icone(m.icone)}<span>${m.nome}</span>${fim}</a></div>`;
}).join('');

/**
 * montarTela({ ativo, caminho, titulo, subtitulo, acao, dashboard, lado })
 *  - acao: html à direita do título (botão principal)
 *  - voltar: { pagina:'estoque', texto:'Voltar ao Estoque' } mostra o link "‹ Voltar" acima do título
 *  - dashboard: usa o título grande do Início (com "lado" = seletor do mês)
 * Devolve { conteudo, erro(msg), ok(msg) }.
 */
export function montarTela({ ativo, caminho, titulo, subtitulo = '', acao = '', dashboard = false, lado = '', semTitulo = false, voltar = null }) {
  exigirLogin();
  const eu = sessao();
  const papel = eu.perfil === 'ADMINISTRADOR' ? 'Administradora' : 'Operador';
  const cabecalho = semTitulo ? '' : `<div class="${dashboard ? 'dashboard-title' : 'page-title'}">
      <div><h1>${esc(titulo)}</h1>${subtitulo ? `<p>${esc(subtitulo)}</p>` : ''}</div>${dashboard ? `<span>${lado}</span>` : acao}</div>`;
  document.body.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <a class="logo-button" href="${rota('inicio')}" aria-label="Ir para o início"><img class="logo" src="${URL_LOGO}" alt="Comércio Ágil"></a>
        <nav class="nav">${htmlMenu(ativo)}</nav>
        <p class="sidebar-note">Mais clareza para<br>cuidar do seu negócio.</p>
      </aside>
      <main class="main">
        <header class="topbar"><span>Sua loja / ${esc(caminho)}</span>
          <div class="topbar-direita"><div class="user"><div><strong>${esc(eu.nome.split(' ')[0])}</strong><small>${papel}</small></div></div>
            <button type="button" class="botao-sair" id="sair" title="Sair do sistema" aria-label="Sair do sistema">${icone('sair')}</button></div>
        </header>
        <div class="content">
          ${voltar ? `<a class="voltar-link" href="${rota(voltar.pagina)}">${CHEVRON}${esc(voltar.texto || 'Voltar')}</a>` : ''}
          ${cabecalho}
          <div class="caixa-erro" id="msg-erro" role="alert" hidden></div><div class="mensagem sucesso" id="msg-ok" hidden></div>
          <div id="conteudo"></div>
        </div>
      </main>
    </div>`;
  document.getElementById('sair').addEventListener('click', () => {
    if (confirm('Sair do sistema?')) { AuthApi.sair().catch(() => {}); limparSessao(); location.href = RAIZ + 'index.html'; }
  });
  if (ehAdmin()) {   // número ao lado de "Alertas"
    AlertasApi.listar().then(l => { const n = l.filter(x => !x.lido).length, s = document.getElementById('selo-alertas'); if (s && n) { s.textContent = n; s.hidden = false; } }).catch(() => {});
  }
  const caixa = document.getElementById('msg-erro');
  caixa.addEventListener('click', e => { if (e.target.closest('.caixa-erro-fechar')) caixa.hidden = true; });
  const tela = {
    conteudo: document.getElementById('conteudo'),
    // aceita texto ou um Error (inclusive ErroSistema, que traz detalhe, tipo e lista de falhas)
    erro: e => { document.getElementById('msg-ok').hidden = true; caixa.innerHTML = htmlErro(e); caixa.hidden = false; scrollTo(0, 0); },
    ok: msg => { caixa.hidden = true; const o = document.getElementById('msg-ok'); o.textContent = msg; o.hidden = false; scrollTo(0, 0); }
  };
  // Rede de segurança: qualquer erro que ninguém tratou também aparece na caixa amarela.
  window.addEventListener('unhandledrejection', ev => { ev.preventDefault(); tela.erro(ev.reason || 'Erro inesperado.'); });
  window.addEventListener('error', ev => tela.erro(ev.error || ev.message));
  return tela;
}

const CHEVRON = '<svg width="8" height="12" viewBox="0 0 8 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 1.5 2 6l4.5 4.5"/></svg>';

/** Caixa de erro nos tons de amarelo do sistema: o que houve, o motivo e (se houver) a lista de falhas. */
export function htmlErro(e) {
  const msg = typeof e === 'string' ? e : (e && e.message) || 'Erro inesperado.';
  const detalhe = e && e.detalhe ? `<p class="caixa-erro-detalhe"><b>Detalhe técnico:</b> ${esc(e.detalhe)}</p>` : '';
  const lista = e && e.lista && e.lista.length ? `<ul>${e.lista.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const titulo = e && e.status === 400 ? 'Confira os dados' : e && e.status === 409 ? 'Conflito' : e && e.tipo === 'Conexão' ? 'Sem conexão com o servidor' : 'Não foi possível concluir';
  return `<span class="caixa-erro-icone">!</span><div class="caixa-erro-corpo"><strong>${titulo}</strong><p>${esc(msg)}</p>${lista}${detalhe}</div>
    <button type="button" class="caixa-erro-fechar" aria-label="Fechar">×</button>`;
}
export const botaoPrincipal = (texto, href, mais = true) => `<a class="primary-button" href="${href}">${mais ? '<span>＋</span>' : ''}${texto}</a>`;
