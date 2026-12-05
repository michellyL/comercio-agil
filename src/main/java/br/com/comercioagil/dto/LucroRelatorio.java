package br.com.comercioagil.dto;

import java.math.BigDecimal;
import java.util.List;

//Relatório de lucro do período.receitaLiquida = receita dos itens − descontos lucroBruto = receitaLiquida − custo das mercadorias vendidas
// lucroLiquido   = lucroBruto − despesas do período

public record LucroRelatorio(BigDecimal receitaBruta, BigDecimal descontos, BigDecimal receitaLiquida,
                             BigDecimal custo, BigDecimal lucroBruto, double margemBruta,
                             BigDecimal despesas, BigDecimal lucroLiquido, double margemLiquida,
                             int produtosSemCusto, List<LucroProduto> produtos) {}
