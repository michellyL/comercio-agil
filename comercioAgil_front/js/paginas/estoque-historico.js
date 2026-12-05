// Histórico de movimentações: entradas, vendas e ajustes que alteraram o estoque.
import { montarTela } from '../componentes/shell.js';
import { EstoqueApi } from '../api/servicos.js';
import { tabela, paginacao } from '../componentes/ui.js';
import { icone } from '../componentes/icones.js';
import { dataHoraBR, esc } from '../componentes/formatadores.js';

const NOME = { ENTRADA: 'Entrada', VENDA: 'Venda', AJUSTE: 'Ajuste' };
const rotuloTipo = m => (m.tipo === 'ENTRADA' && String(m.origem || '').startsWith('Estorno') ? 'Estorno' : NOME[m.tipo]);
const POR_PAGINA = 6;
const tela = montarTela({ ativo: 'Estoque', caminho: 'Estoque / Histórico', titulo: 'Histórico de movimentações',
  subtitulo: 'Entradas, vendas e ajustes que alteraram o estoque.', voltar: { pagina: 'estoque', texto: 'Voltar ao Estoque' } });
let todas = [], pagina = 1;
try { todas = await EstoqueApi.historico(); } catch (e) { tela.erro(e); }

tela.conteudo.innerHTML = `<section class="data-card">
  <div class="filter-bar historico-filtros"><label class="search-field">${icone('busca')}<input id="busca" placeholder="Buscar por item ou código"></label>
    <label class="select-field" title="De"><input type="date" id="de"></label><label class="select-field" title="Até"><input type="date" id="ate"></label>
    <label class="select-field"><select id="tipo"><option value="">Todos os tipos</option><option value="ENTRADA">Entradas</option><option value="VENDA">Vendas</option><option value="AJUSTE">Ajustes</option></select></label></div>
  <div id="tabela"></div><div class="table-footer"><span id="rodape"></span><div class="pages" id="paginas"></div></div></section>`;

function desenhar() {
  const t = document.getElementById('busca').value.trim().toLowerCase(), de = document.getElementById('de').value, ate = document.getElementById('ate').value, tp = document.getElementById('tipo').value;
  const lista = todas.filter(m => (!tp || m.tipo === tp) && (!t || `${m.produto.descricao} ${m.produto.codigo}`.toLowerCase().includes(t))
    && (!de || String(m.dataHora).slice(0, 10) >= de) && (!ate || String(m.dataHora).slice(0, 10) <= ate));
  const ini = (pagina - 1) * POR_PAGINA;
  document.getElementById('tabela').innerHTML = tabela(['Data e hora', 'Item', 'Tipo', 'Qtd.', 'Saldo', 'Origem / motivo', 'Feito por'],
    lista.slice(ini, ini + POR_PAGINA).map(m => [dataHoraBR(m.dataHora).replace(', ', ' • '),
      `<div class="name-cell"><strong>${esc(m.produto.descricao)}</strong><small>${esc(m.produto.codigo)}</small></div>`,
      `<span class="hist-tipo ${m.tipo.toLowerCase()}">${rotuloTipo(m)}</span>`,
      `<span class="${m.quantidade > 0 ? 'qtd-pos' : 'qtd-neg'}">${m.quantidade > 0 ? '+' : '−'}${Math.abs(m.quantidade)}</span>`,
      `${m.saldoApos} un`, esc(m.origem || '—'), esc(m.usuario ? m.usuario.nome.split(' ')[0] : '—')]));
  document.getElementById('rodape').textContent = lista.length ? `Mostrando ${ini + 1}–${Math.min(ini + POR_PAGINA, lista.length)} de ${lista.length} movimentações` : '0 movimentações';
  document.getElementById('paginas').innerHTML = paginacao(pagina, lista.length, POR_PAGINA);
}
tela.conteudo.addEventListener('click', e => { const b = e.target.closest('button[data-pg]'); if (b && !b.disabled) { pagina = +b.dataset.pg; desenhar(); } });
tela.conteudo.addEventListener('input', () => { pagina = 1; desenhar(); });
desenhar();
