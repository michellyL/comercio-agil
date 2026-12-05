package br.com.comercioagil.model;
import jakarta.persistence.*;

@Entity
@Table(name = "fornecedor")
public class Fornecedor extends Pessoa {

    private String cnpj;
    private String tipoFornecimento;
    private String cidade;
    private String uf;

    public String getCnpj() {
        return cnpj;
    }

    public void setCnpj(String cnpj) {
        this.cnpj = cnpj;
    }
    public String getTipoFornecimento() {
        return tipoFornecimento;
    }
    public void setTipoFornecimento(String tipoFornecimento) {
        this.tipoFornecimento = tipoFornecimento;
    }
    public String getCidade() {
        return cidade;
    }
    public void setCidade(String cidade) {
        this.cidade = cidade;
    }
    public String getUf() {
        return uf;
    }
    public void setUf(String uf) {
        this.uf = uf;
    }
}
