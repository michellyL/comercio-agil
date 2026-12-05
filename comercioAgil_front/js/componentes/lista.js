// Tela de lista padrão (Vendas, Produtos, Estoque, Clientes, Fornecedores, Despesas):
// resumo no topo + busca + botão Filtrar + abas + tabela + paginação. Tudo funciona no navegador.
import { montarTela, botaoPrincipal } from './shell.js';
import { metricas, barraFiltro, abas, tabela, paginacao } from './ui.js';
import { confirmar } from './modal.js';
import { esc } from './formatadores.js';

const POR_PAGINA = 7;

/** Monta as opções de um filtro a partir dos próprios dados. Ex.: opcoesDe(itens, p => p.categoria && p.categoria.nome) */
export const opcoesDe = (itens, qual) => [...new Set(itens.map(qual).filter(v => v !== undefined && v !== null && v !== ''))]
  .sort((a, b) => String(a).localeCompare(String(b), 'pt-BR', { numeric: true })).map(v => ({ valor: String(v), texto: String(v) }));

/**
 * montarLista({ ativo, titulo, subtitulo, acao:{texto,href}, extra, carregar: async()=>itens,
 *               resumo: itens=>[metricas], placeholder, abas:[{nome, testa}], colunas:[...],
 *               linha: item=>[células html], texto: item=>string, unidade:'vendas',
 *               filtros: [{ rotulo:'Categoria', opcoes: itens=>[{valor,texto}], testa:(item,valor)=>bool }]   (botão Filtrar)
 *               aoClicar: item=>{...}                       (clique na linha, ex.: detalhe do produto)
 *               aoAcao: (item,{tela,recarregar})=>{...}     (botão com data-acao dentro da linha)
 *               excluir: { nome: item=>string, executar: async item=>({mensagem}) }   (botão lixeira)
 *             })
 */
