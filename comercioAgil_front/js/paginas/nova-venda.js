// Nova venda: escolhe cliente (opcional), adiciona produtos, escolhe o pagamento e finaliza (back-end baixa o estoque).
import { montarTela, rota } from '../componentes/shell.js';
import { icone } from '../componentes/icones.js';
import { ProdutosApi, ClientesApi, VendasApi } from '../api/servicos.js';
import { moeda, esc } from '../componentes/formatadores.js';
import { celulaNome } from '../componentes/ui.js';
import { foto, seletor, cartaoProduto, cartaoCliente } from '../componentes/modal.js';

const tela = montarTela({ ativo: 'Vendas', caminho: 'Vendas / Nova venda', titulo: 'Nova venda', voltar: { pagina: 'vendas', texto: 'Voltar para Vendas' } });
let produtos = [], clientes = [], cliente = null, itens = [], pagamento = 'CREDITO', escolhido = null, desconto = 0;
try { [produtos, clientes] = await Promise.all([ProdutosApi.listar(), ClientesApi.listar()]); } catch (e) { tela.erro(e); }
produtos = produtos.filter(p => p.ativo);

tela.conteudo.innerHTML = `<div class="sale-layout"><div class="sale-left">
  <section class="card form-card"><h2>Cliente <small>(opcional)</small></h2>
    <label class="wide-search"><button type="button" class="lupa" id="lupa-cliente" title="Ver lista de clientes">${icone('busca')}</button><input id="busca-cliente" placeholder="Buscar por nome ou e-mail" autocomplete="off"></label>
    <div class="sugestoes" id="sug-cliente"></div>
    <p id="cliente-escolhido">Sem identificação, a venda será registrada como consumidor final.</p></section>
  <section class="card products-card"><h2>Produtos da venda</h2>
    <div class="product-entry"><label><span>Produto</span><div><button type="button" class="lupa" id="lupa-produto" title="Ver lista de produtos">${icone('busca')}</button><input id="busca-produto" placeholder="Nome ou código" autocomplete="off"></div></label>
      <label><span>Qtd.</span><input id="qtd" type="number" min="1" value="1"></label><button type="button" id="add" class="add-button">＋ Adicionar</button></div>
    <div class="sugestoes" id="sug-produto"></div>
    <div class="sale-head"><span>Produto</span><span>Valor unit.</span><span>Quantidade</span><span>Total</span></div>
    <div id="itens"></div></section></div>
  <aside class="card summary-card"><h2>Resumo da venda</h2>
    <div class="summary-line"><span>Itens</span><strong id="qtd-itens">0</strong></div>
    <div class="summary-line"><span>Subtotal</span><strong id="subtotal">R$ 0,00</strong></div>
    <div class="summary-line"><span>Desconto (R$)</span><input id="desconto" inputmode="decimal" placeholder="0,00"></div>
    <div class="total"><strong>Total</strong><span id="total">R$ 0,00</span></div>
    <h3>Forma de pagamento <b class="obrigatorio">*</b></h3>
    <div class="payments">${[['PIX', 'Pix'], ['DINHEIRO', 'Dinheiro'], ['CREDITO', 'Crédito'], ['DEBITO', 'Débito']].map(([k, n]) => `<button type="button" data-pg="${k}" class="${k === pagamento ? 'active' : ''}"><i></i>${n}</button>`).join('')}</div>
    <button type="button" class="finish" id="finalizar">Finalizar venda</button>
    <a class="cancel" href="${rota('vendas')}" style="display:flex;align-items:center;justify-content:center">Cancelar</a></aside></div>`;

