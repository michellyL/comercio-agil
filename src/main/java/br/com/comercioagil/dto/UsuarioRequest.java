package br.com.comercioagil.dto;
import java.math.BigDecimal;

public record UsuarioRequest(String nome, String email, String cpf, String senha, String perfil,
                             BigDecimal metaMensal, BigDecimal comissaoPercentual, BigDecimal salario, Boolean ativo) {}
