// Único lugar que usa fetch(). Todos os outros arquivos da pasta api/ chamam esta função.
import { API_URL } from '../config.js';
import { token, limparSessao } from './sessao.js';

/** Erro vindo do sistema, com tudo que ajuda a entender o que houve (mostrado na caixa amarela). */
export class ErroSistema extends Error {
  constructor(mensagem, { detalhe = '', tipo = '', status = 0, lista = [] } = {}) {
    super(mensagem);
    Object.assign(this, { detalhe, tipo, status, lista });
  }
}

export const ORIGEM_API = new URL(API_URL).origin;
export const urlImagem = caminho => (caminho ? (/^https?:/.test(caminho) ? caminho : ORIGEM_API + caminho) : '');

async function enviar(caminho, opcoes) {
  if (token()) opcoes.headers['X-Token'] = token();
  let resposta;
  try {
    resposta = await fetch(API_URL + caminho, opcoes);
  } catch (e) {
    throw new ErroSistema('Não foi possível falar com o servidor. O back-end está rodando?', { tipo: 'Conexão', detalhe: `${API_URL}${caminho} — ${e.message}` });
  }
  if (resposta.status === 401 && caminho !== '/auth/login') {
    limparSessao();
    location.href = new URL('../index.html', import.meta.url).href;   // volta para o login
  }
  const texto = await resposta.text();
  let dados = texto;
  try { dados = JSON.parse(texto); } catch (e) { /* resposta em texto puro (ex.: HTML da prévia) */ }
  if (!resposta.ok) {
    const d = dados && typeof dados === 'object' ? dados : {};
    throw new ErroSistema(d.mensagem || `Erro ${resposta.status} ao falar com o servidor.`,
      { detalhe: d.detalhe || '', tipo: d.tipo || 'Erro ' + resposta.status, status: resposta.status });
  }
  return dados;
}

export function http(caminho, metodo = 'GET', corpo = null) {
  const opcoes = { method: metodo, headers: { 'Content-Type': 'application/json' } };
  if (corpo) opcoes.body = JSON.stringify(corpo);
  return enviar(caminho, opcoes);
}

/** Envio de arquivo (multipart). O navegador define o Content-Type sozinho. */
export function httpArquivo(caminho, campo, arquivo) {
  const form = new FormData();
  form.append(campo, arquivo);
  return enviar(caminho, { method: 'POST', headers: {}, body: form });
}
