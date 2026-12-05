package br.com.comercioagil.model;

public interface Inativavel {
    boolean isAtivo();

    void setAtivo(boolean ativo);

    default void inativar() {
        setAtivo(false);
    }

    default void ativar() {
        setAtivo(true);
    }
}
