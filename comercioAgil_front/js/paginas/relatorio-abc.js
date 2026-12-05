import { montarTela, exigirAdmin } from '../componentes/shell.js';
import { RelatoriosApi } from '../api/servicos.js';
import { tabela, situacao } from '../componentes/ui.js';
import { moeda, hojeISO, inicioDoMesISO, esc } from '../componentes/formatadores.js';

exigirAdmin();
const tela = montarTela({ ativo: 'Relatórios', caminho: 'Relatórios / Classificação ABC', titulo: 'Classificação ABC', subtitulo: 'Quais produtos mais pesam no faturamento.', voltar: { pagina: 'relatorios', texto: 'Voltar para Relatórios' } });
tela.conteudo.innerHTML = `<section class="data-card"><div class="filter-bar" style="grid-template-columns:200px 200px 128px">
  <input class="select-field" type="date" id="inicio" value="${inicioDoMesISO()}"><input class="select-field" type="date" id="fim" value="${hojeISO()}">
  <button class="filter-button" id="gerar">Gerar</button></div><div id="resultado" style="margin-top:24px"></div></section>`;
const tom = { A: 'green', B: 'yellow', C: 'gray' };
async function gerar() {
  try {
    const l = await RelatoriosApi.abc(document.getElementById('inicio').value, document.getElementById('fim').value);
    document.getElementById('resultado').innerHTML = tabela(['Produto', 'Valor vendido', '% do total', '% acumulado', 'Classe', 'Justificativa'],
      l.map(i => [`${esc(i.descricao)} <small>(${esc(i.codigo)})</small>`, moeda(i.valorVendido), i.percentual.toFixed(1) + '%', i.percentualAcumulado.toFixed(1) + '%', situacao('Classe ' + i.classe, tom[i.classe]),
        `<span style="white-space:normal;display:block;max-width:360px">${esc(i.justificativa)}</span>`]));
  } catch (e) { tela.erro(e); }
}
document.getElementById('gerar').addEventListener('click', gerar); gerar();
