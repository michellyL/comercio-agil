package br.com.comercioagil.dto;
import java.math.BigDecimal;

public record UsuarioResposta(Long id, String nome, String email, String cpf, String perfil,
                              BigDecimal metaMensal, BigDecimal comissaoPercentual, BigDecimal salario, boolean ativo) {}
