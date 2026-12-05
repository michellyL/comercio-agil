// Janelas (modais) no padrão do sistema: confirmação, detalhe do produto e seletor com busca.
import { esc, moeda } from './formatadores.js';
import { icone } from './icones.js';
import { urlImagem } from '../api/http.js';
import { rota } from './shell.js';

const CAMERA = `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.1-1.7A1.5 1.5 0 0 1 10 4.6h4a1.5 1.5 0 0 1 1.2.7L16.3 7h2.2A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.7" r="3.2"/></svg>`;

/** Foto do produto; sem foto (ou foto que não carrega), aparece uma câmera. tamanho: 'p' | 'm' | 'g' */
export const foto = (produto, tamanho = 'p') => `<span class="foto foto-${tamanho}" title="${produto && produto.imagem ? '' : 'Sem foto'}">${CAMERA}${produto && produto.imagem
  ? `<img src="${esc(urlImagem(produto.imagem))}" alt="${esc(produto.descricao)}" loading="lazy" onerror="this.remove()">` : ''}</span>`;

export function abrirModal({ titulo = '', corpo = '', largo = false }) {
  const el = document.createElement('div');
  el.className = 'modal-fundo';
  el.innerHTML = `<div class="modal ${largo ? 'largo' : ''}" role="dialog" aria-modal="true">
    <header><h2>${esc(titulo)}</h2><button type="button" class="modal-fechar" aria-label="Fechar">×</button></header><div class="modal-corpo">${corpo}</div></div>`;
  document.body.appendChild(el);
  const fechar = () => { el.remove(); document.removeEventListener('keydown', tecla); };
  const tecla = e => { if (e.key === 'Escape') fechar(); };
  document.addEventListener('keydown', tecla);
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('.modal-fechar')) fechar(); });
  return { el, fechar, corpo: el.querySelector('.modal-corpo') };
}

/** Pergunta "tem certeza?" na cara do sistema. Devolve true/false. */
export function confirmar({ titulo = 'Confirmar', texto, botao = 'Excluir' }) {
  return new Promise(resolve => {
    const m = abrirModal({ titulo, corpo: `<p class="modal-texto">${esc(texto)}</p>
      <div class="modal-botoes"><button type="button" class="outline-action" data-n>Cancelar</button><button type="button" class="botao-perigo" data-s>${esc(botao)}</button></div>` });
    let resposta = false;
    m.el.querySelector('[data-s]').addEventListener('click', () => { resposta = true; m.fechar(); });
    m.el.querySelector('[data-n]').addEventListener('click', () => m.fechar());
    new MutationObserver(() => { if (!document.body.contains(m.el)) resolve(resposta); }).observe(document.body, { childList: true });
  });
}

/** Cartão com todos os dados do produto (clique na linha da lista). */
export function detalheProduto(p, { aoExcluir } = {}) {
  const estado = p.estoqueAtual === 0 ? '<span class="selo rosa">Sem estoque</span>' : p.estoqueAtual <= p.estoqueMinimo ? '<span class="selo amarelo">Estoque baixo</span>' : '';
  const dado = (rotulo, valor, forte = false) => `<div><small>${rotulo}</small><${forte ? 'strong class="forte"' : 'span'}>${valor}</${forte ? 'strong' : 'span'}></div>`;
  const m = abrirModal({ titulo: 'Detalhes do produto', largo: true, corpo: `
    <div class="produto-detalhe">${foto(p, 'g')}
      <div class="produto-info"><div class="linha-codigo"><span class="chip">${esc(p.codigo)}</span><h3>${esc(p.descricao)}</h3>${estado}${p.ativo ? '' : '<span class="selo cinza">Inativo</span>'}</div>
        ${p.detalhes ? `<p class="descricao">${esc(p.detalhes)}</p>` : ''}
        <div class="dados">${dado('Tamanho', esc(p.tamanho || '—'))}${dado('Cor', esc(p.cor || '—'))}${dado('Numeração', esc(p.numeracao || '—'))}${dado('Categoria', esc(p.categoria ? p.categoria.nome : '—'))}
          ${dado('Estoque atual', String(p.estoqueAtual))}${dado('Estoque mínimo', String(p.estoqueMinimo))}
          ${dado('Preço de custo', p.precoCusto != null ? moeda(p.precoCusto) : '—')}${dado('Margem estimada', p.margem != null ? String(p.margem).replace('.', ',') + '%' : '—')}
          ${dado('Valor unitário', moeda(p.preco), true)}${dado('Valor total em estoque', moeda(p.preco * p.estoqueAtual), true)}</div></div></div>
    <div class="modal-botoes"><a class="outline-action btn-link" href="${rota('produto-form')}?id=${p.id}">${icone('editar')} Editar</a>
      ${aoExcluir ? `<button type="button" class="botao-perigo" data-excluir>${icone('lixo')} Excluir</button>` : ''}</div>` });
  const ex = m.el.querySelector('[data-excluir]');
  if (ex) ex.addEventListener('click', () => { m.fechar(); aoExcluir(p); });
  return m;
}

