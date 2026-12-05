// Novo produto / Editar produto (editar = a mesma tela com ?id=). O código do produto é gerado pelo sistema.
import { montarFormulario, campo, valorDe, poeValor } from '../componentes/formulario.js';
import { ProdutosApi, CategoriasApi } from '../api/servicos.js';
import { idDaUrl } from '../componentes/shell.js';
import { icone } from '../componentes/icones.js';
import { urlImagem } from '../api/http.js';

const id = idDaUrl();
let idAtual = id;                 // depois de criar, passa a ser o id novo (evita duplicar se a foto falhar)
let arquivo = null;               // foto escolhida agora
let fotoAtual = '';               // foto que já está salva no produto

const numero = v => Number(String(v || '').trim().replace(/\./g, '').replace(',', '.'));
const dinheiro = v => (Number.isFinite(v) ? v.toFixed(2).replace('.', ',') : '');
const TAMANHOS = ['Não se aplica', 'PP', 'P', 'M', 'G', 'GG', 'XG', 'Único'];
const NUMERACOES = ['Não se aplica', ...Array.from({ length: 17 }, (_, i) => String(34 + i))];

const tela = montarFormulario({
  ativo: 'Produtos', caminho: id ? 'Produtos / Editar produto' : 'Produtos / Novo produto', titulo: id ? 'Editar produto' : 'Novo produto',
  secao: 'Informações do produto', voltar: 'produtos', textoSalvar: id ? 'Salvar alterações' : 'Salvar produto',
  campos: [
    campo({ id: 'descricao', rotulo: 'Nome do produto', obrigatorio: true, placeholder: 'Ex.: Camiseta básica algodão' }),
    campo({ id: 'categoria', rotulo: 'Categoria', obrigatorio: true, tipo: 'select', opcoes: [] }),
    campo({ id: 'cor', rotulo: 'Cores', obrigatorio: true, placeholder: 'Ex.: Preto' }),
    campo({ id: 'numeracao', rotulo: 'Numerações', obrigatorio: true, tipo: 'select', opcoes: NUMERACOES }),
    campo({ id: 'tamanho', rotulo: 'Tamanhos', obrigatorio: true, tipo: 'select', opcoes: TAMANHOS }),
    ...(id ? [campo({ id: 'status', rotulo: 'Status do produto', tipo: 'select', opcoes: [{ valor: 'true', texto: 'Ativo (disponível para venda)' }, { valor: 'false', texto: 'Inativo (fora das vendas, por um tempo)' }] })] : []),
    campo({ id: 'detalhes', rotulo: 'Descrição', tipo: 'textarea', largo: true, placeholder: 'Ex.: Camiseta básica de algodão, cor preta.' })
  ],
  extras: `<section class="card edit-card compact"><h2>Preços</h2><div class="edit-grid three">
      ${campo({ id: 'custo', rotulo: 'Preço de custo (R$)', placeholder: '0,00' })}
      ${campo({ id: 'preco', rotulo: 'Preço de venda (R$)', obrigatorio: true, placeholder: '0,00' })}
      ${campo({ id: 'margem', rotulo: 'Margem de lucro estimada', placeholder: '—' })}</div></section>
    <section class="card edit-card compact"><h2>Estoque e variações</h2><div class="edit-grid">
      ${campo({ id: 'estoque', rotulo: id ? 'Estoque atual' : 'Estoque inicial', placeholder: '0', tipoInput: 'number' })}
      ${campo({ id: 'minimo', rotulo: 'Estoque mínimo', placeholder: '5', tipoInput: 'number' })}</div>
      <label class="checkbox-line"><input type="checkbox" id="variacoes">Este produto possui variações de cor ou tamanho</label>
      <p class="dica" id="dica-variacoes" hidden>Cadastre cada variação (cor ou tamanho) como um produto separado, com o mesmo nome. Assim cada uma tem seu próprio estoque e código.</p></section>`,
  lateral: `<aside class="card upload-card"><div class="upload-title"><h2>Foto do produto</h2><span id="contador-foto">0 / 1</span></div>
    <div class="drop-zone" id="zona-foto"><div id="previa-foto" class="previa-foto" hidden></div>
      <div id="chamada-foto" class="chamada-foto">${icone('upload')}<strong>Arraste a foto até aqui</strong><span>ou escolha no seu dispositivo</span></div>
      <input type="file" id="arquivo-foto" accept="image/png,image/jpeg,image/webp" hidden>
      <div class="botoes-foto"><button type="button" id="escolher-foto">Selecionar foto</button><button type="button" id="remover-foto" hidden>Remover</button></div></div>
    <p>PNG, JPG ou WEBP, até 5 MB</p><small>Esta foto será a capa do produto.</small></aside>`,
  salvar: async () => {
    const erros = [];
    const custo = valorDe('custo') === '' ? null : numero(valorDe('custo')), preco = numero(valorDe('preco'));
    if (valorDe('descricao').length < 2) erros.push('Informe o nome do produto.');
    if (!valorDe('cor')) erros.push('Informe a cor do produto.');
    if (!(preco > 0)) erros.push('Informe o preço de venda (maior que zero).');
    if (custo !== null && !(custo >= 0)) erros.push('O preço de custo é inválido.');
    if (custo !== null && preco > 0 && custo > preco) erros.push('O preço de custo está maior que o preço de venda (margem negativa). Confira os valores.');
    if (valorDe('estoque') !== '' && !(Number(valorDe('estoque')) >= 0)) erros.push('O estoque não pode ser negativo.');
    if (valorDe('minimo') !== '' && !(Number(valorDe('minimo')) >= 0)) erros.push('O estoque mínimo não pode ser negativo.');
    if (erros.length) { const e = new Error(erros.length === 1 ? erros[0] : 'Corrija os campos abaixo para continuar.'); if (erros.length > 1) e.lista = erros; throw e; }
    const dados = { descricao: valorDe('descricao'), detalhes: valorDe('detalhes'), tamanho: valorDe('tamanho'), numeracao: valorDe('numeracao'), cor: valorDe('cor'),
      precoCusto: custo, preco, estoqueInicial: Number(valorDe('estoque') || 0), estoqueMinimo: Number(valorDe('minimo') || 5), categoriaId: Number(valorDe('categoria')), ativo: id ? valorDe('status') === 'true' : true };
    const salvo = await (idAtual ? ProdutosApi.atualizar(idAtual, dados) : ProdutosApi.criar(dados));
    idAtual = salvo.id;
    if (arquivo) { await ProdutosApi.enviarFoto(idAtual, arquivo); arquivo = null; }
  }
});

