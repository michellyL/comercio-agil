package br.com.comercioagil.service;
import br.com.comercioagil.excecao.RegraNegocioException;
import br.com.comercioagil.model.*;
import br.com.comercioagil.repository.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AlertaService {

    private final AlertaRepository alertaRepository;
    private final ProdutoRepository produtoRepository;
    private final DespesaRepository despesaRepository;
    private final BigDecimal limiteDespesa;

    public AlertaService(AlertaRepository alertaRepository, ProdutoRepository produtoRepository,
                         DespesaRepository despesaRepository,
                         @Value("${gestio.despesa.limite}") BigDecimal limiteDespesa) {
        this.alertaRepository = alertaRepository;
        this.produtoRepository = produtoRepository;
        this.despesaRepository = despesaRepository;
        this.limiteDespesa = limiteDespesa;
    }

    public List<Alerta> listar() {
        return alertaRepository.findAllByOrderByDataHoraDesc();
    }

    @Transactional
    public Alerta marcarComoLido(Long id) {
        Alerta alerta = alertaRepository.findById(id)
                .orElseThrow(() -> new RegraNegocioException("Alerta não encontrado."));
        alerta.setLido(true);
        return alertaRepository.save(alerta);
    }

    @Transactional
    public void marcarTodosComoLidos() {
        List<Alerta> todos = alertaRepository.findAll();
        todos.forEach(a -> a.setLido(true));
        alertaRepository.saveAll(todos);
    }

    @Transactional
    public void recalcular() {
        // guarda quais já foram lidos, para o alerta não voltar como "novo" a cada recálculo
        Set<String> jaLidos = new HashSet<>();
        for (Alerta antigo : alertaRepository.findAll()) {
            if (antigo.isLido()) jaLidos.add(antigo.getMensagem());
        }
        alertaRepository.deleteAll();
        List<Alerta> novos = new ArrayList<>();
        novos.addAll(alertasDeReposicao());
        novos.addAll(alertasDeDespesas());
        for (Alerta novo : novos) {
            if (jaLidos.contains(novo.getMensagem())) novo.setLido(true);
        }
        alertaRepository.saveAll(novos);
    }

    private List<Alerta> alertasDeReposicao() {
        List<Alerta> alertas = new ArrayList<>();
        for (Produto p : produtoRepository.findAll()) {
            if (!p.isAtivo() || !p.isEstoqueBaixo()) continue;
            int sugestao = Math.max(p.getEstoqueMinimo() * 2 - p.getEstoqueAtual(), 1);
            alertas.add(new Alerta(TipoAlerta.ESTOQUE,
                    p.getCodigo() + " — " + p.getDescricao() + ": repor estoque",
                    "Regra: estoque_atual ≤ estoque_mínimo. Dados: " + p.getEstoqueAtual() + " ≤ "
                            + p.getEstoqueMinimo() + ". Sugestão = 2 × mínimo − atual = "
                            + (p.getEstoqueMinimo() * 2) + " − " + p.getEstoqueAtual() + " = " + sugestao + " un."));
        }
        return alertas;
    }

    private List<Alerta> alertasDeDespesas() {
        List<Alerta> alertas = new ArrayList<>();
        List<Despesa> despesas = despesaRepository.findAll();
        for (Despesa d : despesas) {
            if (d.getValor().compareTo(limiteDespesa) > 0) {
                alertas.add(new Alerta(TipoAlerta.FINANCEIRO,
                        "Despesa acima do limite: " + d.getDescricao(),
                        "Regra: valor > limite configurado. Dados: R$ " + d.getValor() + " > R$ " + limiteDespesa + "."));
            }
            BigDecimal media = mediaDaCategoria(despesas, d.getCategoria());
            if (media != null && d.getValor().compareTo(media.multiply(new BigDecimal("1.5"))) > 0) {
                alertas.add(new Alerta(TipoAlerta.FINANCEIRO,
                        "Despesa acima da média: " + d.getDescricao(),
                        "Regra: valor > 1,5 × média da categoria. Dados: R$ " + d.getValor() + " > 1,5 × R$ "
                                + media + " (média de " + d.getCategoria() + ")."));
            }
            if (!d.isPaga() && d.getVencimento().isBefore(LocalDate.now())) {
                alertas.add(new Alerta(TipoAlerta.FINANCEIRO,
                        "Despesa vencida: " + d.getDescricao(),
                        "Regra: não paga e vencimento anterior a hoje. Vencimento: " + d.getVencimento() + "."));
            }
        }
        return alertas;
    }

    private BigDecimal mediaDaCategoria(List<Despesa> despesas, String categoria) {
        BigDecimal soma = BigDecimal.ZERO;
        int quantidade = 0;
        for (Despesa d : despesas) {
            if (d.getCategoria().equals(categoria)) {
                soma = soma.add(d.getValor());
                quantidade++;
            }
        }
        if (quantidade < 3) return null;
        return soma.divide(BigDecimal.valueOf(quantidade), 2, RoundingMode.HALF_UP);
    }
}
