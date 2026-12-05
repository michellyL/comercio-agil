package br.com.comercioagil.dto;
import br.com.comercioagil.model.ModeloEmail;
import java.util.Map;

public record NovidadeRequest(ModeloEmail modelo, String assunto, String mensagem, Map<String, String> campos) {}
