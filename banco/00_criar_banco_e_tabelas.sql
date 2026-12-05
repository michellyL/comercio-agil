
CREATE DATABASE IF NOT EXISTS comercio_agil
    CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE comercio_agil;

CREATE TABLE IF NOT EXISTS categoria (
    id     BIGINT       NOT NULL AUTO_INCREMENT,
    nome   VARCHAR(255) NOT NULL,
    ativo  BIT          NOT NULL DEFAULT 1,
    PRIMARY KEY (id),
    UNIQUE KEY uk_categoria_nome (nome)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuario (
    id                   BIGINT        NOT NULL AUTO_INCREMENT,
    nome                 VARCHAR(255)  NOT NULL,
    email                VARCHAR(255)  NOT NULL,
    telefone             VARCHAR(255),
    ativo                BIT           NOT NULL DEFAULT 1,
    cpf_criptografado    TEXT,
    senha_hash           VARCHAR(255)  NOT NULL,
    perfil               VARCHAR(20)   NOT NULL,           -- ADMINISTRADOR | OPERADOR
    meta_mensal          DECIMAL(38,2),
    comissao_percentual  DECIMAL(38,2),
    salario              DECIMAL(38,2),                    -- salário mensal do operador
    PRIMARY KEY (id),
    UNIQUE KEY uk_usuario_email (email),
    CONSTRAINT ck_usuario_perfil CHECK (perfil IN ('ADMINISTRADOR','OPERADOR'))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cliente (
    id                   BIGINT       NOT NULL AUTO_INCREMENT,
    nome                 VARCHAR(255) NOT NULL,
    email                VARCHAR(255) NOT NULL,
    telefone             VARCHAR(255),
    ativo                BIT          NOT NULL DEFAULT 1,
    cpf_criptografado    TEXT,
    data_cadastro        DATETIME(6),
    cadastrado_por_id    BIGINT,
    PRIMARY KEY (id),
    CONSTRAINT fk_cliente_usuario FOREIGN KEY (cadastrado_por_id) REFERENCES usuario (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS fornecedor (
    id                 BIGINT       NOT NULL AUTO_INCREMENT,
    nome               VARCHAR(255) NOT NULL,
    email              VARCHAR(255) NOT NULL,
    telefone           VARCHAR(255),
    ativo              BIT          NOT NULL DEFAULT 1,
    cnpj               VARCHAR(255),
    tipo_fornecimento  VARCHAR(255),
    cidade             VARCHAR(255),
    uf                 VARCHAR(255),
    PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS produto (
    id              BIGINT         NOT NULL AUTO_INCREMENT,
    codigo          VARCHAR(255)   NOT NULL,
    descricao       VARCHAR(255)   NOT NULL,
    tamanho         VARCHAR(255),
    cor             VARCHAR(255),
    numeracao       VARCHAR(255),
    preco_custo     DECIMAL(38,2),
    unidade         VARCHAR(255)   DEFAULT 'UN',
    detalhes        VARCHAR(1000),
    imagem          VARCHAR(255),
    preco           DECIMAL(38,2)  NOT NULL,
    estoque_atual   INT            NOT NULL DEFAULT 0,
    estoque_minimo  INT            NOT NULL DEFAULT 0,
    categoria_id    BIGINT         NOT NULL,
    ativo           BIT            NOT NULL DEFAULT 1,
    PRIMARY KEY (id),
    UNIQUE KEY uk_produto_codigo (codigo),
    CONSTRAINT fk_produto_categoria FOREIGN KEY (categoria_id) REFERENCES categoria (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS venda (
    id               BIGINT        NOT NULL AUTO_INCREMENT,
    data_hora        DATETIME(6),
    cliente_id       BIGINT,
    usuario_id       BIGINT        NOT NULL,
    forma_pagamento  VARCHAR(20),
    status           VARCHAR(20),
    desconto         DECIMAL(38,2) NOT NULL DEFAULT 0,
    total            DECIMAL(38,2),
    PRIMARY KEY (id),
    CONSTRAINT fk_venda_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
    CONSTRAINT fk_venda_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS item_venda (
    id              BIGINT        NOT NULL AUTO_INCREMENT,
    venda_id        BIGINT        NOT NULL,
    produto_id      BIGINT        NOT NULL,
    quantidade      INT           NOT NULL,
    preco_unitario  DECIMAL(38,2),
    subtotal        DECIMAL(38,2),
    PRIMARY KEY (id),
    CONSTRAINT fk_item_venda_venda   FOREIGN KEY (venda_id)   REFERENCES venda (id),
    CONSTRAINT fk_item_venda_produto FOREIGN KEY (produto_id) REFERENCES produto (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS movimentacao_estoque (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    produto_id  BIGINT       NOT NULL,
    tipo        VARCHAR(20),                                -- ENTRADA | VENDA | AJUSTE
    quantidade  INT          NOT NULL,
    saldo_apos  INT          NOT NULL,
    origem      VARCHAR(255),
    usuario_id  BIGINT,
    data_hora   DATETIME(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_mov_produto FOREIGN KEY (produto_id) REFERENCES produto (id),
    CONSTRAINT fk_mov_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS despesa (
    id          BIGINT        NOT NULL AUTO_INCREMENT,
    descricao   VARCHAR(255)  NOT NULL,
    categoria   VARCHAR(255)  NOT NULL,
    valor       DECIMAL(38,2) NOT NULL,
    vencimento  DATE          NOT NULL,
    paga        BIT           NOT NULL DEFAULT 0,
    recorrente  BIT           NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS alerta (
    id             BIGINT       NOT NULL AUTO_INCREMENT,
    tipo           VARCHAR(20),
    mensagem       VARCHAR(255),
    justificativa  VARCHAR(500),
    data_hora      DATETIME(6),
    lido           BIT          NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS novidade (
    id              BIGINT        NOT NULL AUTO_INCREMENT,
    modelo          VARCHAR(30),
    assunto         VARCHAR(255),
    mensagem        VARCHAR(2000),
    total_enviados  INT           NOT NULL DEFAULT 0,
    total_falhas    INT           NOT NULL DEFAULT 0,
    data_envio      DATETIME(6),
    PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE INDEX idx_venda_data        ON venda (data_hora);
CREATE INDEX idx_venda_status      ON venda (status);
CREATE INDEX idx_item_venda_venda  ON item_venda (venda_id);
CREATE INDEX idx_mov_produto_data  ON movimentacao_estoque (produto_id, data_hora);
CREATE INDEX idx_despesa_venc      ON despesa (vencimento);

SELECT 'Banco comercio_agil criado com sucesso.' AS resultado;
SHOW TABLES;
