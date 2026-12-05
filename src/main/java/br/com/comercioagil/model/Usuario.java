package br.com.comercioagil.model;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "usuario", uniqueConstraints = @UniqueConstraint(columnNames = "email"))
public class Usuario extends Pessoa {

    @JsonIgnore
    private String cpfCriptografado;

    @JsonIgnore
    @Column(nullable = false)
    private String senhaHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Perfil perfil;

    private BigDecimal metaMensal = BigDecimal.ZERO;
    private BigDecimal comissaoPercentual = BigDecimal.ZERO;

    private BigDecimal salario = BigDecimal.ZERO;

    public String getCpfCriptografado() { return cpfCriptografado; }
    public void setCpfCriptografado(String cpfCriptografado) {
        this.cpfCriptografado = cpfCriptografado;
    }
    public String getSenhaHash() { return senhaHash; }
    public void setSenhaHash(String senhaHash) {
        this.senhaHash = senhaHash;
    }
    public Perfil getPerfil() { return perfil; }
    public void setPerfil(Perfil perfil) {
        this.perfil = perfil;
    }
    public BigDecimal getMetaMensal() { return metaMensal; }
    public void setMetaMensal(BigDecimal metaMensal) {
        this.metaMensal = metaMensal;
    }
    public BigDecimal getComissaoPercentual() { return comissaoPercentual; }
    public void setComissaoPercentual(BigDecimal comissaoPercentual) {
        this.comissaoPercentual = comissaoPercentual;
    }

    public BigDecimal getSalario() { return salario; }
    public void setSalario(BigDecimal salario) {
        this.salario = salario;
    }

    public boolean isAdministrador() { return perfil == Perfil.ADMINISTRADOR; }
}
