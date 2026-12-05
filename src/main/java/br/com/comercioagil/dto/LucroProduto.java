package br.com.comercioagil.dto;

import java.math.BigDecimal;

//Lucro de um produto no período: receita dos itens vendidos, custo e margem
public record LucroProduto(String codigo, String descricao, int unidades, BigDecimal receita,
                           BigDecimal custo, BigDecimal lucro, double margem) {}
