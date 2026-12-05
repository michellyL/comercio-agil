# Comércio Ágil — sistema de gestão (PI 2026-2)

Back-end em **Java 21 + Spring Boot + MySQL**. O front-end é um projeto separado (`comercio-agil-frontend`) que consome esta API em `http://localhost:8080/api`.

## Como rodar
1. **MySQL** ligado (usuário `root`, senha `root` — já está no `application.properties`). O banco `comercio_agil` é criado sozinho.
2. Abra esta pasta no IntelliJ e rode a classe `GestioApplication`. Na primeira vez ele cria as tabelas e os dados de exemplo.
3. Suba o front-end (veja o LEIA-ME dele) — o CORS já está liberado em `config/WebConfig.java`.
4. Entre com `admin@comercioagil.com` / `admin123` (administrador) ou `ryan@comercioagil.com` / `operador123` (operador).
5. (Banco de Dados II) No Workbench, rode primeiro `banco/00_criar_banco_e_tabelas.sql` (cria o banco e as tabelas do zero; pode ser antes de rodar o Java). Depois da 1ª execução do Java, rode `banco/01_views_funcoes_procedures_triggers.sql` e `banco/02_usuarios_permissoes_backup.sql`.
6. (Novidades) Em `application.properties`, troque `SEU_EMAIL@gmail.com` e `SUA_SENHA_DE_APP` pelos dados do e-mail da loja.

## Dependências (só 4 — todas explicadas no `pom.xml`)
`spring-boot-starter-web` (API), `spring-boot-starter-data-jpa` + `mysql-connector-j` (banco), `spring-boot-starter-mail` (e-mail das Novidades).
Não usamos Spring Security, Lombok, Flyway nem validação por anotações: login, hash de senha e criptografia foram feitos à mão com o que já vem no Java.

## Onde está cada coisa (back-end, pasta `backend/src/main/java/br/com/comercioagil`)
| Pasta | O que tem | Ideia |
|---|---|---|
| `model` | Classes que viram tabelas (Usuario, Cliente, Fornecedor, Categoria, Produto, MovimentacaoEstoque, Venda, ItemVenda, Despesa, Alerta, Novidade) | **Modelos** |
| `model/Pessoa` + `model/Inativavel` | `Pessoa` é a classe-mãe de Cliente, Fornecedor e Usuario (nome, e-mail, telefone, ativo). `Inativavel` é a **interface** de tudo que se inativa em vez de apagar | **Herança + interface** (não repete código) |
| `dto` | `record`s: só carregam dados entre a tela e o back-end (LoginRequest, VendaRequest, ItemABC, Tendencia…) | **Records** |
| `repository` | Interfaces que conversam com o banco (`findAll`, `save`, `findByEmail`…) | acesso ao banco |
| `service` | **Regras de negócio** (VendaService, EstoqueService, AlertaService, RelatorioService, NovidadeService…) | onde a “inteligência” fica |
| `controller` | Rotas da API (`/api/vendas`, `/api/produtos`…) que só chamam o service | **Controller** |
| `estrutura` | `ArvoreBinariaBusca` | **Estrutura de Dados II** |
| `seguranca` | `CriptografiaRSA`, `SenhaHash`, login por token, bloqueio da Gestão para operador | **Teoria da Computação** + RBAC |
| `excecao` | Mensagens de erro claras (ex.: “Estoque insuficiente”) | regras do PI |
| `config` | CORS/interceptor e `DadosIniciais` (dados de exemplo) | configuração |

Fluxo de uma chamada: **tela (JS) → Controller → Service → Repository → MySQL**.

## Estrutura de Dados II — árvore
`estrutura/ArvoreBinariaBusca.java` é uma **árvore binária de busca** feita à mão. Em `ProdutoService.montarArvore()`, os produtos que vêm do banco são inseridos na árvore (chave = código) **antes** de serem usados. A listagem de produtos sai da árvore “em ordem” (já ordenada por código) e a busca `/api/produtos/codigo/CAMS001` usa a busca da árvore. `/api/produtos/arvore` mostra tamanho, altura e raiz (bom para o relatório). Também há uma **fila** (`ArrayDeque`) em `NovidadeService` para o envio dos e-mails.
Limitação para citar no relatório: a árvore não se auto-balanceia; uma AVL seria a evolução.

## Teoria da Computação — criptografia do CPF (RSA)
`seguranca/CriptografiaRSA.java`: o CPF de clientes e usuários é guardado **criptografado com RSA** (primos grandes `p` e `q` em `application.properties`, `n = p·q`, `φ = (p−1)(q−1)`, `e = 65537`, `d = e⁻¹ mod φ`, `c = mᵉ mod n`, `m = cᵈ mod n`). A tela mostra o CPF mascarado (`***.***.247-25`).
`seguranca/ExemploRSAPequeno.java` roda o mesmo RSA com números pequenos (p=61, q=53, e=17 → d=2753; 65 → 2790 → 65) para você conferir a conta à mão no relatório.
`Validacao.cpfValido` usa aritmética modular (resto da divisão por 11) nos dígitos verificadores.
Senhas: **hash PBKDF2 com sal** (`SenhaHash`), nunca a senha em si. Obs.: é RSA “de livro” (didático), sem padding.