const sugestoes = (id, lista, cartao, aoEscolher) => {
  const el = document.getElementById(id);
  el.innerHTML = lista.slice(0, 5).map((x, i) => `<button type="button" class="cartao-item" data-i="${i}">${cartao(x)}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (b) { aoEscolher(lista[+b.dataset.i]); el.innerHTML = ''; } };
};
const escolherCliente = c => { cliente = c; document.getElementById('busca-cliente').value = c.nome; document.getElementById('cliente-escolhido').textContent = `Venda para ${c.nome}.`; };
const escolherProduto = p => { escolhido = p; document.getElementById('busca-produto').value = p.descricao; document.getElementById('qtd').focus(); };
document.getElementById('busca-cliente').addEventListener('input', e => {
  const t = e.target.value.toLowerCase(); cliente = null;
  document.getElementById('cliente-escolhido').textContent = 'Sem identificação, a venda será registrada como consumidor final.';
  sugestoes('sug-cliente', t ? clientes.filter(c => c.ativo && `${c.nome} ${c.email}`.toLowerCase().includes(t)) : [], cartaoCliente, escolherCliente);
});
document.getElementById('busca-produto').addEventListener('input', e => {
  const t = e.target.value.toLowerCase(); escolhido = null;
  sugestoes('sug-produto', t ? produtos.filter(p => `${p.descricao} ${p.codigo}`.toLowerCase().includes(t)) : [], cartaoProduto, escolherProduto);
});
// A lupa abre a lista completa para escolher
document.getElementById('lupa-cliente').addEventListener('click', () => seletor({
  titulo: 'Selecionar cliente', placeholder: 'Buscar por nome, e-mail ou telefone…', itens: clientes.filter(c => c.ativo),
  texto: c => `${c.nome} ${c.email} ${c.telefone || ''}`, cartao: cartaoCliente, aoEscolher: escolherCliente, vazio: 'Nenhum cliente encontrado.' }));
document.getElementById('lupa-produto').addEventListener('click', () => seletor({
  titulo: 'Selecionar item', placeholder: 'Buscar por código ou descrição…', itens: produtos,
  texto: p => `${p.codigo} ${p.descricao}`, cartao: cartaoProduto, aoEscolher: escolherProduto, vazio: 'Nenhum produto encontrado.' }));
document.getElementById('add').addEventListener('click', () => {
  if (!escolhido) return tela.erro('Escolha um produto: digite para buscar ou clique na lupa para ver a lista.');
  const q = Number(document.getElementById('qtd').value) || 1;
  if (!Number.isInteger(q) || q < 1) return tela.erro('A quantidade deve ser um número inteiro maior que zero.');
  const ja = itens.find(i => i.produto.id === escolhido.id);
  const jaNaVenda = ja ? ja.quantidade : 0;
  if (jaNaVenda + q > escolhido.estoqueAtual) return tela.erro(`Estoque insuficiente de "${escolhido.descricao}": há ${escolhido.estoqueAtual} un. e a venda teria ${jaNaVenda + q}.`);
  if (ja) ja.quantidade += q; else itens.push({ produto: escolhido, quantidade: q });
  escolhido = null; document.getElementById('busca-produto').value = ''; document.getElementById('qtd').value = 1; desenhar();
});
function desenhar() {
  document.getElementById('itens').innerHTML = itens.map((i, n) => `<div class="sale-item"><div class="prod-cell">${foto(i.produto)}${celulaNome(i.produto.descricao, `${i.produto.codigo} • ${i.produto.cor || '-'} • ${i.produto.tamanho || '-'}`)}</div>
    <span>${moeda(i.produto.preco)}</span><div class="qty"><button type="button" data-menos="${n}">−</button><span>${i.quantidade}</span><button type="button" data-mais="${n}">＋</button></div>
    <strong>${moeda(i.produto.preco * i.quantidade)}</strong><button type="button" class="trash" data-del="${n}">${icone('lixo')}</button></div>`).join('');
  const sub = itens.reduce((s, i) => s + i.produto.preco * i.quantidade, 0);
  document.getElementById('subtotal').textContent = moeda(sub);
  document.getElementById('total').textContent = moeda(Math.max(0, sub - desconto));
  document.getElementById('qtd-itens').textContent = itens.reduce((s, i) => s + i.quantidade, 0);
}
document.getElementById('itens').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.mais && itens[b.dataset.mais].quantidade < itens[b.dataset.mais].produto.estoqueAtual) itens[b.dataset.mais].quantidade++;
  else if (b.dataset.mais) tela.erro('Não há mais unidades em estoque deste produto.');
  if (b.dataset.menos && itens[b.dataset.menos].quantidade > 1) itens[b.dataset.menos].quantidade--;
  if (b.dataset.del) itens.splice(b.dataset.del, 1);
  desenhar();
});
document.getElementById('desconto').addEventListener('input', e => {
  e.target.value = e.target.value.replace(/[^\d,]/g, '');
  desconto = Number(e.target.value.replace(',', '.')) || 0; desenhar();
});
document.querySelector('.payments').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  pagamento = b.dataset.pg; document.querySelectorAll('.payments button').forEach(x => x.classList.toggle('active', x === b));
});
document.getElementById('finalizar').addEventListener('click', async () => {
  if (!itens.length) return tela.erro('Adicione pelo menos um produto.');
  const subtotal = itens.reduce((s, i) => s + i.produto.preco * i.quantidade, 0);
  if (desconto < 0 || desconto > subtotal) return tela.erro('O desconto não pode ser maior que o subtotal da venda.');
  try {
    await VendasApi.registrar({ clienteId: cliente ? cliente.id : null, formaPagamento: pagamento, desconto, itens: itens.map(i => ({ produtoId: i.produto.id, quantidade: i.quantidade })) });
    location.href = rota('vendas');
  } catch (e) { tela.erro(e); }
});
desenhar();