export async function montarLista(c) {
  const tela = montarTela({
    ativo: c.ativo, caminho: c.caminho || c.titulo, titulo: c.titulo, subtitulo: c.subtitulo, voltar: c.voltar,
    acao: `<div class="title-actions">${c.extra || ''}${c.acao ? botaoPrincipal(c.acao.texto, c.acao.href, c.acao.icone !== false) : ''}</div>`
  });
  let itens = [], visiveis = [], aba = 0, pagina = 1, termo = '', painelAberto = false;
  const escolhidos = {};   // filtros ativos: { indiceDoFiltro: valor }
  const filtros = c.filtros || [];

  async function carregar() {
    try { itens = await c.carregar(); } catch (e) { tela.erro(e); itens = []; }
  }
  function montar() {
    const nomeAbas = c.abas.map(a => `${a.nome} (${itens.filter(a.testa).length})`);
    tela.conteudo.innerHTML = `${metricas(c.resumo(itens))}
      <section class="data-card">${barraFiltro(c.placeholder, filtros.length > 0)}${abas(nomeAbas)}
        <div id="tabela"></div><div class="table-footer"><span id="rodape"></span><div class="pages" id="paginas"></div></div></section>`;
    tela.conteudo.querySelectorAll('.tabs button').forEach((b, i) => b.classList.toggle('selected', i === aba));
    document.getElementById('busca').value = termo;
    desenharPainel();
    desenhar();
  }
  function desenharPainel() {
    const painel = document.getElementById('painel-filtros');
    if (!filtros.length) return;
    painel.hidden = !painelAberto;
    painel.innerHTML = filtros.map((f, i) => `<label class="select-field filtro-select"><span>${esc(f.rotulo)}</span>
      <select data-filtro="${i}"><option value="">Todos</option>${f.opcoes(itens).map(o => `<option value="${esc(o.valor)}" ${escolhidos[i] === o.valor ? 'selected' : ''}>${esc(o.texto)}</option>`).join('')}</select></label>`).join('')
      + '<button type="button" class="text-action" id="limpar-filtros">Limpar filtros</button>';
    atualizarContador();
  }
  function atualizarContador() {
    const n = Object.values(escolhidos).filter(Boolean).length, cont = document.getElementById('contador-filtros'), btn = document.getElementById('btn-filtrar');
    if (cont) { cont.textContent = n; cont.hidden = !n; }
    if (btn) btn.classList.toggle('ativo', n > 0 || painelAberto);
  }
  const passaFiltros = i => filtros.every((f, n) => !escolhidos[n] || f.testa(i, escolhidos[n]));
  function desenhar() {
    const lista = itens.filter(c.abas[aba].testa).filter(passaFiltros).filter(i => c.texto(i).toLowerCase().includes(termo));
    const inicio = (pagina - 1) * POR_PAGINA;
    visiveis = lista.slice(inicio, inicio + POR_PAGINA);
    const t = document.getElementById('tabela');
    t.innerHTML = tabela(c.colunas, visiveis.map(c.linha));
    t.querySelectorAll('tbody tr').forEach((tr, i) => { if (visiveis[i]) { tr.dataset.i = i; if (c.aoClicar) tr.classList.add('clicavel'); } });
    document.getElementById('rodape').textContent = lista.length
      ? `Mostrando ${inicio + 1}–${Math.min(inicio + POR_PAGINA, lista.length)} de ${lista.length} ${c.unidade}` : `0 ${c.unidade}`;
    document.getElementById('paginas').innerHTML = paginacao(pagina, lista.length, POR_PAGINA);
  }
  async function excluir(item) {
    const e = c.excluir;
    const sim = await confirmar({ titulo: 'Excluir', texto: `Tem certeza que deseja excluir ${e.nome(item)}? Se já houver vendas ou movimentações ligadas a ele, ele será apenas inativado para manter o histórico.` });
    if (!sim) return;
    try { const r = await e.executar(item); await carregar(); montar(); tela.ok((r && r.mensagem) || 'Excluído com sucesso.'); }
    catch (erro) { tela.erro(erro); }
  }
  const recarregar = async () => { await carregar(); montar(); };
  tela.conteudo.addEventListener('click', e => {
    if (e.target.closest('#btn-filtrar')) {
      painelAberto = !painelAberto; document.getElementById('painel-filtros').hidden = !painelAberto; atualizarContador(); return;
    }
    if (e.target.closest('#limpar-filtros')) { Object.keys(escolhidos).forEach(k => delete escolhidos[k]); pagina = 1; desenharPainel(); desenhar(); return; }
    const acao = e.target.closest('[data-acao]');
    if (acao && c.aoAcao) { c.aoAcao(visiveis[+acao.closest('tr').dataset.i], { tela, recarregar }); return; }
    const x = e.target.closest('[data-excluir]');
    if (x && c.excluir) { excluir(visiveis[+x.closest('tr').dataset.i]); return; }
    const b = e.target.closest('button');
    if (b && b.dataset.aba !== undefined) { aba = +b.dataset.aba; pagina = 1; tela.conteudo.querySelectorAll('.tabs button').forEach(y => y.classList.toggle('selected', y === b)); desenhar(); return; }
    if (b && b.dataset.pg && !b.disabled) { pagina = +b.dataset.pg; desenhar(); return; }
    const tr = e.target.closest('tr.clicavel');
    if (tr && !e.target.closest('a, button')) c.aoClicar(visiveis[+tr.dataset.i], { recarregar, excluir });
  });
  tela.conteudo.addEventListener('change', e => {
    const s = e.target.closest('select[data-filtro]');
    if (s) { escolhidos[s.dataset.filtro] = s.value; pagina = 1; atualizarContador(); desenhar(); }
  });
  tela.conteudo.addEventListener('input', e => { if (e.target.id === 'busca') { termo = e.target.value.toLowerCase(); pagina = 1; desenhar(); } });
  await carregar();
  montar();
  return tela;
}
export { esc };
