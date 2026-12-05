// Tela de formulário padrão (novo / editar): campos em grade, botões Cancelar e Salvar.
import { montarTela } from './shell.js';
import { esc } from './formatadores.js';

export const campo = ({ id, rotulo, obrigatorio, tipo = 'input', opcoes = [], largo, valor = '', placeholder = '', tipoInput = 'text' }) => {
  const r = `<span>${esc(rotulo)}${obrigatorio ? ' <b>*</b>' : ''}</span>`;
  let controle;
  if (tipo === 'select') controle = `<select id="${id}">${opcoes.map(o => `<option value="${esc(o.valor ?? o)}">${esc(o.texto ?? o)}</option>`).join('')}</select>`;
  else if (tipo === 'textarea') controle = `<textarea id="${id}" placeholder="${esc(placeholder)}">${esc(valor)}</textarea>`;
  else controle = `<input id="${id}" type="${tipoInput}" value="${esc(valor)}" placeholder="${esc(placeholder)}">`;
  return `<label class="edit-field ${largo ? 'wide' : ''}">${r}${controle}</label>`;
};
export const valorDe = id => document.getElementById(id).value.trim();
export const poeValor = (id, v) => { const e = document.getElementById(id); if (e) e.value = v ?? ''; };

/**
 * montarFormulario({ ativo, caminho, titulo, secao, campos:[...], voltar:'clientes', lateral, extras,
 *                    salvar: async()=>{...}, textoSalvar })
 * "salvar" lê os campos, chama a API e lança Error(msg) se algo estiver errado.
 */
export function montarFormulario(c) {
  const tela = montarTela({ ativo: c.ativo, caminho: c.caminho, titulo: c.titulo, subtitulo: c.subtitulo, voltar: { pagina: c.voltar, texto: 'Voltar para ' + c.ativo } });
  tela.conteudo.innerHTML = `
    <div class="edit-layout ${c.lateral ? 'with-side' : ''}"><div>
      <section class="card edit-card"><h2>${esc(c.secao)}</h2><div class="edit-grid">${c.campos.join('')}</div></section>
      ${c.extras || ''}
    </div>${c.lateral || ''}</div>
    <footer class="edit-actions"><a class="outline-action" href="${c.voltar}.html" style="display:inline-flex;align-items:center">Cancelar</a>
      <button class="save-action" id="salvar">${c.textoSalvar || 'Salvar alterações'}</button></footer>`;
  const botao = document.getElementById('salvar');
  botao.addEventListener('click', async () => {
    botao.disabled = true;
    try { await c.salvar(); if (c.depois) await c.depois(); location.href = c.voltar + '.html'; }
    catch (e) { tela.erro(e); botao.disabled = false; }
  });
  return tela;
}
