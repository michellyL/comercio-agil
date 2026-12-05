package br.com.comercioagil.controller;

import br.com.comercioagil.model.Fornecedor;
import br.com.comercioagil.service.FornecedorService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/fornecedores")
public class FornecedorController {

    private final FornecedorService service;

    public FornecedorController(FornecedorService service) {
        this.service = service;
    }

    @GetMapping
    public List<Fornecedor> listar() { return service.listar(); }

    @GetMapping("/{id}")
    public Fornecedor buscar(@PathVariable Long id) { return service.buscar(id); }

    @PostMapping
    public Fornecedor criar(@RequestBody Fornecedor fornecedor) { return service.criar(fornecedor); }

    @PutMapping("/{id}")
    public Fornecedor atualizar(@PathVariable Long id, @RequestBody Fornecedor fornecedor) {
        return service.atualizar(id, fornecedor);
    }

    @DeleteMapping("/{id}")
    public java.util.Map<String, String> excluir(@PathVariable Long id) { service.excluir(id); return java.util.Map.of("mensagem", "Fornecedor excluído."); }

    @PutMapping("/{id}/inativar")
    public Fornecedor inativar(@PathVariable Long id) { return service.inativar(id); }
}
