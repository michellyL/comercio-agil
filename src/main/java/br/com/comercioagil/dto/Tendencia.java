package br.com.comercioagil.dto;
import java.math.BigDecimal;


public record Tendencia(String codigo, String descricao, int semana1, int semana2, int semana3,
                        double mediaMovel, int estoqueAtual, double diasDeEstoque, boolean riscoDeRuptura,
                        String justificativa) {}
