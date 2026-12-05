// Novidades / Avisos: 1) escolhe o modelo (miniaturas = o próprio e-mail)  2) escreve o que quiser mudar
// 3) a prévia ao vivo mostra exatamente o e-mail que será enviado  4) envia (erros por cliente aparecem na caixa amarela).
import { montarTela, exigirAdmin } from '../componentes/shell.js';
import { ClientesApi, NovidadesApi } from '../api/servicos.js';
import { ErroSistema } from '../api/http.js';
import { confirmar } from '../componentes/modal.js';
import { icone } from '../componentes/icones.js';
import { esc } from '../componentes/formatadores.js';

exigirAdmin();
const tela = montarTela({ ativo: 'Novidades', caminho: 'Novidades / Avisos', titulo: 'Novidades / Avisos', subtitulo: 'Escolha um modelo, ajuste os textos e envie para os seus clientes.' });
let modelos = [], atual = null, total = 0, temporizador = null, sequencia = 0;
try { [modelos, total] = await Promise.all([NovidadesApi.modelos(), ClientesApi.listar().then(l => l.filter(c => c.ativo && c.email).length)]); } catch (e) { tela.erro(e); }
if (!modelos.length) { tela.conteudo.innerHTML = ''; }
else {
  atual = modelos[0];
  tela.conteudo.innerHTML = `<div class="news-layout">
    <div class="news-col">
      <section class="card model-card"><h2><b>1</b> Escolha o modelo</h2><div class="model-grid">
        ${modelos.map((m, i) => `<button type="button" class="model ${i === 0 ? 'selected' : ''}" data-i="${i}"><div class="miniatura"><iframe tabindex="-1" title="${esc(m.titulo)}" data-mini="${i}"></iframe></div><span>${esc(m.titulo)}</span></button>`).join('')}</div></section>
      <section class="card model-card"><h2><b>4</b> Prévia do e-mail <small class="ao-vivo" id="estado-previa">atualiza enquanto você digita</small></h2>
        <iframe class="previa" id="previa" title="Prévia do e-mail"></iframe></section></div>
    <aside class="card send-card"><h3><b>2</b> Para quem enviar</h3>
      <div class="audience">${icone('clientes')}<div><strong>Todos os clientes</strong><small>${total} clientes ativos com e-mail cadastrado</small></div></div>
      <h3><b>3</b> Mensagem</h3>
      <label>Assunto do e-mail <i class="obrig">*</i><input id="assunto" placeholder="Ex.: Aproveite: até 30% OFF na loja"></label>
      <label>Texto da mensagem<textarea id="mensagem" rows="4"></textarea></label>
      <div id="campos"></div>
      <p class="dica-previa">O que você não preencher usa o texto padrão do modelo.</p>
      <button type="button" id="enviar">Enviar para todos</button></aside></div>`;

  const dados = () => ({ modelo: atual.chave, assunto: document.getElementById('assunto').value.trim(), mensagem: document.getElementById('mensagem').value.trim(),
    campos: Object.fromEntries([...document.querySelectorAll('#campos [data-campo]')].map(i => [i.dataset.campo, i.value.trim()]).filter(([, v]) => v)) });

  function desenharCampos() {
    document.getElementById('mensagem').placeholder = atual.mensagemPadrao;
    document.getElementById('campos').innerHTML = atual.campos.map(c => `<label>${esc(c.rotulo)}<input data-campo="${esc(c.chave)}" type="${c.tipo === 'datetime' ? 'datetime-local' : 'text'}" placeholder="${esc(c.padrao)}"></label>`).join('');
  }
  async function atualizarPrevia() {
    const n = ++sequencia, estado = document.getElementById('estado-previa');
    estado.textContent = 'atualizando…';
    try {
      const html = await NovidadesApi.previa(dados());
      if (n !== sequencia) return;                                   // chegou uma resposta mais nova, ignora esta
      const f = document.getElementById('previa');
      f.onload = () => { try { f.style.height = f.contentDocument.documentElement.scrollHeight + 'px'; } catch (e) { /* mantém a altura padrão */ } };
      f.srcdoc = html;
      estado.textContent = 'atualizado agora';
    } catch (e) { if (n === sequencia) { estado.textContent = 'não foi possível atualizar'; tela.erro(e); } }
  }
  const agendar = () => { clearTimeout(temporizador); temporizador = setTimeout(atualizarPrevia, 350); };

  // miniaturas: o próprio e-mail (com os textos padrão) em tamanho reduzido
  modelos.forEach((m, i) => NovidadesApi.previa({ modelo: m.chave, assunto: '', mensagem: '', campos: {} })
    .then(h => { const f = document.querySelector(`[data-mini="${i}"]`); f.srcdoc = h; }).catch(() => {}));

  const ajustarMiniaturas = () => document.querySelectorAll('.miniatura').forEach(m => m.style.setProperty('--esc', (m.clientWidth / 600).toFixed(3)));
  ajustarMiniaturas(); addEventListener('resize', ajustarMiniaturas);
  document.querySelector('.model-grid').addEventListener('click', e => {
    const b = e.target.closest('.model'); if (!b) return;
    atual = modelos[+b.dataset.i];
    document.querySelectorAll('.model').forEach(x => x.classList.toggle('selected', x === b));
    desenharCampos(); atualizarPrevia();
  });
  document.querySelector('.send-card').addEventListener('input', agendar);
  document.getElementById('enviar').addEventListener('click', async () => {
    const d = dados();
    if (!d.assunto) return tela.erro('Informe o assunto do e-mail.');
    if (!await confirmar({ titulo: 'Enviar e-mail', texto: `Enviar "${d.assunto}" para ${total} cliente(s)?`, botao: 'Enviar' })) return;
    const botao = document.getElementById('enviar'); botao.disabled = true; botao.textContent = 'Enviando…';
    try {
      const r = await NovidadesApi.enviar(d);
      if (r.falhas > 0) tela.erro(new ErroSistema(`Enviado para ${r.enviados} de ${r.totalClientes} cliente(s). ${r.falhas} envio(s) falharam.`, { lista: r.erros, tipo: 'Envio de e-mail' }));
      else tela.ok(`E-mail enviado para ${r.enviados} de ${r.totalClientes} cliente(s).`);
    } catch (e) { tela.erro(e); }
    botao.disabled = false; botao.textContent = 'Enviar para todos';
  });
  desenharCampos(); atualizarPrevia();
}