## Banco de Dados II (pasta `banco`)
Tabelas: criadas pelas classes de `model`. Scripts: 3 **views**, 1 **function** (`fn_comissao_mensal`), 1 **stored procedure** com transação (`sp_registrar_entrada`), 3 **triggers** (estoque ≥ 0, preço ≥ 0, subtotal), usuários/permissões e política de backup (RPO 24 h, RTO 1 h).
**ACID:** `VendaService.registrar` é `@Transactional`: salvar a venda e dar baixa no estoque acontecem juntos; se um item não tem estoque, nada é salvo.

## O que do PI está coberto
- Login com perfis administrador/operador; Gestão bloqueada para operador (`AutenticacaoInterceptor` + telas).
- CRUD de produtos, categorias, clientes, fornecedores, despesas, usuários (inativar em vez de excluir).
- Estoque por entrada, **ajuste** e saída **automática pela venda**; histórico de movimentações; estoque mínimo.
- Venda com itens, total = soma dos subtotais, bloqueio de estoque negativo, mesma transação.
- Painel (faturamento, despesas, mais vendidos, abaixo do mínimo), relatório de vendas (Excel `.csv` e PDF pela impressão do navegador).
- Inteligência com justificativa: **reposição**, **curva ABC**, **média móvel / risco de ruptura**, **despesa acima do limite / da média / vencida** (`AlertaService`, `RelatorioService`).
- Novidades: 6 modelos de e-mail, prévia, envio para todos os clientes ativos (fila), histórico de envios; e-mail obrigatório no cadastro.
- Telas de edição: produto, cliente, fornecedor, despesa (a mesma tela de “Novo”, com `?id=`).

## Novidades desta versão
- **E-mails (Novidades):** 6 modelos fiéis ao Figma em `src/main/resources/email/` (HTML com `{{campos}}`); cada modelo tem campos editáveis (ver `ModeloEmail`) e a prévia (`POST /api/novidades/previa`) é o mesmo HTML que será enviado. Imagens (logo e fotos dos produtos) vão embutidas no e-mail.
- **Configure o e-mail** em `application.properties`: `spring.mail.username` (seu Gmail) e `spring.mail.password` (**senha de app** de 16 letras, não a senha normal). Enquanto estiver `SEU_EMAIL@gmail.com`, o envio falha — e a tela mostra o motivo exato por cliente.
- **Erros:** toda exceção vira JSON `{mensagem, detalhe, tipo, status}` (`TratadorDeErros`); o front mostra na caixa amarela.
- **Validações reais:** e-mail (formato, domínio com erro de digitação e consulta DNS), CPF e CNPJ (dígitos verificadores), telefone com DDD, nomes, duplicidade de e-mail/CPF.
- **Produto:** código automático (01, 02, 03…); preço de custo, margem estimada, numeração, unidade, descrição; **foto** (`POST /api/produtos/{id}/imagem`, PNG/JPG/WEBP até 5 MB, salva em `uploads/produtos/`, servida em `/uploads/...`).
- **Exclusão:** `DELETE` em clientes, produtos, fornecedores e despesas (só administrador). Se já houver vendas ligadas, o cliente/produto é **inativado** em vez de apagado, para não perder o histórico.
- **Venda:** campo `desconto` (subtotal − desconto = total).
- **Banco já criado?** Rode os `ALTER TABLE` comentados no fim de `banco/00_criar_banco_e_tabelas.sql` (ou deixe o Hibernate atualizar sozinho).

## Ajustes de 01/12 (versão 3)
- **Produto:** na tela Editar há o combo **Status** (Ativo/Inativo). **Excluir** apaga de verdade se o produto nunca foi vendido; se já tem venda, ele é inativado (mantém o histórico).
- **Venda não se exclui:** a lixeira saiu; o botão é **Cancelar venda** (status vira *Cancelada* sozinho). O cancelamento agora grava no histórico do estoque uma linha de **Estorno**, então não aparece mais "venda fantasma".
- **Filtrar** funciona em Produtos, Vendas, Estoque, Fornecedores, Clientes e Despesas (botão abre os filtros; "Limpar filtros").
- **Usuários (Configurações):** editar, inativar/ativar e excluir (se já tem vendas, é só inativado). Novo campo **salário**. Administrador não tem salário, meta nem comissão: os campos somem. Não dá para inativar/excluir a si mesma nem a última administradora.
- **Topo:** só o ícone de porta sai do sistema; o nome/perfil é só informação.
- **E-mail:** se `application.properties` ainda tiver SEU_EMAIL / SUA_SENHA_DE_APP, o envio é barrado com uma mensagem clara. Dá para usar as variáveis de ambiente `GESTIO_EMAIL` e `GESTIO_EMAIL_SENHA`.
- **Banco:** a coluna `usuario.salario` é criada sozinha pelo Hibernate. `banco/03_limpar_dados_de_teste.sql` apaga vendas/movimentações de teste.

- **Fotos dos produtos:** o arquivo da imagem fica na pasta `gestio-uploads` dentro da sua pasta de usuário (não mais dentro do projeto); o banco guarda só o caminho. Fotos antigas: copie `uploads/produtos` do projeto antigo para `gestio-uploads/produtos`.

## O que ainda falta / atenção
- **Eu não consegui compilar o Spring neste ambiente** (sem acesso ao Maven Central). Rode o projeto e me mande qualquer erro que aparecer.
- Tela de **Categorias** não existe: só o botão “+ Nova categoria” dentro de Novo produto.
- **LGPD:** como o e-mail dos clientes é usado para as novidades sem opção de cancelar, o PI pede explicar a base legal/consentimento. Sugiro um aviso de consentimento no cadastro do cliente.
- Documentos do PI ainda a fazer: DER, dicionário de dados, UML, relatórios das disciplinas.
