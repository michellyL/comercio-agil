package br.com.comercioagil.controller;

import br.com.comercioagil.dto.*;
import br.com.comercioagil.model.Usuario;
import br.com.comercioagil.service.UsuarioService;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService service;

    public UsuarioController(UsuarioService service) {
        this.service = service;
    }

    @GetMapping
    public List<UsuarioResposta> listar() { return service.listar(); }

    @PostMapping
    public UsuarioResposta criar(@RequestBody UsuarioRequest dados) { return service.criar(dados); }

    @PutMapping("/{id}")
    public UsuarioResposta atualizar(@PathVariable Long id, @RequestBody UsuarioRequest dados,
                                     @RequestAttribute("usuarioLogado") Usuario logado) {
        return service.atualizar(id, dados, logado);
    }

    @PutMapping("/{id}/inativar")
    public UsuarioResposta inativar(@PathVariable Long id, @RequestAttribute("usuarioLogado") Usuario logado) {
        return service.inativar(id, logado);
    }

    @PutMapping("/{id}/ativar")
    public UsuarioResposta ativar(@PathVariable Long id) { return service.ativar(id); }

    @DeleteMapping("/{id}")
    public Map<String, String> excluir(@PathVariable Long id, @RequestAttribute("usuarioLogado") Usuario logado) {
        return Map.of("mensagem", service.excluir(id, logado));
    }
}
