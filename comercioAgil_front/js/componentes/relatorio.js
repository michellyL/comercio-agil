// Tela de relatório padrão: filtros + resumo + tabela na tela, com "Exportar PDF" e "Exportar Excel".
//  - PDF: monta um documento só com os dados (título, resumo e tabela) e abre a impressão (escolha "Salvar como PDF").
//  - Excel: baixa um arquivo .xlsx de verdade, com cabeçalho, números e valores em R$ já formatados.
import { montarTela, exigirAdmin } from './shell.js';
import { metricas } from './ui.js';
import { moeda, esc, dataHoraBR } from './formatadores.js';
import { URL_LOGO } from './icones.js';

const NUM = new Intl.NumberFormat('pt-BR');
/** Célula: texto simples, ou { n: número, fmt: 'moeda' | 'num' | 'pct' } (número de verdade no Excel). */
export const mostrar = c => (c && typeof c === 'object' ? (c.fmt === 'moeda' ? moeda(c.n) : c.fmt === 'pct' ? c.n.toFixed(1).replace('.', ',') + '%' : NUM.format(c.n)) : String(c ?? ''));
export const dinheiro = n => ({ n: Number(n || 0), fmt: 'moeda' });
export const inteiro = n => ({ n: Number(n || 0), fmt: 'num' });
export const percentual = n => ({ n: Number(n || 0), fmt: 'pct' });