// ----- margem automática: (venda − custo) ÷ venda
const margem = document.getElementById('margem');
margem.readOnly = true;
const calcularMargem = () => {
  const c = numero(valorDe('custo')), v = numero(valorDe('preco'));
  margem.value = valorDe('custo') !== '' && v > 0 && c >= 0 ? `${(((v - c) * 100) / v).toFixed(1).replace('.', ',')}%  (lucro de R$ ${dinheiro(v - c)})` : '';
};
['custo', 'preco'].forEach(i => document.getElementById(i).addEventListener('input', e => { e.target.value = e.target.value.replace(/[^\d,]/g, ''); calcularMargem(); }));
document.getElementById('variacoes').addEventListener('change', e => { document.getElementById('dica-variacoes').hidden = !e.target.checked; });

// ----- foto única (0 / 1)
const previa = document.getElementById('previa-foto'), chamada = document.getElementById('chamada-foto');
function mostrarFoto(url) {
  const tem = !!url;
  previa.hidden = !tem; chamada.hidden = tem;
  previa.innerHTML = tem ? `<img src="${url}" alt="Foto do produto">` : '';
  document.getElementById('contador-foto').textContent = tem ? '1 / 1' : '0 / 1';
  document.getElementById('remover-foto').hidden = !tem;
  document.getElementById('escolher-foto').textContent = tem ? 'Trocar foto' : 'Selecionar foto';
}
function escolher(f) {
  if (!f) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) return tela.erro('Formato de imagem não aceito. Use PNG, JPG ou WEBP.');
  if (f.size > 5 * 1024 * 1024) return tela.erro('A foto é grande demais. Use uma imagem de até 5 MB.');
  arquivo = f; mostrarFoto(URL.createObjectURL(f));
}
const entrada = document.getElementById('arquivo-foto'), zona = document.getElementById('zona-foto');
document.getElementById('escolher-foto').addEventListener('click', () => entrada.click());
entrada.addEventListener('change', () => escolher(entrada.files[0]));
document.getElementById('remover-foto').addEventListener('click', () => { arquivo = null; entrada.value = ''; mostrarFoto(fotoAtual ? urlImagem(fotoAtual) : ''); });
['dragover', 'dragenter'].forEach(n => zona.addEventListener(n, e => { e.preventDefault(); zona.classList.add('arrastando'); }));
['dragleave', 'drop'].forEach(n => zona.addEventListener(n, e => { e.preventDefault(); zona.classList.remove('arrastando'); }));
zona.addEventListener('drop', e => escolher(e.dataTransfer.files[0]));

// ----- carregar categorias e (se for edição) o produto
try {
  const cats = await CategoriasApi.listar();
  document.getElementById('categoria').innerHTML = cats.map(c => `<option value="${c.id}">${c.nome}</option>`).join('');
  if (id) {
    const p = await ProdutosApi.buscar(id);
    ['descricao', 'detalhes', 'cor', 'tamanho', 'numeracao'].forEach(k => poeValor(k, p[k]));
    poeValor('custo', p.precoCusto != null ? dinheiro(Number(p.precoCusto)) : ''); poeValor('preco', dinheiro(Number(p.preco)));
    poeValor('estoque', p.estoqueAtual); poeValor('minimo', p.estoqueMinimo);
    if (p.categoria) poeValor('categoria', p.categoria.id);
    poeValor('status', String(p.ativo));
    fotoAtual = p.imagem || ''; if (fotoAtual) mostrarFoto(urlImagem(fotoAtual));
    calcularMargem();
  }
} catch (e) { tela.erro(e); }
