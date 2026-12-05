package br.com.comercioagil.dto;
import java.math.BigDecimal;

public record ProdutoRequest(String descricao, String detalhes, String tamanho, String numeracao, String cor,
                             BigDecimal precoCusto, BigDecimal preco, String unidade,
                             Integer estoqueInicial, Integer estoqueMinimo, Long categoriaId,
                             Boolean ativo) {}