function baixar(nome, conteudo, tipo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nome });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- Excel (.xlsx de verdade, montado aqui mesmo: sem biblioteca) ----------
const TABELA_CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = bytes => { let c = 0xFFFFFFFF; for (const b of bytes) c = TABELA_CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
/** Junta arquivos em um .zip sem compressão (é o que o .xlsx precisa). */
function zip(arquivos) {
  const enc = new TextEncoder(), partes = [], central = []; let pos = 0;
  const u16 = n => [n & 255, (n >> 8) & 255], u32 = n => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255];
  for (const [nome, texto] of arquivos) {
    const nomeB = enc.encode(nome), dados = enc.encode(texto), crc = crc32(dados);
    const cab = [0x50, 0x4B, 3, 4, ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(dados.length), ...u32(dados.length), ...u16(nomeB.length), ...u16(0)];
    partes.push(new Uint8Array(cab), nomeB, dados);
    central.push(new Uint8Array([0x50, 0x4B, 1, 2, ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(dados.length), ...u32(dados.length),
      ...u16(nomeB.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(pos)]), nomeB);
    pos += cab.length + nomeB.length + dados.length;
  }
  const tamCentral = central.reduce((s, p) => s + p.length, 0);
  return new Blob([...partes, ...central, new Uint8Array([0x50, 0x4B, 5, 6, 0, 0, 0, 0, ...u16(arquivos.length), ...u16(arquivos.length), ...u32(tamCentral), ...u32(pos), 0, 0])],
    { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const letra = i => { let s = ''; for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
const xml = t => String(t ?? '').replace(/[<>&"]/g, ch => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[ch])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
// estilos: 1 título, 2 subtítulo, 3 rótulo do resumo, 4 cabeçalho da tabela, 5 moeda, 6 inteiro, 7 percentual, 8 texto da tabela, 9 valor do resumo
const ESTILOS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;R$&quot;\\ #,##0.00"/><numFmt numFmtId="165" formatCode="0.0&quot;%&quot;"/></numFmts>
<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><name val="Calibri"/></font><font><sz val="10"/><color rgb="FF6D6E61"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF0CA48"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFAE9A4"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFE4E3D8"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="10"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="3" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
<xf numFmtId="0" fontId="3" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="3" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>
<xf numFmtId="0" fontId="0" fillId="3" borderId="0" xfId="0" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
function excel(titulo, subtitulo, r) {
  const linhas = [], largura = [];
  const larg = (i, t) => { largura[i] = Math.max(largura[i] || 8, Math.min(String(t).length + 3, 50)); };
  const texto = (i, v, s) => { if (s !== 1 && s !== 2) larg(i, v); return `<c r="@@${letra(i)}" t="inlineStr" s="${s}"><is><t xml:space="preserve">${xml(v)}</t></is></c>`; };
  const numero = (i, v, s) => { larg(i, v.toFixed(2)); return `<c r="@@${letra(i)}" s="${s}"><v>${v}</v></c>`; };
  const add = (cels, altura) => linhas.push({ cels, altura });
  add([texto(0, titulo, 1)], 26); add([texto(0, subtitulo, 2)]); add([]);
  if (r.metricas.length) { add(r.metricas.map((m, i) => texto(i, m.rotulo, 3))); add(r.metricas.map((m, i) => texto(i, m.valor, 9))); add([]); }
  const cab = linhas.length + 1;
  add(r.colunas.map((c, i) => texto(i, c, 4)), 24);
  for (const l of r.linhas) add(l.map((c, i) => typeof c === 'object' && c
    ? numero(i, Number(c.n) || 0, c.fmt === 'moeda' ? 5 : c.fmt === 'pct' ? 7 : 6) : texto(i, c ?? '', 8)));
  const ultima = linhas.length;
  const dados = linhas.map((l, n) => `<row r="${n + 1}"${l.altura ? ` ht="${l.altura}" customHeight="1"` : ''}>${l.cels.join('').replace(/@@([A-Z]+)/g, `$1${n + 1}`)}</row>`).join('');
  const colunas = r.colunas.map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.max(largura[i] || 10, 12)}" customWidth="1"/>`).join('');
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews><cols>${colunas}</cols><sheetData>${dados}</sheetData>
${r.linhas.length ? `<autoFilter ref="A${cab}:${letra(r.colunas.length - 1)}${ultima}"/>` : ''}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToHeight="0"/></worksheet>`;
  const nomeAba = xml(titulo.replace(/[\\/?*\[\]:]/g, ' ').slice(0, 30));
  const arquivo = zip([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${nomeAba}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', ESTILOS], ['xl/worksheets/sheet1.xml', sheet]]);
  const url = URL.createObjectURL(arquivo);
  const a = Object.assign(document.createElement('a'), { href: url, download: nomeDoArquivo(titulo) + '.xlsx' });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const nomeDoArquivo = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');

// ---------- PDF: um documento só com os dados (sem a tela do sistema) ----------
function pdf(titulo, subtitulo, r) {
  const direita = r.linhas[0] ? r.linhas[0].map(c => typeof c === 'object' && c) : [];
  const horizontal = r.colunas.length > 6;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>
    @page { size: A4 ${horizontal ? 'landscape' : 'portrait'}; margin: 14mm 12mm; }
    * { box-sizing: border-box; } body { margin: 0; font: 10pt/1.4 Arial, Helvetica, sans-serif; color: #222; }
    .marca { font-size: 9pt; letter-spacing: .5px; color: #8a6d12; font-weight: bold; text-transform: uppercase; }
    h1 { margin: 2px 0 4px; font-size: 18pt; } .sub { margin: 0 0 12px; color: #555; font-size: 9pt; }
    .resumo { display: flex; flex-wrap: wrap; gap: 6px 28px; margin: 0 0 14px; padding: 8px 10px; border: 1px solid #ddd; border-left: 4px solid #f0ca48; }
    .resumo div span { display: block; color: #666; font-size: 8pt; } .resumo div b { font-size: 11pt; }
    table { width: 100%; border-collapse: collapse; } thead { display: table-header-group; }
    th { text-align: left; font-size: 8.5pt; padding: 5px 6px; border-top: 1.5px solid #222; border-bottom: 1.5px solid #222; background: #f6f1dc; }
    td { padding: 4px 6px; border-bottom: 1px solid #ddd; font-size: 9pt; vertical-align: top; } tr { page-break-inside: avoid; }
    .d { text-align: right; white-space: nowrap; } .fim { margin-top: 10px; font-size: 9pt; color: #555; }
  </style></head><body>
    <div class="marca">Comércio Ágil</div><h1>${esc(titulo)}</h1><p class="sub">${esc(subtitulo)}</p>
    ${r.metricas.length ? `<div class="resumo">${r.metricas.map(m => `<div><span>${esc(m.rotulo)}</span><b>${esc(m.valor)}</b></div>`).join('')}</div>` : ''}
    <table><thead><tr>${r.colunas.map((x, i) => `<th${direita[i] ? ' class="d"' : ''}>${esc(x)}</th>`).join('')}</tr></thead><tbody>
    ${r.linhas.map(l => `<tr>${l.map(x => `<td${typeof x === 'object' && x ? ' class="d"' : ''}>${esc(mostrar(x))}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${r.colunas.length}">Nenhum registro neste filtro.</td></tr>`}</tbody></table>
    <p class="fim">${r.linhas.length} registro(s)</p></body></html>`;
  const quadro = Object.assign(document.createElement('iframe'), { srcdoc: html });
  quadro.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  quadro.onload = () => { quadro.contentWindow.focus(); quadro.contentWindow.print(); setTimeout(() => quadro.remove(), 60000); };
  document.body.appendChild(quadro);
}

/**
 * montarRelatorio({ caminho, titulo, subtitulo, filtros:[{id,rotulo,tipo:'date'|'select',valor,opcoes}], gerar: async(valores)=>({ metricas:[{rotulo,valor,nota}], colunas:[], linhas:[[...]] }) })
 */
export async function montarRelatorio(c) {
  exigirAdmin();
  const tela = montarTela({ ativo: 'Relatórios', caminho: 'Relatórios / ' + c.caminho, titulo: c.titulo, subtitulo: c.subtitulo, voltar: { pagina: 'relatorios', texto: 'Voltar para Relatórios' } });
  const filtros = c.filtros || [];
  tela.conteudo.innerHTML = `<section class="data-card">
    <div class="relatorio-barra no-print">${filtros.map(f => `<label class="rel-filtro"><span>${esc(f.rotulo)}</span>${f.tipo === 'select'
      ? `<select id="f-${f.id}">${f.opcoes.map(o => `<option value="${esc(o.valor ?? o)}">${esc(o.texto ?? o)}</option>`).join('')}</select>`
      : `<input type="date" id="f-${f.id}" value="${esc(f.valor || '')}">`}</label>`).join('')}
      <button type="button" class="filter-button" id="gerar">Gerar</button>
      <div class="exportar"><button type="button" class="outline-action" id="exp-pdf" disabled>Exportar PDF</button><button type="button" class="outline-action" id="exp-xls" disabled>Exportar Excel</button></div></div>
    <div id="area-relatorio"><div class="so-impressao"><img src="${URL_LOGO}" alt="Comércio Ágil"><div><h1>${esc(c.titulo)}</h1><p id="rel-sub"></p></div></div><div id="resultado"></div></div></section>`;
  let ultimo = null;
  const valores = () => Object.fromEntries(filtros.map(f => [f.id, document.getElementById('f-' + f.id).value]));
  const sub = () => [c.subtitulo, ...filtros.map(f => { const el = document.getElementById('f-' + f.id); return `${f.rotulo}: ${f.tipo === 'select' ? el.selectedOptions[0].text : el.value.split('-').reverse().join('/')}`; }), 'Gerado em ' + dataHoraBR(new Date().toISOString())].join(' • ');
  async function gerar() {
    const botao = document.getElementById('gerar'); botao.disabled = true;
    try {
      ultimo = await c.gerar(valores());
      document.getElementById('resultado').innerHTML = `${ultimo.metricas.length ? metricas(ultimo.metricas).replace('class="metrics"', `class="metrics n${ultimo.metricas.length}"`) : ''}
        <div class="table-wrap"><table class="tabela-relatorio"><thead><tr>${ultimo.colunas.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead>
        <tbody>${ultimo.linhas.map(l => `<tr>${l.map(x => `<td${typeof x === 'object' ? ' class="num-dir"' : ''}>${esc(mostrar(x))}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${ultimo.colunas.length}" style="text-align:center;height:80px">Nenhum registro neste filtro.</td></tr>`}</tbody></table></div>
        <p class="rel-total">${ultimo.linhas.length} registro(s)</p>`;
      document.getElementById('rel-sub').textContent = sub();
      document.getElementById('exp-pdf').disabled = document.getElementById('exp-xls').disabled = false;
    } catch (e) { tela.erro(e); }
    botao.disabled = false;
  }
  document.getElementById('gerar').addEventListener('click', gerar);
  document.getElementById('exp-pdf').addEventListener('click', () => ultimo && pdf(c.titulo, sub(), ultimo));
  document.getElementById('exp-xls').addEventListener('click', () => ultimo && excel(c.titulo, sub(), ultimo));
  await gerar();
  return tela;
}