/**
 * Seletor com busca (a "lupa"): lista de cartões para escolher um item. Igual ao "Selecionar item" do Figma.
 * seletor({ titulo, placeholder, itens, texto: item=>string (busca), cartao: item=>html, aoEscolher })
 */
export function seletor({ titulo, placeholder, itens, texto, cartao, aoEscolher, vazio = 'Nada encontrado.' }) {
  const m = abrirModal({ titulo, largo: true, corpo: `<label class="wide-search">${icone('busca')}<input id="busca-seletor" placeholder="${esc(placeholder)}" autocomplete="off"></label>
    <div class="seletor-lista" id="lista-seletor"></div>` });
  const lista = m.el.querySelector('#lista-seletor'), busca = m.el.querySelector('#busca-seletor');
  let atual = [];
  const desenhar = () => {
    const t = busca.value.trim().toLowerCase();
    atual = itens.filter(i => !t || texto(i).toLowerCase().includes(t));
    lista.innerHTML = atual.length ? atual.map((i, n) => `<button type="button" class="cartao-item" data-i="${n}">${cartao(i)}</button>`).join('') : `<p class="vazio">${esc(vazio)}</p>`;
  };
  lista.addEventListener('click', e => { const b = e.target.closest('.cartao-item'); if (b) { m.fechar(); aoEscolher(atual[+b.dataset.i]); } });
  busca.addEventListener('input', desenhar);
  desenhar(); busca.focus();
  return m;
}

/** Cartão de produto (código, nome, tamanho/cor/estoque/valor) usado pelos seletores e pelas telas de estoque. */
export const cartaoProduto = (p, { comFoto = true } = {}) => `<div class="cartao-produto">${comFoto ? foto(p, 'm') : ''}<div class="cartao-produto-corpo">
  <div class="linha-codigo"><span class="chip">${esc(p.codigo)}</span><strong>${esc(p.descricao)}</strong>${p.estoqueAtual === 0 ? '<span class="selo rosa">Sem estoque</span>' : ''}</div>
  <div class="dados"><div><small>Tamanho</small><span>${esc(p.tamanho || '—')}</span></div><div><small>Cor</small><span>${esc(p.cor || '—')}</span></div>
    <div><small>Estoque atual</small><span class="${p.estoqueAtual === 0 ? 'zerado' : ''}">${p.estoqueAtual} un</span></div><div><small>Valor</small><span>${moeda(p.preco)}</span></div></div></div></div>`;

export const cartaoCliente = c => `<div class="cartao-produto"><div class="cartao-produto-corpo"><div class="linha-codigo"><strong>${esc(c.nome)}</strong></div>
  <div class="dados"><div><small>E-mail</small><span>${esc(c.email || '—')}</span></div><div><small>Telefone</small><span>${esc(c.telefone || '—')}</span></div><div><small>CPF</small><span>${esc(c.cpf || '—')}</span></div></div></div></div>`;
