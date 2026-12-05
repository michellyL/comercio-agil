package br.com.comercioagil.dto;
import br.com.comercioagil.model.Venda;
import java.math.BigDecimal;
import java.util.List;

public record ResumoVendas(BigDecimal total, int quantidade, BigDecimal ticketMedio, List<Venda> vendas) {}
