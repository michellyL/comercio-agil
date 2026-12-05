package br.com.comercioagil.controller;

import br.com.comercioagil.dto.VendaRequest;
import br.com.comercioagil.model.*;
import br.com.comercioagil.service.VendaService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/vendas")
public class VendaController {

    private final VendaService service;

    public VendaController(VendaService service) {
        this.service = service;
    }

    @GetMapping
    public List<Venda> listar() { return service.listar(); }

    @PostMapping
    public Venda registrar(@RequestBody VendaRequest dados, @RequestAttribute("usuarioLogado") Usuario usuario) {
        return service.registrar(dados, usuario);
    }

    @PutMapping("/{id}/cancelar")
    public Venda cancelar(@PathVariable Long id, @RequestAttribute("usuarioLogado") Usuario usuario) {
        return service.cancelar(id, usuario);
    }
}
