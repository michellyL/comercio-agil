package br.com.comercioagil.controller;

import br.com.comercioagil.model.Despesa;
import br.com.comercioagil.service.DespesaService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/despesas")
public class DespesaController {

    private final DespesaService service;

    public DespesaController(DespesaService service) {
        this.service = service;
    }

    @GetMapping
    public List<Despesa> listar() { return service.listar(); }

    @GetMapping("/{id}")
    public Despesa buscar(@PathVariable Long id) { return service.buscar(id); }

    @PostMapping
    public Despesa criar(@RequestBody Despesa despesa) { return service.criar(despesa); }

    @PutMapping("/{id}")
    public Despesa atualizar(@PathVariable Long id, @RequestBody Despesa despesa) { return service.atualizar(id, despesa); }

    @DeleteMapping("/{id}")
    public java.util.Map<String, String> excluir(@PathVariable Long id) { service.excluir(id); return java.util.Map.of("mensagem", "Despesa excluída."); }

    @PutMapping("/{id}/baixa")
    public Despesa darBaixa(@PathVariable Long id) { return service.darBaixa(id); }
}
