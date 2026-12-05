package br.com.comercioagil.service;
import static br.com.comercioagil.service.Validacao.exigir;

import br.com.comercioagil.dto.LoginRequest;
import br.com.comercioagil.dto.LoginResponse;
import br.com.comercioagil.model.Usuario;
import br.com.comercioagil.repository.UsuarioRepository;
import br.com.comercioagil.seguranca.SenhaHash;
import br.com.comercioagil.seguranca.SessaoUsuarios;
import org.springframework.stereotype.Service;

@Service
public class AutenticacaoService {

    private final UsuarioRepository usuarioRepository;
    private final SenhaHash senhaHash;
    private final SessaoUsuarios sessoes;

    public AutenticacaoService(UsuarioRepository usuarioRepository, SenhaHash senhaHash, SessaoUsuarios sessoes) {
        this.usuarioRepository = usuarioRepository;
        this.senhaHash = senhaHash;
        this.sessoes = sessoes;
    }

    public LoginResponse entrar(LoginRequest dados) {
        exigir(Validacao.preenchido(dados.email()) && Validacao.preenchido(dados.senha()), "Informe e-mail e senha.");
        Usuario usuario = usuarioRepository.findByEmail(dados.email().trim().toLowerCase()).orElse(null);
        // A mesma mensagem para "e-mail errado" e "senha errada" (não revela qual dos dois falhou)
        exigir(usuario != null && usuario.isAtivo() && senhaHash.conferir(dados.senha(), usuario.getSenhaHash()),
                "E-mail ou senha incorretos.");
        String token = sessoes.iniciar(usuario.getId());
        return new LoginResponse(token, usuario.getId(), usuario.getNome(), usuario.getPerfil().name());
    }

    public void sair(String token) {
        sessoes.encerrar(token);
    }
}
