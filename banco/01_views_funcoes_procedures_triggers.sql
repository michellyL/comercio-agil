
USE comercio_agil;

CREATE OR REPLACE VIEW vw_faturamento_diario AS
SELECT DATE(data_hora) AS dia,
       COUNT(*)        AS qtd_vendas,
       SUM(total)      AS faturamento
FROM venda
WHERE status = 'CONCLUIDA'
GROUP BY DATE(data_hora);

CREATE OR REPLACE VIEW vw_produtos_mais_vendidos AS
SELECT p.codigo, p.descricao,
       SUM(i.quantidade) AS unidades_vendidas,
       SUM(i.subtotal)   AS valor_vendido
FROM item_venda i
JOIN venda v   ON v.id = i.venda_id AND v.status = 'CONCLUIDA'
JOIN produto p ON p.id = i.produto_id
GROUP BY p.codigo, p.descricao
ORDER BY valor_vendido DESC;

-- Itens abaixo do estoque mínimo (alerta de reposição)
CREATE OR REPLACE VIEW vw_estoque_baixo AS
SELECT codigo, descricao, estoque_atual, estoque_minimo
FROM produto
WHERE ativo = 1 AND estoque_atual <= estoque_minimo;

DROP FUNCTION IF EXISTS fn_comissao_mensal;
DELIMITER $$
CREATE FUNCTION fn_comissao_mensal(p_usuario_id BIGINT, p_ano INT, p_mes INT)
RETURNS DECIMAL(12,2)
READS SQL DATA
BEGIN
    DECLARE v_total DECIMAL(12,2);
    DECLARE v_percentual DECIMAL(5,2);

    SELECT COALESCE(SUM(total), 0) INTO v_total
    FROM venda
    WHERE usuario_id = p_usuario_id AND status = 'CONCLUIDA'
      AND YEAR(data_hora) = p_ano AND MONTH(data_hora) = p_mes;

    SELECT comissao_percentual INTO v_percentual FROM usuario WHERE id = p_usuario_id;

    RETURN ROUND(v_total * v_percentual / 100, 2);
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS sp_registrar_entrada;
DELIMITER $$
CREATE PROCEDURE sp_registrar_entrada(IN p_produto_id BIGINT, IN p_quantidade INT,
                                      IN p_usuario_id BIGINT, IN p_origem VARCHAR(255))
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    IF p_quantidade <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A quantidade deve ser maior que zero.';
    END IF;

    START TRANSACTION;
        UPDATE produto SET estoque_atual = estoque_atual + p_quantidade WHERE id = p_produto_id;
        INSERT INTO movimentacao_estoque (produto_id, tipo, quantidade, saldo_apos, origem, usuario_id, data_hora)
        SELECT id, 'ENTRADA', p_quantidade, estoque_atual, p_origem, p_usuario_id, NOW()
        FROM produto WHERE id = p_produto_id;
    COMMIT;
END$$
DELIMITER ;

DROP TRIGGER IF EXISTS trg_produto_estoque_nao_negativo;
DELIMITER $$
CREATE TRIGGER trg_produto_estoque_nao_negativo
BEFORE UPDATE ON produto FOR EACH ROW
BEGIN
    IF NEW.estoque_atual < 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Estoque insuficiente: o saldo não pode ficar negativo.';
    END IF;
END$$
DELIMITER ;

DROP TRIGGER IF EXISTS trg_produto_preco_nao_negativo;
DELIMITER $$
CREATE TRIGGER trg_produto_preco_nao_negativo
BEFORE INSERT ON produto FOR EACH ROW
BEGIN
    IF NEW.preco < 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'O preço não pode ser negativo.';
    END IF;
END$$
DELIMITER ;

DROP TRIGGER IF EXISTS trg_item_venda_subtotal;
DELIMITER $$
CREATE TRIGGER trg_item_venda_subtotal
BEFORE INSERT ON item_venda FOR EACH ROW
BEGIN
    SET NEW.subtotal = NEW.quantidade * NEW.preco_unitario;
END$$
DELIMITER ;

