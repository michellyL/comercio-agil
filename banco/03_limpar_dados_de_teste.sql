
SET SQL_SAFE_UPDATES = 0;
DELETE FROM item_venda;
DELETE FROM venda;
DELETE FROM movimentacao_estoque;
DELETE FROM alerta;
SET SQL_SAFE_UPDATES = 1;

SELECT (SELECT COUNT(*) FROM venda) AS vendas,
       (SELECT COUNT(*) FROM item_venda) AS itens,
       (SELECT COUNT(*) FROM movimentacao_estoque) AS movimentacoes;
