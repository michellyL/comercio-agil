package br.com.comercioagil.dto;
import br.com.comercioagil.model.Venda;
import java.math.BigDecimal;
import java.util.List;

public record ResumoOperador(String nome, BigDecimal metaMensal, BigDecimal vendidoNoMes, BigDecimal faltaParaMeta,
                             double percentualDaMeta, boolean bateuMeta, int diasRestantes,
                             BigDecimal comissaoPercentual, BigDecimal comissaoDoMes, int vendasNoMes,
                             long clientesCadastrados, List<Venda> vendasRecentes) {}
