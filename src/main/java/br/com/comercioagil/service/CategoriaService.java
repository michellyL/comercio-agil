package br.com.comercioagil.service;

import static br.com.comercioagil.service.Validacao.exigir;
import static br.com.comercioagil.service.Validacao.preenchido;

import br.com.comercioagil.excecao.RegraNegocioException;
import br.com.comercioagil.model.Categoria;
import br.com.comercioagil.repository.CategoriaRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class CategoriaService {

    private final CategoriaRepository repository;

    public CategoriaService(CategoriaRepository repository) {
        this.repository = repository;
    }

    public List<Categoria> listar() {
        return repository.findAll();
    }

    public Categoria criar(Categoria categoria) {
        exigir(preenchido(categoria.getNome()), "Informe o nome da categoria.");
        exigir(repository.findByNome(categoria.getNome()).isEmpty(), "Já existe uma categoria com esse nome.");
        categoria.setId(null);
        categoria.setAtivo(true);
        return repository.save(categoria);
    }

    public Categoria buscar(Long id) {
        return repository.findById(id).orElseThrow(() -> new RegraNegocioException("Categoria não encontrada."));
    }

    public Categoria inativar(Long id) {
        Categoria categoria = buscar(id);
        categoria.inativar();
        return repository.save(categoria);
    }
}
