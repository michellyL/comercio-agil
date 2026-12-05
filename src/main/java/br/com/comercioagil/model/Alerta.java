package br.com.comercioagil.model;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "alerta")
public class Alerta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private TipoAlerta tipo;

    private String mensagem;

    @Column(length = 500)
    private String justificativa;

    private LocalDateTime dataHora = LocalDateTime.now();

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean lido = false;

    public Alerta() {}

    public Alerta(TipoAlerta tipo, String mensagem, String justificativa) {
        this.tipo = tipo;
        this.mensagem = mensagem;
        this.justificativa = justificativa;
    }

    public Long getId() {
        return id;
    }
    public TipoAlerta getTipo() {
        return tipo;
    }
    public String getMensagem() {
        return mensagem;
    }
    public String getJustificativa() {
        return justificativa;
    }
    public LocalDateTime getDataHora() {
        return dataHora;
    }
    public boolean isLido() {
        return lido;
    }
    public void setLido(boolean lido) {
        this.lido = lido;
    }
}
