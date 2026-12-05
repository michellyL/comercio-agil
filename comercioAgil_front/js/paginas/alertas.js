// Alertas: reposição de estoque e despesas. A justificativa (exigida pelo PI) fica recolhida em "Por que este alerta?"; dá para marcar como lido.
import { montarLista } from '../componentes/lista.js';
import { exigirAdmin } from '../componentes/shell.js';
import { AlertasApi } from '../api/servicos.js';
import { icone } from '../componentes/icones.js';
import { dataHoraBR, esc } from '../componentes/formatadores.js';

exigirAdmin();
const semEstoque = a => /sem estoque|0 unidade/i.test(a.mensagem);
const icon = a => a.tipo === 'FINANCEIRO' ? 'alertaFinanceiro' : semEstoque(a) ? 'alertaSemEstoque' : 'alertaEstoqueBaixo';
const grave = a => a.tipo === 'FINANCEIRO' || semEstoque(a);

const tela = await montarLista({
  ativo: 'Alertas', titulo: 'Alertas', subtitulo: 'Tudo o que precisa da sua atenção, em um só lugar.',
  extra: '<button class="text-action" id="todos-lidos">✓ &nbsp; Marcar todos como lidos</button><button class="text-action" id="atualizar">↻ &nbsp; Atualizar</button>',
  carregar: () => AlertasApi.listar(),
  resumo: a => { const p = a.filter(x => !x.lido); return [
    { rotulo: 'Não lidos', valor: String(p.length), nota: `${p.filter(x => x.tipo === 'ESTOQUE').length} de estoque • ${p.filter(x => x.tipo === 'FINANCEIRO').length} financeiros` },
    { rotulo: 'Estoque', valor: String(p.filter(x => x.tipo === 'ESTOQUE').length), nota: 'Reposição necessária' },
    { rotulo: 'Alta prioridade', valor: String(p.filter(grave).length), nota: 'Financeiros e itens sem estoque', destaque: 'danger' },
    { rotulo: 'Financeiro', valor: String(p.filter(x => x.tipo === 'FINANCEIRO').length), nota: 'Despesas a observar' }]; },
  placeholder: 'Buscar por produto ou despesa',
  abas: [{ nome: 'Todos', testa: () => true }, { nome: 'Não lidos', testa: a => !a.lido }, { nome: 'Estoque', testa: a => a.tipo === 'ESTOQUE' }, { nome: 'Financeiro', testa: a => a.tipo === 'FINANCEIRO' }],
  colunas: ['Alerta', 'Quando', ''],
  texto: a => a.mensagem,
  linha: a => [`<div class="alert-item ${grave(a) ? 'danger' : 'warning'} ${a.lido ? 'lido' : ''}"><span>${icone(icon(a))}</span>
      <div class="alerta-texto"><strong>${esc(a.mensagem)}</strong>
        <details class="porque"><summary>Por que este alerta?</summary><p>${esc(a.justificativa || '')}</p></details></div></div>`,
    dataHoraBR(a.dataHora),
    a.lido ? '<span class="lido-selo">✓ Lido</span>' : '<button type="button" class="outline-action botao-pequeno" data-acao="lido">Marcar como lido</button>'],
  aoAcao: async (a, { tela, recarregar }) => { try { await AlertasApi.marcarLido(a.id); await recarregar(); atualizarSelo(); } catch (e) { tela.erro(e); } },
  unidade: 'pendências'
});
const atualizarSelo = () => AlertasApi.listar().then(l => {
  const n = l.filter(a => !a.lido).length, selo = document.getElementById('selo-alertas');
  if (selo) { selo.textContent = n; selo.hidden = !n; }
}).catch(() => {});
document.getElementById('todos-lidos').addEventListener('click', async () => { try { await AlertasApi.marcarTodosLidos(); location.reload(); } catch (e) { tela.erro(e); } });
document.getElementById('atualizar').addEventListener('click', async () => { try { await AlertasApi.recalcular(); location.reload(); } catch (e) { tela.erro(e); } });
