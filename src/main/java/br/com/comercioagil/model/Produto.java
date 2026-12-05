package br.com.comercioagil.model;
import br.com.comercioagil.excecao.RegraNegocioException;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "produto")
public class Produto implements Inativavel, Comparable<Produto> {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String codigo;

    @Column(nullable = false)
    private String descricao;

    private String tamanho;
    private String cor;

    @Column(nullable = false)
    private BigDecimal preco;

    private int estoqueAtual;
    private int estoqueMinimo;

    @ManyToOne(optional = false)
    private Categoria categoria;

    private boolean ativo = true;

    private BigDecimal precoCusto;
    private String numeracao;
    private String unidade = "UN";
    @Column(length = 1000)
    private String detalhes;
    private String imagem;

    public void baixarEstoque(int quantidade) {
        if (quantidade > estoqueAtual) {
            throw new RegraNegocioException("Estoque insuficiente para " + codigo + ": disponível "
                    + estoqueAtual + " un, pedido " + quantidade + " un.");
        }
        estoqueAtual -= quantidade;
    }

    public void adicionarEstoque(int quantidade) {
        estoqueAtual += quantidade;
    }

    public boolean isEstoqueBaixo() {
        return estoqueAtual <= estoqueMinimo;
    }

    @Override
    public int compareTo(Produto outro) {
        return this.codigo.compareTo(outro.codigo);
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public String getTamanho() { return tamanho; }
    public void setTamanho(String tamanho) { this.tamanho = tamanho; }
    public String getCor() { return cor; }
    public void setCor(String cor) { this.cor = cor; }
    public BigDecimal getPreco() { return preco; }
    public void setPreco(BigDecimal preco) { this.preco = preco; }
    public int getEstoqueAtual() { return estoqueAtual; }
    public void setEstoqueAtual(int estoqueAtual) { this.estoqueAtual = estoqueAtual; }
    public int getEstoqueMinimo() { return estoqueMinimo; }
    public void setEstoqueMinimo(int estoqueMinimo) { this.estoqueMinimo = estoqueMinimo; }
    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }
    @Override public boolean isAtivo() { return ativo; }
    @Override public void setAtivo(boolean ativo) { this.ativo = ativo; }

    public BigDecimal getPrecoCusto() { return precoCusto; }
    public void setPrecoCusto(BigDecimal precoCusto) { this.precoCusto = precoCusto; }
    public String getNumeracao() { return numeracao; }
    public void setNumeracao(String numeracao) { this.numeracao = numeracao; }
    public String getUnidade() { return unidade; }
    public void setUnidade(String unidade) { this.unidade = unidade; }
    public String getDetalhes() { return detalhes; }
    public void setDetalhes(String detalhes) { this.detalhes = detalhes; }
    public String getImagem() { return imagem; }
    public void setImagem(String imagem) { this.imagem = imagem; }

    @Transient
    public Double getMargem() {
        if (precoCusto == null || preco == null || preco.signum() == 0) return null;
        return preco.subtract(precoCusto).multiply(new BigDecimal("100")).divide(preco, 1, java.math.RoundingMode.HALF_UP).doubleValue();
    }
}
