package br.com.comercioagil.controller;

import br.com.comercioagil.dto.*;
import br.com.comercioagil.model.Produto;
import br.com.comercioagil.service.ProdutoService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/produtos")
public class ProdutoController {

    private final ProdutoService service;

    public ProdutoController(ProdutoService service) {
        this.service = service;
    }

    @GetMapping
    public List<Produto> listar() { return service.listar(); }

    @GetMapping("/{id}")
    public Produto buscar(@PathVariable Long id) { return service.buscar(id); }

    /** Busca na árvore pelo código. Ex.: GET /api/produtos/codigo/CAMS001 */
    @GetMapping("/codigo/{codigo}")
    public Produto buscarPorCodigo(@PathVariable String codigo) { return service.buscarPorCodigo(codigo); }

    /** Mostra como está a árvore (tamanho, altura, raiz). */
    @GetMapping("/arvore")
    public InfoArvore arvore() { return service.infoDaArvore(); }

    @PostMapping
    public Produto criar(@RequestBody ProdutoRequest dados) { return service.criar(dados); }

    @PutMapping("/{id}")
    public Produto atualizar(@PathVariable Long id, @RequestBody ProdutoRequest dados) {
        return service.atualizar(id, dados);
    }

    /** Upload da foto: multipart/form-data com o campo "arquivo". */
    @PostMapping(value = "/{id}/imagem", consumes = "multipart/form-data")
    public Produto imagem(@PathVariable Long id, @RequestParam("arquivo") org.springframework.web.multipart.MultipartFile arquivo) {
        return service.salvarImagem(id, arquivo);
    }

    @DeleteMapping("/{id}")
    public java.util.Map<String, String> excluir(@PathVariable Long id) { return java.util.Map.of("mensagem", service.excluir(id)); }

    @PutMapping("/{id}/inativar")
    public Produto inativar(@PathVariable Long id) { return service.inativar(id); }
}
