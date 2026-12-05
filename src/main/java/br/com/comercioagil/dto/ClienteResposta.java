package br.com.comercioagil.dto;
import java.time.LocalDateTime;

//O que a tela recebe de um cliente o CPF vai mascarado ***.456.789-**
public record ClienteResposta(Long id, String nome, String email, String telefone, String cpf,
                              boolean ativo, LocalDateTime dataCadastro) {}
