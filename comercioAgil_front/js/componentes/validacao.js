// Validações no navegador (o back-end valida de novo: aqui é só para avisar rápido).
export const soDigitos = v => String(v || '').replace(/\D/g, '');

export function cpfValido(cpf) {
  const n = soDigitos(cpf);
  if (n.length !== 11 || /^(\d)\1{10}$/.test(n)) return false;
  const dv = t => { let s = 0; for (let i = 0; i < t; i++) s += +n[i] * (t + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === +n[9] && dv(10) === +n[10];
}
export function cnpjValido(cnpj) {
  const n = soDigitos(cnpj);
  if (n.length !== 14 || /^(\d)\1{13}$/.test(n)) return false;
  const dv = t => { const p = t === 12 ? [5,4,3,2,9,8,7,6,5,4,3,2] : [6,5,4,3,2,9,8,7,6,5,4,3,2]; let s = 0; for (let i = 0; i < t; i++) s += +n[i] * p[i]; const r = s % 11; return r < 2 ? 0 : 11 - r; };
  return dv(12) === +n[12] && dv(13) === +n[13];
}
export const emailValido = e => /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(String(e || '').trim()) && !String(e).includes('..');
export const telefoneValido = t => { const n = soDigitos(t); return (n.length === 10 || n.length === 11) && +n.slice(0, 2) >= 11 && (n.length === 10 || n[2] === '9'); };
export const nomeValido = n => /^[A-Za-zÀ-ÿ' .-]{3,}$/.test(String(n || '').trim()) && String(n).trim().split(/\s+/).length >= 1;

const SUGESTOES = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.con': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'outlok.com': 'outlook.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com' };
export function sugestaoEmail(e) { const d = String(e || '').split('@')[1]; return d && SUGESTOES[d.toLowerCase()] ? e.split('@')[0] + '@' + SUGESTOES[d.toLowerCase()] : null; }

export const mascaraCpf = v => soDigitos(v).slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
export const mascaraCnpj = v => soDigitos(v).slice(0, 14).replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2');
export const mascaraTel = v => soDigitos(v).slice(0, 11).replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{4,5})(\d{4})$/, '$1-$2');

/** Valida os dados de pessoa e lança Error com a lista de problemas (a caixa amarela mostra todos). */
export function validarPessoa({ nome, email, telefone, cpf, cnpj }) {
  const erros = [];
  if (!nomeValido(nome)) erros.push('Informe um nome válido (somente letras, mínimo 3 caracteres).');
  if (!emailValido(email)) erros.push('E-mail inválido. Use o formato nome@dominio.com.');
  else if (sugestaoEmail(email)) erros.push(`O domínio do e-mail parece errado. Você quis dizer ${sugestaoEmail(email)}?`);
  if (!telefoneValido(telefone)) erros.push('Telefone inválido. Use DDD + número, ex.: (62) 99999-9999.');
  if (cpf !== undefined && cpf && !cpfValido(cpf)) erros.push('CPF inválido. Confira os números digitados.');
  if (cnpj !== undefined && cnpj && !cnpjValido(cnpj)) erros.push('CNPJ inválido. Confira os números digitados.');
  if (erros.length) { const e = new Error(erros.length === 1 ? erros[0] : 'Corrija os campos abaixo para continuar.'); if (erros.length > 1) e.lista = erros; throw e; }
}
