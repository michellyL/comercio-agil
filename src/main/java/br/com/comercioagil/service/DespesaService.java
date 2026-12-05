package br.com.comercioagil.service;
import static br.com.comercioagil.service.Validacao.*;

import br.com.comercioagil.excecao.RegraNegocioException;
import br.com.comercioagil.model.Despesa;
import br.com.comercioagil.repository.DespesaRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class DespesaService {

    private final DespesaRepository repository;
    private final AlertaService alertaService;

    public DespesaService(DespesaRepository repository, AlertaService alertaService) {
        this.repository = repository;
        this.alertaService = alertaService;
    }

    public List<Despesa> listar() {
        return repository.findAllByOrderByVencimentoDesc();
    }

    public Despesa buscar(Long id) {
        return repository.findById(id).orElseThrow(() -> new RegraNegocioException("Despesa não encontrada."));
    }

    public Despesa criar(Despesa despesa) {
        validar(despesa);
        despesa.setId(null);
        Despesa salva = repository.save(despesa);
        alertaService.recalcular();
        return salva;
    }

    public Despesa atualizar(Long id, Despesa dados) {
        validar(dados);
        Despesa despesa = buscar(id);
        despesa.setDescricao(dados.getDescricao());
        despesa.setCategoria(dados.getCategoria());
        despesa.setValor(dados.getValor());
        despesa.setVencimento(dados.getVencimento());
        despesa.setRecorrente(dados.isRecorrente());
        Despesa salva = repository.save(despesa);
        alertaService.recalcular();
        return salva;
    }

    public void excluir(Long id) {
        repository.delete(buscar(id));
        alertaService.recalcular();
    }


    public Despesa darBaixa(Long id) {
        Despesa despesa = buscar(id);
        despesa.setPaga(true);
        Despesa salva = repository.save(despesa);
        alertaService.recalcular();
        return salva;
    }

    private void validar(Despesa d) {
        exigir(preenchido(d.getDescricao()), "Informe a descrição da despesa.");
        exigir(preenchido(d.getCategoria()), "Informe a categoria.");
        exigir(d.getValor() != null && d.getValor().compareTo(BigDecimal.ZERO) > 0, "O valor deve ser maior que zero.");
        exigir(d.getVencimento() != null, "Informe a data de vencimento.");
    }
}
