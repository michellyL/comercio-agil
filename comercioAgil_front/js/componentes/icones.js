// Ícones do Figma, exportados para assets/figma/. Aqui só damos um nome fácil a cada arquivo.
const PASTA = new URL('../../assets/figma/', import.meta.url).href;
const ARQUIVOS = {
  inicio: '21edd.svg', vendas: 'cf9a9.svg', produtos: 'a6829.svg', estoque: 'e4d06.svg', clientes: '4deae.svg',
  fornecedores: '9ea26.svg', despesas: '84616.svg', novidades: '927b5.svg', alertas: '94f95.svg', configuracoes: 'b5d48.svg',
  usuario: '39664.svg', cadeado: 'bbb6d.svg', cadeadoGrande: '884cb.svg', busca: '45645.svg', baixo: '87414.svg',
  filtro: '9d293.svg', editar: 'a0c3d.svg', lixo: '78e99.svg', olho: '47545.svg', upload: '6cee1.svg',
  comissao: '30f51.svg', vendasMes: '6a7fc.svg', clientesNovos: 'f7b3c.svg',
  alertaFinanceiro: 'a94a1.svg', alertaSemEstoque: '9630e.svg', alertaEstoqueBaixo: '99f05.svg', alertaVenda: 'ab72a.svg'
};
// "Relatórios" não existe no pacote do Figma Make; este gráfico de barras segue o mesmo traço dos outros ícones.
const RELATORIOS = `<svg class="icone" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 15V3M3 15h12M6.5 12V8.5M9.5 12V5.5M12.5 12V9.5"/></svg>`;

const SAIR = `<svg class="icone" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H10"/><path d="M15 8l4 4-4 4M19 12H9.5"/></svg>`;

const HISTORICO = `<svg class="icone" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.5v4h4"/><path d="M12 7.5V12l3 2"/></svg>`;

export const urlIcone = nome => PASTA + ARQUIVOS[nome];
export const icone = (nome, classe = '') => nome === 'sair' ? SAIR : nome === 'relatorios' ? RELATORIOS : nome === 'historico' ? HISTORICO : `<img ${classe ? `class="${classe}" ` : ''}src="${urlIcone(nome)}" alt="">`;
export const URL_LOGO = new URL('../../assets/imagens/logo.png', import.meta.url).href;
