// Pedaços de tela reutilizáveis (cada função devolve HTML com as classes do CSS).
import { icone } from './icones.js';
import { esc } from './formatadores.js';

export const metricas = itens => `<section class="metrics">${itens.map(i =>
  `<div class="metric"><span>${esc(i.rotulo)}</span><strong class="${i.destaque || ''}">${esc(i.valor)}</strong><small>${esc(i.nota || '')}</small></div>`).join('')}</section>`;

export const barraFiltro = (placeholder, temFiltros = false) => `<div class="filter-bar sem-filtros">
  <label class="search-field">${icone('busca')}<input id="busca" placeholder="${esc(placeholder)}"></label>
  <button type="button" class="filter-button" id="btn-filtrar" ${temFiltros ? '' : 'disabled title="Nada para filtrar nesta tela"'}>${icone('filtro')}Filtrar<span class="filtro-contador" id="contador-filtros" hidden></span></button></div>
  <div class="painel-filtros" id="painel-filtros" hidden></div>`;

export const abas = itens => `<div class="tabs">${itens.map((t, i) => `<button type="button" data-aba="${i}" class="${i === 0 ? 'selected' : ''}">${esc(t)}</button>`).join('')}</div>`;

export const celulaNome = (nome, sub = '') => `<div class="name-cell"><strong>${esc(nome)}</strong><small>${esc(sub)}</small></div>`;
export const situacao = (texto, tom = 'green') => `<span class="status ${tom}"><i></i>${esc(texto)}</span>`;
export const botaoEditar = href => `<a class="icon-button" href="${href}" title="Editar">${icone('editar')}</a>`;
export const botaoExcluir = () => `<button type="button" class="icon-button" data-excluir title="Excluir">${icone('lixo')}</button>`;
export const acoes = (...botoes) => `<div class="acoes-linha">${botoes.join('')}</div>`;

export const tabela = (cabecalhos, linhas) => `<div class="table-wrap"><table>
  <thead><tr>${cabecalhos.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
  <tbody>${linhas.map(l => `<tr>${l.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${cabecalhos.length}" style="text-align:center;height:80px">Nada por aqui ainda.</td></tr>`}</tbody></table></div>`;

export const paginacao = (pagina, total, porPagina) => {
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  let h = `<button type="button" data-pg="${pagina - 1}" ${pagina <= 1 ? 'disabled' : ''}>‹</button>`;
  for (let p = 1; p <= paginas; p++) h += `<button type="button" data-pg="${p}" class="${p === pagina ? 'current' : ''}">${p}</button>`;
  return h + `<button type="button" data-pg="${pagina + 1}" ${pagina >= paginas ? 'disabled' : ''}>›</button>`;
};
