package br.com.comercioagil.service;
import static br.com.comercioagil.service.Validacao.*;

import br.com.comercioagil.excecao.RegraNegocioException;
import br.com.comercioagil.model.Fornecedor;
import br.com.comercioagil.repository.FornecedorRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class FornecedorService {

    private final FornecedorRepository repository;

    public FornecedorService(FornecedorRepository repository) {
        this.repository = repository;
    }

    public List<Fornecedor> listar() {
        return repository.findAll();
    }

    public Fornecedor buscar(Long id) {
        return repository.findById(id).orElseThrow(() -> new RegraNegocioException("Fornecedor não encontrado."));
    }

    public Fornecedor criar(Fornecedor fornecedor) {
        validar(fornecedor);
        fornecedor.setId(null);
        fornecedor.setAtivo(true);
        return repository.save(fornecedor);
    }

    public Fornecedor atualizar(Long id, Fornecedor dados) {
        validar(dados);
        Fornecedor fornecedor = buscar(id);
        fornecedor.setNome(dados.getNome());
        fornecedor.setEmail(dados.getEmail());
        fornecedor.setTelefone(dados.getTelefone());
        fornecedor.setCnpj(dados.getCnpj());
        fornecedor.setTipoFornecimento(dados.getTipoFornecimento());
        fornecedor.setCidade(dados.getCidade());
        fornecedor.setUf(dados.getUf());
        return repository.save(fornecedor);
    }

    public Fornecedor inativar(Long id) {
        Fornecedor fornecedor = buscar(id);
        fornecedor.inativar();
        return repository.save(fornecedor);
    }

    public void excluir(Long id) {
        repository.delete(buscar(id));
    }

    private void validar(Fornecedor f) {
        exigir(preenchido(f.getNome()), "Informe o nome do fornecedor.");
        exigirEmailReal(f.getEmail(), "E-mail inválido.");
        exigir(telefoneValido(f.getTelefone()), "Telefone inválido. Use DDD + número.");
        exigir(!preenchido(f.getCnpj()) || cnpjValido(f.getCnpj()), "CNPJ inválido. Confira os números digitados.");
        exigir(preenchido(f.getTipoFornecimento()), "Informe o tipo de fornecimento.");
    }
}
