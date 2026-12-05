# Comércio Ágil — Front-end (HTML + CSS + JavaScript puro)

Sem frameworks, sem build, sem instalar nada. Visual baseado no Figma da Michelly (fonte Inter, cores, ícones e logo exportados do próprio Figma).

## Como rodar
Os arquivos JavaScript usam *módulos* (`import`), então **não funcionam com duplo clique**. Use um servidor simples:
- VS Code: extensão **Live Server** → botão direito em `index.html` → *Open with Live Server*; ou
- Terminal na pasta do projeto: `python3 -m http.server 5500` e abra http://localhost:5500

## Como conectar ao back-end
Só **um** lugar precisa mudar: `js/config.js` → `API_URL` (padrão `http://localhost:8080/api`).
No back-end, a liberação de CORS está em `config/WebConfig.java` (já aceita qualquer origem (`*`) — restrinja ao endereço do front em produção).
Login: `admin@comercioagil.com / admin123` (Administrador) e `ryan@comercioagil.com / operador123` (Operador).

## Arquitetura (cada pasta tem uma responsabilidade)
```
index.html                 tela de login
paginas/                   uma página HTML por tela (só o esqueleto; o conteúdo vem do JS)
css/
  base.css                 fonte Inter + reset
  layout.css               menu lateral, barra do topo, título
  componentes.css          botões, resumo amarelo, filtros, abas, tabela, status
  paginas.css              estilos das telas específicas (início, venda, novidades...)
js/
  config.js                URL da API
  api/                     ➜ camada de comunicação com o back-end
    http.js                único lugar que usa fetch (token, erros, 401)
    sessao.js              quem está logado (localStorage)
    servicos.js            um objeto por assunto: ProdutosApi, VendasApi, ClientesApi...
  componentes/             ➜ peças reutilizáveis
    shell.js               menu + topo + título (montarTela)
    lista.js               tela de lista padrão (resumo, busca, abas, tabela, paginação)
    formulario.js          tela de formulário padrão (novo/editar)
    modal.js               janelas: confirmar exclusão, detalhe do produto, seletor com lupa, foto/câmera
    movimento.js           telas Registrar entrada e Ajuste de estoque
    relatorio.js           relatório padrão com Exportar PDF / Excel
    validacao.js           e-mail, CPF, CNPJ, telefone (o back-end valida de novo)
    ui.js                  métricas, tabela, status...
    icones.js, formatadores.js
  paginas/                 ➜ um arquivo JS por tela (ex.: vendas.js, nova-venda.js)
assets/figma/              ícones e imagens exportados do Figma
assets/imagens/            logo e favicon
```
Fluxo de uma tela: `paginas/vendas.html` → carrega `js/paginas/vendas.js` → usa `api/servicos.js` para buscar os dados → monta a tela com `componentes/`.
Telas de edição reutilizam a mesma página do cadastro com `?id=` (ex.: `produto-form.html?id=3`).

## Telas
Login • Início (administrador e operador) • Acesso restrito • Vendas • Nova venda (lupa de clientes/produtos, subtotal e desconto) • Produtos (foto, detalhe ao clicar, excluir) • Novo/Editar produto (código automático, custo/venda/margem, estoque e variações, 1 foto) • Estoque • Registrar entrada • Ajuste de estoque • Histórico • Clientes • Novo/Editar cliente • Fornecedores • Novo/Editar fornecedor • Despesas • Nova/Editar despesa • Alertas • Relatórios (vendas, financeiro, estoque, produtos, clientes — com PDF e Excel — mais ABC e tendências) • Novidades (6 modelos, prévia ao vivo) • Configurações • Novo usuário.

## Observações
- O menu bloqueia a área de Gestão para o Operador (cadeado) e a API também bloqueia (X-Token).
- **Erros:** qualquer erro (validação, servidor, conexão, e-mail) aparece numa caixa amarela com o motivo exato e, quando existe, o detalhe técnico e a lista de falhas (ex.: um item por cliente que não recebeu o e-mail).
- **Relatórios:** *Exportar PDF* abre a impressão do navegador já formatada (escolha “Salvar como PDF”). *Exportar Excel* baixa um `.xls` (tabela com números de verdade); o Excel pode avisar sobre o formato — é só abrir.
- **Fotos:** a foto do produto é enviada ao back-end (`POST /api/produtos/{id}/imagem`) e fica na pasta `uploads/produtos/` do back-end. Sem foto aparece uma câmera.
- Para rodar, use um servidor local (Live Server ou `python3 -m http.server`): módulos JS não funcionam abrindo o arquivo direto.
