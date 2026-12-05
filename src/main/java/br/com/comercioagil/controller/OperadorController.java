package br.com.comercioagil.controller;

import br.com.comercioagil.dto.ResumoOperador;
import br.com.comercioagil.model.Usuario;
import br.com.comercioagil.service.OperadorService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/operador")
public class OperadorController {

    private final OperadorService service;

    public OperadorController(OperadorService service) {
        this.service = service;
    }

    @GetMapping("/resumo")
    public ResumoOperador resumo(@RequestAttribute("usuarioLogado") Usuario usuario) {
        return service.resumo(usuario);
    }
}
