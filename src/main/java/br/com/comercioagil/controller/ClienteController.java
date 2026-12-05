package br.com.comercioagil.controller;

import br.com.comercioagil.dto.*;
import br.com.comercioagil.model.Usuario;
import br.com.comercioagil.service.ClienteService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteService service;

    public ClienteController(ClienteService service) {
        this.service = service;
    }

    @GetMapping
    public List<ClienteResposta> listar() { return service.listar(); }

    @GetMapping("/{id}")
    public ClienteResposta buscar(@PathVariable Long id) { return service.buscar(id); }

    @PostMapping
    public ClienteResposta criar(@RequestBody ClienteRequest dados, @RequestAttribute("usuarioLogado") Usuario usuario) {
        return service.criar(dados, usuario);
    }

    @PutMapping("/{id}")
    public ClienteResposta atualizar(@PathVariable Long id, @RequestBody ClienteRequest dados) {
        return service.atualizar(id, dados);
    }

    @DeleteMapping("/{id}")
    public java.util.Map<String, String> excluir(@PathVariable Long id) { return java.util.Map.of("mensagem", service.excluir(id)); }

    @PutMapping("/{id}/inativar")
    public ClienteResposta inativar(@PathVariable Long id) { return service.inativar(id); }

    @PutMapping("/{id}/ativar")
    public ClienteResposta ativar(@PathVariable Long id) { return service.ativar(id); }
}
