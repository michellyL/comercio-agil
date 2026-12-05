package br.com.comercioagil.controller;
import br.com.comercioagil.model.Categoria;
import br.com.comercioagil.service.CategoriaService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaController {

    private final CategoriaService service;

    public CategoriaController(CategoriaService service) {
        this.service = service;
    }

    @GetMapping
    public List<Categoria> listar() { return service.listar(); }

    @PostMapping
    public Categoria criar(@RequestBody Categoria categoria) { return service.criar(categoria); }

    @PutMapping("/{id}/inativar")
    public Categoria inativar(@PathVariable Long id) { return service.inativar(id); }
}
