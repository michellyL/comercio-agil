import { montarTela, exigirAdmin } from '../componentes/shell.js';
import { RelatoriosApi } from '../api/servicos.js';
import { tabela, situacao } from '../componentes/ui.js';
import { esc } from '../componentes/formatadores.js';

exigirAdmin();
const tela = montarTela({ ativo: 'Relatórios', caminho: 'Relatórios / Tendências', titulo: 'Tendências de venda', subtitulo: 'Média móvel das últimas 3 semanas e risco de ruptura.' , voltar: { pagina: 'relatorios', texto: 'Voltar para Relatórios' } });
try {
  const l = await RelatoriosApi.tendencias();
  tela.conteudo.innerHTML = `<section class="data-card">${tabela(['Produto', 'Sem. 1', 'Sem. 2', 'Sem. 3', 'Média móvel', 'Estoque', 'Dias de estoque', 'Situação'],
    l.map(t => [`${esc(t.descricao)} <small>(${esc(t.codigo)})</small>`, t.semana1, t.semana2, t.semana3, t.mediaMovel.toFixed(1), t.estoqueAtual, t.diasDeEstoque.toFixed(1),
      situacao(t.riscoDeRuptura ? 'Risco de ruptura' : 'Estoque ok', t.riscoDeRuptura ? 'pink' : 'green')]).map(r => r.map(String)))}</section>`;
} catch (e) { tela.erro(e); }
