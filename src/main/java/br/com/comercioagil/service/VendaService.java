package br.com.comercioagil.service;
import static br.com.comercioagil.service.Validacao.exigir;

import br.com.comercioagil.dto.ItemVendaRequest;
import br.com.comercioagil.dto.VendaRequest;
import br.com.comercioagil.excecao.RegraNegocioException;
import br.com.comercioagil.model.*;
import br.com.comercioagil.repository.ClienteRepository;
import br.com.comercioagil.repository.ProdutoRepository;
import br.com.comercioagil.repository.VendaRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VendaService {

    private final VendaRepository vendaRepository;
    private final ProdutoRepository produtoRepository;
    private final ClienteRepository clienteRepository;
    private final EstoqueService estoqueService;
    private final AlertaService alertaService;

    public VendaService(VendaRepository vendaRepository, ProdutoRepository produtoRepository,
                        ClienteRepository clienteRepository, EstoqueService estoqueService, AlertaService alertaService) {
        this.vendaRepository = vendaRepository;
        this.produtoRepository = produtoRepository;
        this.clienteRepository = clienteRepository;
        this.estoqueService = estoqueService;
        this.alertaService = alertaService;
    }

    public List<Venda> listar() {
        return vendaRepository.findAll().stream()
                .sorted((a, b) -> b.getDataHora().compareTo(a.getDataHora())).toList();
    }

    @Transactional
    public Venda registrar(VendaRequest dados, Usuario operador) {
        exigir(dados.itens() != null && !dados.itens().isEmpty(), "A venda precisa ter ao menos um item.");
        exigir(dados.formaPagamento() != null, "Escolha a forma de pagamento.");

        Venda venda = new Venda();
        venda.setUsuario(operador);
        venda.setFormaPagamento(FormaPagamento.valueOf(dados.formaPagamento()));
        if (dados.clienteId() != null) {   // sem cliente = consumidor final
            venda.setCliente(clienteRepository.findById(dados.clienteId())
                    .orElseThrow(() -> new RegraNegocioException("Cliente não encontrado.")));
        }

        // 1) monta os itens
        for (ItemVendaRequest pedido : dados.itens()) {
            exigir(pedido.quantidade() > 0, "A quantidade de cada item deve ser maior que zero.");
            Produto produto = produtoRepository.findById(pedido.produtoId())
                    .orElseThrow(() -> new RegraNegocioException("Produto não encontrado."));
            exigir(produto.isAtivo(), "O produto " + produto.getCodigo() + " está inativo.");
            venda.adicionarItem(new ItemVenda(venda, produto, pedido.quantidade()));
        }
        java.math.BigDecimal desconto = dados.desconto() == null ? java.math.BigDecimal.ZERO : dados.desconto();
        exigir(desconto.signum() >= 0, "O desconto não pode ser negativo.");
        exigir(desconto.compareTo(venda.getSubtotal()) <= 0, "O desconto não pode ser maior que o subtotal da venda.");
        venda.setDesconto(desconto);
        venda.calcularTotal();
        Venda salva = vendaRepository.save(venda);

        // 2) baixa o estoque (se faltar estoque, lança erro e desfaz tudo)
        for (ItemVenda item : salva.getItens()) {
            estoqueService.baixarPorVenda(item.getProduto(), item.getQuantidade(), salva.getId(), operador);
        }
        alertaService.recalcular();
        return salva;
    }

    @Transactional
    public Venda cancelar(Long id, Usuario usuario) {
        Venda venda = vendaRepository.findById(id).orElseThrow(() -> new RegraNegocioException("Venda não encontrada."));
        exigir(venda.getStatus() == StatusVenda.CONCLUIDA, "Essa venda já foi cancelada.");
        venda.setStatus(StatusVenda.CANCELADA);
        for (ItemVenda item : venda.getItens()) {   // devolve os itens ao estoque
            estoqueService.devolverPorCancelamento(item.getProduto(), item.getQuantidade(), venda.getId(), usuario);
        }
        alertaService.recalcular();
        return vendaRepository.save(venda);
    }
}
