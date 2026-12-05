package br.com.comercioagil.model;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "novidade")
public class Novidade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private ModeloEmail modelo;

    private String assunto;

    @Column(length = 2000)
    private String mensagem;

    private int totalEnviados;
    private int totalFalhas;
    private LocalDateTime dataEnvio = LocalDateTime.now();

    public Long getId() { return id; }
    public ModeloEmail getModelo() { return modelo; }
    public void setModelo(ModeloEmail modelo) { this.modelo = modelo; }
    public String getAssunto() { return assunto; }
    public void setAssunto(String assunto) { this.assunto = assunto; }
    public String getMensagem() { return mensagem; }
    public void setMensagem(String mensagem) { this.mensagem = mensagem; }
    public int getTotalEnviados() { return totalEnviados; }
    public void setTotalEnviados(int totalEnviados) { this.totalEnviados = totalEnviados; }
    public int getTotalFalhas() { return totalFalhas; }
    public void setTotalFalhas(int totalFalhas) { this.totalFalhas = totalFalhas; }
    public LocalDateTime getDataEnvio() { return dataEnvio; }
}
