package br.com.comercioagil.dto;

import java.math.BigDecimal;

//Uma linha do relatório de Classificação ABC.
public record ItemABC(String codigo, String descricao, BigDecimal valorVendido, double percentual,
                      double percentualAcumulado, String classe, String justificativa) {}
