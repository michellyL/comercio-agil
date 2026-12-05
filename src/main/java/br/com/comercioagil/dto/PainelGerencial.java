package br.com.comercioagil.dto;
import br.com.comercioagil.model.Produto;
import java.math.BigDecimal;
import java.util.List;

public record PainelGerencial(BigDecimal faturamentoMes, BigDecimal despesasMes, int vendasNoMes,
                              BigDecimal ticketMedio, long clientesNovos,
                              List<ProdutoVendido> maisVendidos, List<Produto> abaixoDoMinimo) {}
