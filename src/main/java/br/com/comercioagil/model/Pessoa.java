package br.com.comercioagil.model;
import jakarta.persistence.*;

@MappedSuperclass
public abstract class Pessoa implements Inativavel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @Column(nullable = false)
    private String email;

    private String telefone;

    private boolean ativo = true;

    public Long getId() { return id; }
    public void setId(Long id) {
        this.id = id;
    }
    public String getNome() { return nome; }
    public void setNome(String nome) {
        this.nome = nome;
    }
    public String getEmail() { return email; }
    public void setEmail(String email) {
        this.email = email;
    }
    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }
    @Override public boolean isAtivo() { return ativo; }
    @Override public void setAtivo(boolean ativo) {
        this.ativo = ativo;
    }
}
