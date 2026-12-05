package br.com.comercioagil.dto;
import java.math.BigDecimal;
import java.util.List;

public record VendaRequest(Long clienteId, String formaPagamento, BigDecimal desconto, List<ItemVendaRequest> itens) {}
