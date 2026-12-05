package br.com.comercioagil.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "movimentacao_estoque")
public class MovimentacaoEstoque {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Produto produto;

    @Enumerated(EnumType.STRING)
    private TipoMovimentacao tipo;

    private int quantidade;

    private int saldoApos;

    private String origem;

    @ManyToOne
    private Usuario usuario;

    private LocalDateTime dataHora = LocalDateTime.now();

    public MovimentacaoEstoque() {}

    public MovimentacaoEstoque(Produto produto, TipoMovimentacao tipo, int quantidade, String origem, Usuario usuario) {
        this.produto = produto;
        this.tipo = tipo;
        this.quantidade = quantidade;
        this.saldoApos = produto.getEstoqueAtual();
        this.origem = origem;
        this.usuario = usuario;
    }

    public Long getId() { return id; }
    public Produto getProduto() { return produto; }
    public TipoMovimentacao getTipo() { return tipo; }
    public int getQuantidade() { return quantidade; }
    public int getSaldoApos() { return saldoApos; }
    public String getOrigem() { return origem; }
    public Usuario getUsuario() { return usuario; }
    public LocalDateTime getDataHora() { return dataHora; }
}
