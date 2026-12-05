package br.com.comercioagil.model;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.util.List;

@JsonFormat(shape = JsonFormat.Shape.OBJECT)
public enum ModeloEmail {
    PROMOCAO("Promoção", "promocao", "em toda a coleção de verão",
            new Campo("chamada", "Texto de chamada", "PROMOÇÃO DE FIM DE MÊS", "texto"),
            new Campo("destaque", "Desconto em destaque", "30% OFF", "texto"),
            new Campo("botao", "Texto do botão", "Aproveitar agora", "texto"),
            new Campo("nota", "Observação (letra pequena)", "Válido até 30/11 ou enquanto durarem os estoques.", "texto"),
            new Campo("frete", "Rodapé do conteúdo", "Frete grátis em compras acima de R$ 199.", "texto")),
    BLACK_FRIDAY("Black Friday", "black-friday", "Acesso antecipado a partir das 8h, na quinta-feira.",
            new Campo("chamada", "Chamada no topo", "SÓ POR 3 DIAS", "texto"),
            new Campo("selo", "Selo de desconto", "até 50% OFF", "texto"),
            new Campo("botao", "Texto do botão", "Ver as ofertas", "texto"),
            new Campo("prazo", "Termina em (contagem regressiva)", "", "datetime"),
            new Campo("faixa", "Título da faixa clara", "Clientes cadastrados começam 1 hora antes", "texto")),
    NOVIDADES("Novidades no catálogo", "novidades", "Peças leves, cores de verão e muitos lançamentos para renovar o seu guarda-roupa.",
            new Campo("titulo", "Título", "Chegou a nova coleção", "texto"),
            new Campo("botao", "Texto do botão", "Ver todos os lançamentos", "texto")),
    CUPOM("Cupom exclusivo", "cupom", "Use o cupom abaixo na sua próxima compra.",
            new Campo("chamada", "Chamada", "EXCLUSIVO PARA VOCÊ", "texto"),
            new Campo("titulo", "Título", "Um presente para quem já faz parte da loja", "texto"),
            new Campo("destaque", "Desconto em destaque", "10% OFF", "texto"),
            new Campo("cupom", "Código do cupom", "COMERCIO10", "texto"),
            new Campo("nota", "Validade (letra pequena)", "Válido por 7 dias • Compras acima de R$ 100", "texto"),
            new Campo("botao", "Texto do botão", "Usar meu cupom", "texto")),
    AVISO("Aviso", "aviso", "Hoje é feriado e a nossa loja ficará fechada. Voltamos a atender normalmente amanhã. Obrigada pela compreensão!",
            new Campo("titulo", "Título do aviso", "Não abriremos hoje", "texto"),
            new Campo("faixa", "Faixa amarela", "Voltamos amanhã, às 8h", "texto")),
    HORARIO("Horário de funcionamento", "horario", "Confira os nossos horários de atendimento.",
            new Campo("chamada", "Chamada", "HORÁRIO DE FUNCIONAMENTO", "texto"),
            new Campo("titulo", "Título", "Estamos esperando você", "texto"),
            new Campo("semana", "Segunda a sexta", "8h às 17h", "texto"),
            new Campo("sabado", "Sábado", "8h às 12h", "texto"),
            new Campo("domingo", "Domingo e feriados", "Fechado", "texto"),
            new Campo("endereco", "Endereço", "Rua das Flores, 123 • Setor Central • Goiânia – GO", "texto"));

    /** Um campo editável do modelo. tipo: "texto" ou "datetime". */
    public record Campo(String chave, String rotulo, String padrao, String tipo) {}

    private final String titulo;
    private final String arquivo;
    private final String mensagemPadrao;
    private final List<Campo> campos;

    ModeloEmail(String titulo, String arquivo, String mensagemPadrao, Campo... campos) {
        this.titulo = titulo;
        this.arquivo = arquivo;
        this.mensagemPadrao = mensagemPadrao;
        this.campos = List.of(campos);
    }

    public String getChave() { return name(); }
    public String getTitulo() { return titulo; }
    public String getArquivo() { return arquivo; }
    public String getMensagemPadrao() { return mensagemPadrao; }
    public List<Campo> getCampos() { return campos; }
}
