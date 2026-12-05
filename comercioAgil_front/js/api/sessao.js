// Guarda no navegador quem está logado.
const CHAVE = 'sessao';
export const sessao = () => JSON.parse(localStorage.getItem(CHAVE) || 'null');
export const token = () => (sessao() ? sessao().token : null);
export const salvarSessao = dados => localStorage.setItem(CHAVE, JSON.stringify(dados));
export const limparSessao = () => localStorage.removeItem(CHAVE);
export const ehAdmin = () => !!sessao() && sessao().perfil === 'ADMINISTRADOR';
