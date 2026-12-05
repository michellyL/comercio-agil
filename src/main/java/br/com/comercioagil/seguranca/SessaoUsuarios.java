package br.com.comercioagil.seguranca;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class SessaoUsuarios {

    private final Map<String, Long> sessoes = new HashMap<>();

    public String iniciar(Long usuarioId) {
        String token = UUID.randomUUID().toString();
        sessoes.put(token, usuarioId);
        return token;
    }

    public Long buscarUsuarioId(String token) {
        return sessoes.get(token);
    }

    public void encerrar(String token) {
        sessoes.remove(token);
    }
}
