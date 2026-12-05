package br.com.comercioagil.dto;

public record LoginResponse(String token, Long id, String nome, String perfil) {}
