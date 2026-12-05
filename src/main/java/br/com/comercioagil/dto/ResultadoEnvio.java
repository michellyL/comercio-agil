package br.com.comercioagil.dto;
import java.util.List;

public record ResultadoEnvio(int totalClientes, int enviados, int falhas, List<String> erros) {}
