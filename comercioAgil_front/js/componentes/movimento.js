// Telas "Registrar entrada" e "Ajuste de estoque" (mesmo desenho do Figma):
// à esquerda 1) Selecionar item, à direita 2) Dados da movimentação.
import { montarTela, rota, idDaUrl } from './shell.js';
import { ProdutosApi, EstoqueApi } from '../api/servicos.js';
import { cartaoProduto } from './modal.js';
import { icone } from './icones.js';
import { esc } from './formatadores.js';

const MOTIVOS = ['Inventário', 'Avaria', 'Perda', 'Erro de contagem', 'Devolução', 'Outro'];
const CHECK = '<svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="11" fill="#eb0065"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CAIXA = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#eb0065" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>';

export async function montarMovimento({ tipo }) {
  const entrada = tipo === 'entrada';
  const titulo = entrada ? 'Registrar entrada' : 'Ajuste de estoque';
  const tela = montarTela({
    ativo: 'Estoque', caminho: `Estoque / ${titulo}`, titulo,
    subtitulo: entrada ? 'Adicione quantidade aos itens que já existem no estoque.' : 'Corrija o saldo de um item depois de contar o que está na prateleira.',
    voltar: { pagina: 'estoque', texto: 'Voltar ao Estoque' }
  });
  let produtos = [], escolhido = null;
  try { produtos = (await ProdutosApi.listar()).filter(p => p.ativo); } catch (e) { tela.erro(e); }

  tela.conteudo.innerHTML = `<div class="mov-layout">
    <section class="card mov-card"><h2><b class="passo">1</b> Selecionar item</h2>
      <label class="wide-search">${icone('busca')}<input id="busca-item" placeholder="Buscar por código ou descrição…" autocomplete="off"></label>
      <div class="mov-lista" id="lista-itens"></div></section>
    <aside class="card mov-card mov-lado"><h2><b class="passo">2</b> ${entrada ? 'Dados da entrada' : 'Dados do ajuste'}</h2><div id="lado"></div></aside></div>`;

  const lista = document.getElementById('lista-itens');
  function desenharLista() {
    const t = document.getElementById('busca-item').value.trim().toLowerCase();
    const l = produtos.filter(p => !t || `${p.codigo} ${p.descricao}`.toLowerCase().includes(t));
    lista.innerHTML = l.length ? l.map(p => `<button type="button" class="item-mov ${escolhido && escolhido.id === p.id ? 'escolhido' : ''}" data-id="${p.id}">${cartaoProduto(p)}${escolhido && escolhido.id === p.id ? `<span class="marca">${CHECK}</span>` : ''}</button>`).join('')
      : '<p class="vazio">Nenhum item encontrado.</p>';
  }
  const rotuloBotao = entrada ? `${icone('upload')} Confirmar entrada` : `${icone('editar')} Confirmar ajuste`;
  function desenharLado() {
    const lado = document.getElementById('lado');
    if (!escolhido) {
      lado.innerHTML = `<div class="vazio-lado"><span class="caixa-rosa">${CAIXA}</span><p>${entrada ? 'Escolha um item na lista para informar a quantidade que entrou.' : 'Escolha um item na lista para informar o saldo contado.'}</p></div>
        <button type="button" class="confirmar" disabled>${entrada ? 'Confirmar entrada' : 'Confirmar ajuste'}</button>`;
      return;
    }
    const p = escolhido;
    const resumo = entrada
      ? `<span class="chip branco">${esc(p.codigo)}</span><strong class="nome">${esc(p.descricao)}</strong><div class="dados"><div><small>Tamanho</small><span>${esc(p.tamanho || '—')}</span></div><div><small>Cor</small><span>${esc(p.cor || '—')}</span></div><div><small>Valor</small><span>R$ ${Number(p.preco).toFixed(2).replace('.', ',')}</span></div></div><small>Estoque atual</small><b class="grande">${p.estoqueAtual} un</b>`
      : `<span class="chip branco">${esc(p.codigo)}</span><strong class="nome">${esc(p.descricao)}</strong><div class="saldo"><small>Saldo no sistema</small><b class="grande">${p.estoqueAtual} un</b></div>`;
    lado.innerHTML = `<div class="escolhido-resumo"><button type="button" class="limpar" aria-label="Trocar item">×</button>${resumo}</div>
      ${entrada
        ? `<label class="campo-mov">Quantidade a adicionar <b>*</b><input id="qtd" type="number" min="1" step="1" inputmode="numeric" autofocus></label>
           <div class="calculo"><span>Estoque após a entrada</span><span id="calc"></span></div>
           <label class="campo-mov">Observação (opcional)<input id="obs" placeholder="Ex.: compra do fornecedor Aurora"></label>`
        : `<label class="campo-mov">Saldo contado na prateleira <b>*</b><input id="qtd" type="number" min="0" step="1" inputmode="numeric" autofocus></label>
           <div class="calculo"><span>Diferença</span><span id="calc"></span></div>
           <label class="campo-mov">Motivo do ajuste <b>*</b><select id="motivo">${MOTIVOS.map(m => `<option>${m}</option>`).join('')}</select></label>
           <p class="nota-mov">O ajuste fica registrado no Histórico, com o seu nome e a data.</p>`}
      <button type="button" class="confirmar" id="confirmar">${rotuloBotao}</button>
      <a class="cancelar-mov" href="${rota('estoque')}">Cancelar</a>`;
    atualizarCalculo();
  }
  function atualizarCalculo() {
    const v = document.getElementById('qtd').value, c = document.getElementById('calc'), p = escolhido;
    if (v === '') { c.innerHTML = ''; return; }
    const n = Number(v);
    c.innerHTML = entrada ? `${p.estoqueAtual} + ${n} = <b class="rosa">${p.estoqueAtual + n} un</b>`
      : `${p.estoqueAtual} → ${n} = <b class="rosa">${n - p.estoqueAtual > 0 ? '+' : n - p.estoqueAtual < 0 ? '−' : ''}${Math.abs(n - p.estoqueAtual)} un</b>`;
  }
  async function confirmar() {
    const n = Number(document.getElementById('qtd').value), qtdTexto = document.getElementById('qtd').value;
    if (qtdTexto === '' || !Number.isInteger(n)) return tela.erro(entrada ? 'Informe a quantidade que entrou (número inteiro).' : 'Informe o saldo contado (número inteiro).');
    if (entrada && n <= 0) return tela.erro('A quantidade a adicionar deve ser maior que zero.');
    if (!entrada && n < 0) return tela.erro('O saldo contado não pode ser negativo.');
    if (!entrada && n === escolhido.estoqueAtual) return tela.erro('O saldo contado é igual ao saldo do sistema. Não há o que ajustar.');
    const botao = document.getElementById('confirmar'); botao.disabled = true;
    try {
      if (entrada) await EstoqueApi.entrada({ produtoId: escolhido.id, quantidade: n, observacao: document.getElementById('obs').value.trim() });
      else await EstoqueApi.ajuste({ produtoId: escolhido.id, saldoContado: n, motivo: document.getElementById('motivo').value });
      location.href = rota('estoque-historico');
    } catch (e) { tela.erro(e); botao.disabled = false; }
  }
  lista.addEventListener('click', e => { const b = e.target.closest('.item-mov'); if (!b) return; escolhido = produtos.find(p => p.id === +b.dataset.id); desenharLista(); desenharLado(); });
  document.getElementById('busca-item').addEventListener('input', desenharLista);
  document.getElementById('lado').addEventListener('click', e => {
    if (e.target.closest('.limpar')) { escolhido = null; desenharLista(); desenharLado(); }
    else if (e.target.closest('#confirmar')) confirmar();
  });
  document.getElementById('lado').addEventListener('input', e => { if (e.target.id === 'qtd') atualizarCalculo(); });
  const inicial = idDaUrl();
  if (inicial) escolhido = produtos.find(p => p.id === +inicial) || null;
  desenharLista(); desenharLado();
}
