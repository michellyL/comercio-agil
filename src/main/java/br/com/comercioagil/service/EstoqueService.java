package br.com.comercioagil.service;
import static br.com.comercioagil.service.Validacao.*;

import br.com.comercioagil.dto.AjusteRequest;
import br.com.comercioagil.dto.EntradaRequest;
import br.com.comercioagil.model.*;
import br.com.comercioagil.repository.MovimentacaoRepository;
import br.com.comercioagil.repository.ProdutoRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


@Service
public class EstoqueService {

    private final ProdutoRepository produtoRepository;
    private final MovimentacaoRepository movimentacaoRepository;
    private final AlertaService alertaService;

    public EstoqueService(ProdutoRepository produtoRepository, MovimentacaoRepository movimentacaoRepository,
                          AlertaService alertaService) {
        this.produtoRepository = produtoRepository;
        this.movimentacaoRepository = movimentacaoRepository;
        this.alertaService = alertaService;
    }

    public List<MovimentacaoEstoque> historico() {
        return movimentacaoRepository.findAllByOrderByDataHoraDesc();
    }

    @Transactional
    public MovimentacaoEstoque registrarEntrada(EntradaRequest dados, Usuario usuario) {
        exigir(dados.produtoId() != null, "Selecione um item.");
        exigir(dados.quantidade() > 0, "A quantidade deve ser maior que zero.");
        Produto produto = produtoRepository.findById(dados.produtoId()).orElseThrow();
        produto.adicionarEstoque(dados.quantidade());
        produtoRepository.save(produto);
        String origem = preenchido(dados.observacao()) ? "Compra • " + dados.observacao() : "Compra";
        MovimentacaoEstoque mov = movimentacaoRepository.save(
                new MovimentacaoEstoque(produto, TipoMovimentacao.ENTRADA, dados.quantidade(), origem, usuario));
        alertaService.recalcular();
        return mov;
    }

    @Transactional
    public MovimentacaoEstoque ajustar(AjusteRequest dados, Usuario usuario) {
        exigir(dados.produtoId() != null, "Selecione um item.");
        exigir(dados.saldoContado() >= 0, "O saldo contado não pode ser negativo.");
        exigir(preenchido(dados.motivo()), "Informe o motivo do ajuste.");
        Produto produto = produtoRepository.findById(dados.produtoId()).orElseThrow();
        int diferenca = dados.saldoContado() - produto.getEstoqueAtual();
        exigir(diferenca != 0, "O saldo contado é igual ao saldo do sistema. Nada a ajustar.");
        produto.setEstoqueAtual(dados.saldoContado());
        produtoRepository.save(produto);
        MovimentacaoEstoque mov = movimentacaoRepository.save(
                new MovimentacaoEstoque(produto, TipoMovimentacao.AJUSTE, diferenca, dados.motivo(), usuario));
        alertaService.recalcular();
        return mov;
    }

    public void devolverPorCancelamento(Produto produto, int quantidade, Long vendaId, Usuario usuario) {
        produto.adicionarEstoque(quantidade);
        produtoRepository.save(produto);
        movimentacaoRepository.save(
                new MovimentacaoEstoque(produto, TipoMovimentacao.ENTRADA, quantidade, "Estorno • venda #" + vendaId + " cancelada", usuario));
    }

    public void baixarPorVenda(Produto produto, int quantidade, Long vendaId, Usuario usuario) {
        produto.baixarEstoque(quantidade);   // lança erro se o estoque for insuficiente
        produtoRepository.save(produto);
        movimentacaoRepository.save(
                new MovimentacaoEstoque(produto, TipoMovimentacao.VENDA, -quantidade, "Venda #" + vendaId, usuario));
    }
}
