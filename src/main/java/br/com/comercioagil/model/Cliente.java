package br.com.comercioagil.model;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "cliente")
public class Cliente extends Pessoa {

    @JsonIgnore
    private String cpfCriptografado;

    private LocalDateTime dataCadastro = LocalDateTime.now();

    // Quem cadastrou usado para contar "clientes cadastrados" do operador
    @ManyToOne
    @JsonIgnore
    private Usuario cadastradoPor;

    public String getCpfCriptografado() {
        return cpfCriptografado;
    }
    public void setCpfCriptografado(String cpfCriptografado) {
        this.cpfCriptografado = cpfCriptografado;
    }
    public LocalDateTime getDataCadastro() {
        return dataCadastro;
    }
    public void setDataCadastro(LocalDateTime dataCadastro) {
        this.dataCadastro = dataCadastro;
    }
    public Usuario getCadastradoPor() {
        return cadastradoPor;
    }
    public void setCadastradoPor(Usuario cadastradoPor) {
        this.cadastradoPor = cadastradoPor;
    }
}
