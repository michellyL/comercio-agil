package br.com.comercioagil.controller;

import br.com.comercioagil.dto.*;
import br.com.comercioagil.model.*;
import br.com.comercioagil.service.EstoqueService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/estoque")
public class EstoqueController {

    private final EstoqueService service;

    public EstoqueController(EstoqueService service) {
        this.service = service;
    }

    @GetMapping("/historico")
    public List<MovimentacaoEstoque> historico() { return service.historico(); }

    @PostMapping("/entrada")
    public MovimentacaoEstoque entrada(@RequestBody EntradaRequest dados, @RequestAttribute("usuarioLogado") Usuario usuario) {
        return service.registrarEntrada(dados, usuario);
    }

    @PostMapping("/ajuste")
    public MovimentacaoEstoque ajuste(@RequestBody AjusteRequest dados, @RequestAttribute("usuarioLogado") Usuario usuario) {
        return service.ajustar(dados, usuario);
    }
}
