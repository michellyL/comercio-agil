package br.com.comercioagil.model;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "despesa")
public class Despesa {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String descricao;

    @Column(nullable = false)
    private String categoria;

    @Column(nullable = false)
    private BigDecimal valor;

    @Column(nullable = false)
    private LocalDate vencimento;

    private boolean paga;
    private boolean recorrente;

    public String getSituacao() {
        if (paga) return "Paga";
        return vencimento.isBefore(LocalDate.now()) ? "Vencida" : "A vencer";
    }

    public Long getId() {
        return id;
    }
    public void setId(Long id) {
        this.id = id;
    }
    public String getDescricao() {
        return descricao;
    }
    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }
    public String getCategoria() {
        return categoria;
    }
    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }
    public BigDecimal getValor() {
        return valor;
    }
    public void setValor(BigDecimal valor) {
        this.valor = valor;
    }
    public LocalDate getVencimento() {
        return vencimento;
    }
    public void setVencimento(LocalDate vencimento) {
        this.vencimento = vencimento;
    }
    public boolean isPaga() {
        return paga;
    }
    public void setPaga(boolean paga) {
        this.paga = paga;
    }
    public boolean isRecorrente() {
        return recorrente;
    }
    public void setRecorrente(boolean recorrente) {
        this.recorrente = recorrente;
    }
}
