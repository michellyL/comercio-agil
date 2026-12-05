package br.com.comercioagil.model;

import jakarta.persistence.*;

@Entity
@Table(name = "categoria")
public class Categoria implements Inativavel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String nome;

    private boolean ativo = true;

    public Long getId() {
        return id;
    }
    public void setId(Long id) {
        this.id = id;
    }
    public String getNome() {
        return nome;
    }
    public void setNome(String nome) {
        this.nome = nome;
    }
    @Override public boolean isAtivo() {
        return ativo;
    }
    @Override public void setAtivo(boolean ativo) {
        this.ativo = ativo;
    }
}
