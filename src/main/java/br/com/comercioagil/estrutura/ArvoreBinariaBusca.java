package br.com.comercioagil.estrutura;
import java.util.ArrayList;
import java.util.List;

public class ArvoreBinariaBusca<K extends Comparable<K>, V> {

    private class No {
        K chave;
        V valor;
        No esquerda;
        No direita;

        No(K chave, V valor) {
            this.chave = chave;
            this.valor = valor;
        }
    }

    private No raiz;
    private int tamanho;

    public void inserir(K chave, V valor) {
        raiz = inserir(raiz, chave, valor);
    }

    private No inserir(No atual, K chave, V valor) {
        if (atual == null) {                       // achou o lugar vazio
            tamanho++;
            return new No(chave, valor);
        }
        int comparacao = chave.compareTo(atual.chave);
        if (comparacao < 0) {
            atual.esquerda = inserir(atual.esquerda, chave, valor);   // vai para a esquerda
        } else if (comparacao > 0) {
            atual.direita = inserir(atual.direita, chave, valor);     // vai para a direita
        } else {
            atual.valor = valor;                                      // chave repetida
        }
        return atual;
    }

    public V buscar(K chave) {
        No atual = raiz;
        while (atual != null) {
            int comparacao = chave.compareTo(atual.chave);
            if (comparacao == 0) return atual.valor;
            atual = (comparacao < 0) ? atual.esquerda : atual.direita;
        }
        return null;
    }

    public List<V> emOrdem() {
        List<V> resultado = new ArrayList<>();
        emOrdem(raiz, resultado);
        return resultado;
    }

    private void emOrdem(No no, List<V> resultado) {
        if (no == null) return;
        emOrdem(no.esquerda, resultado);
        resultado.add(no.valor);
        emOrdem(no.direita, resultado);
    }

    public int altura() {
        return altura(raiz);
    }

    private int altura(No no) {
        if (no == null) return 0;
        return 1 + Math.max(altura(no.esquerda), altura(no.direita));
    }

    public int tamanho() { return tamanho; }

    public K chaveDaRaiz() { return raiz == null ? null : raiz.chave; }
}
