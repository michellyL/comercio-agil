package br.com.comercioagil.service;
import br.com.comercioagil.model.ModeloEmail;
import br.com.comercioagil.model.Produto;
import br.com.comercioagil.repository.ProdutoRepository;
import jakarta.mail.internet.MimeMessage;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

@Service
public class EmailService {

    public record EmailMontado(String html, Map<String, byte[]> imagens) {}

    private static final String[] CORES_FOTO = {"#fbe7a1", "#ffe3ec", "#f9e49b", "#dff0dc", "#f3f1e8"};

    private final JavaMailSender enviador;
    private final ProdutoRepository produtoRepository;
    private final String remetente;
    private final String nomeLoja;
    private final String linkBotao;
    private final Path pastaUploads;

    public EmailService(JavaMailSender enviador, ProdutoRepository produtoRepository,
                        @Value("${gestio.email.remetente}") String remetente,
                        @Value("${gestio.email.nome-loja}") String nomeLoja,
                        @Value("${gestio.email.link-botao:#}") String linkBotao,
                        @Value("${gestio.uploads.pasta:uploads}") String pastaUploads) {
        this.enviador = enviador;
        this.produtoRepository = produtoRepository;
        this.remetente = remetente;
        this.nomeLoja = nomeLoja;
        this.linkBotao = linkBotao;
        this.pastaUploads = Path.of(pastaUploads).toAbsolutePath();
    }

    public EmailMontado montar(ModeloEmail modelo, String assunto, String mensagem, Map<String, String> campos) {
        Map<String, String> valores = new LinkedHashMap<>();
        for (ModeloEmail.Campo c : modelo.getCampos()) {
            String digitado = campos == null ? null : campos.get(c.chave());
            valores.put(c.chave(), digitado != null && !digitado.isBlank() ? digitado.trim() : c.padrao());
        }
        valores.put("mensagem", mensagem != null && !mensagem.isBlank() ? mensagem.trim() : modelo.getMensagemPadrao());

        Map<String, byte[]> imagens = new LinkedHashMap<>();
        imagens.put("logo", lerLogo());

        String corpo = lerTexto(modelo.getArquivo());
        for (Map.Entry<String, String> v : valores.entrySet()) {
            corpo = corpo.replace("{{" + v.getKey() + "}}", HtmlUtils.htmlEscape(v.getValue()).replace("\n", "<br>"));
        }
        corpo = corpo.replace("{{botao}}", botao(valores.get("botao")))
                .replace("{{contagem}}", contagem(valores.get("prazo")))
                .replace("{{produtos}}", produtos(modelo, imagens));

        String pagina = lerTexto("base");
        return new EmailMontado(pagina.replace("{{corpo}}", corpo)
                .replace("{{titulo_email}}", HtmlUtils.htmlEscape(assunto == null || assunto.isBlank() ? modelo.getTitulo() : assunto))
                .replace("{{loja}}", HtmlUtils.htmlEscape(nomeLoja)), imagens);
    }

    public String previa(ModeloEmail modelo, String assunto, String mensagem, Map<String, String> campos) {
        EmailMontado m = montar(modelo, assunto, mensagem, campos);
        String html = m.html();
        for (Map.Entry<String, byte[]> img : m.imagens().entrySet()) {
            html = html.replace("cid:" + img.getKey(), "data:" + tipo(img.getValue()) + ";base64," + Base64.getEncoder().encodeToString(img.getValue()));
        }
        return html;
    }

    private String botao(String texto) {
        if (texto == null || texto.isBlank()) return "";
        return "<table role=\"presentation\" cellspacing=\"0\" cellpadding=\"0\" style=\"margin:18px auto 0\"><tr><td align=\"center\" style=\"background:#f1c94a;border-radius:8px\">"
                + "<a href=\"" + HtmlUtils.htmlEscape(linkBotao) + "\" style=\"display:block;padding:15px 38px;font-family:'Inter',Arial,sans-serif;font-size:15px;font-weight:700;color:#3b3000;text-decoration:none\">"
                + HtmlUtils.htmlEscape(texto) + "</a></td></tr></table>";
    }

    private String contagem(String prazo) {
        if (prazo == null || prazo.isBlank()) return "";
        long d, h, m;
        try {
            Duration falta = Duration.between(LocalDateTime.now(), LocalDateTime.parse(prazo));
            if (falta.isNegative()) falta = Duration.ZERO;
            d = falta.toDays(); h = falta.toHoursPart(); m = falta.toMinutesPart();
        } catch (Exception e) { return ""; }
        String caixa = "<td align=\"center\" width=\"78\" style=\"border:1px solid #5a4528;border-radius:10px;padding:12px 0;font-family:'Inter',Arial,sans-serif\">"
                + "<div style=\"font-size:28px;font-weight:700;color:#f1c94a\">%02d</div><div style=\"font-size:10px;letter-spacing:1px;color:#b9a98a\">%s</div></td>";
        return "<table role=\"presentation\" cellspacing=\"12\" cellpadding=\"0\" style=\"margin-top:12px\"><tr>"
                + String.format(caixa, d, "DIAS") + String.format(caixa, h, "HORAS") + String.format(caixa, m, "MIN") + "</tr></table>";
    }

    /** Cartões de produto (foto + nome + preço) usando os produtos REAIS mais recentes da loja. */
    private String produtos(ModeloEmail modelo, Map<String, byte[]> imagens) {
        int quantidade = modelo == ModeloEmail.PROMOCAO ? 3 : modelo == ModeloEmail.NOVIDADES ? 4 : 0;
        if (quantidade == 0) return "";
        List<Produto> lista = produtoRepository.findAll().stream().filter(Produto::isAtivo)
                .sorted(Comparator.comparing(Produto::getId).reversed()).limit(quantidade).toList();
        if (lista.isEmpty()) return "";
        int porLinha = modelo == ModeloEmail.PROMOCAO ? 3 : 2;
        int altura = 118;
        StringBuilder h = new StringBuilder("<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" style=\"table-layout:fixed\">");
        for (int i = 0; i < lista.size(); i++) {
            if (i % porLinha == 0) h.append("<tr>");
            Produto p = lista.get(i);
            String foto;
            byte[] bytes = lerFoto(p);
            if (bytes != null) {
                String cid = "produto" + p.getId();
                imagens.put(cid, bytes);
                foto = "<img src=\"cid:" + cid + "\" width=\"100%\" height=\"" + altura + "\" alt=\"" + HtmlUtils.htmlEscape(p.getDescricao()) + "\" style=\"display:block;width:100%;height:" + altura + "px;object-fit:cover;border:0\">";
            } else {
                foto = "<div style=\"height:" + altura + "px;line-height:" + altura + "px;background:" + CORES_FOTO[i % CORES_FOTO.length]
                        + ";text-align:center;font-size:10px;font-weight:600;letter-spacing:1px;color:#00000044\">FOTO</div>";
            }
            String preco = "R$ " + String.format("%,.2f", p.getPreco()).replace(",", "X").replace(".", ",").replace("X", ".");
            h.append("<td valign=\"top\" style=\"padding:0 ").append(i % porLinha == porLinha - 1 ? "0" : "6px").append(" 12px ").append(i % porLinha == 0 ? "0" : "6px").append("\">")
                    .append("<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" style=\"border:1px solid #eee8d2;border-radius:10px;border-collapse:separate;overflow:hidden;background:#fff\"><tr><td>")
                    .append(foto).append("</td></tr><tr><td style=\"padding:10px 12px 12px;font-family:'Inter',Arial,sans-serif\">")
                    .append("<div style=\"font-size:13px;font-weight:600;color:#34322b\">").append(HtmlUtils.htmlEscape(p.getDescricao())).append("</div>")
                    .append("<div style=\"font-size:15px;font-weight:700;color:#d6003b;margin-top:3px\">").append(preco).append("</div>")
                    .append("</td></tr></table></td>");
            if (i % porLinha == porLinha - 1 || i == lista.size() - 1) h.append("</tr>");
        }
        return h.append("</table>").toString();
    }


    public void enviar(String destino, String assunto, EmailMontado email) throws Exception {
        MimeMessage mensagem = enviador.createMimeMessage();
        MimeMessageHelper ajuda = new MimeMessageHelper(mensagem, true, "UTF-8");   // true = aceita imagens embutidas
        ajuda.setFrom(remetente, nomeLoja);
        ajuda.setTo(destino);
        ajuda.setSubject(assunto);
        ajuda.setText(email.html(), true);   // true = o texto é HTML
        for (Map.Entry<String, byte[]> img : email.imagens().entrySet()) {
            ajuda.addInline(img.getKey(), new org.springframework.core.io.ByteArrayResource(img.getValue()), tipo(img.getValue()));
        }
        enviador.send(mensagem);
    }

    @org.springframework.beans.factory.annotation.Value("${spring.mail.username:}")
    private String usuarioSmtp;
    @org.springframework.beans.factory.annotation.Value("${spring.mail.password:}")
    private String senhaSmtp;

    public boolean estaConfigurado() {
        return usuarioSmtp != null && !usuarioSmtp.isBlank() && !usuarioSmtp.contains("SEU_EMAIL")
                && senhaSmtp != null && !senhaSmtp.isBlank() && !senhaSmtp.contains("SUA_SENHA");
    }


    public static String explicarErro(Throwable erro) {
        Throwable raiz = erro;
        while (raiz.getCause() != null && raiz.getCause() != raiz) raiz = raiz.getCause();
        String tecnico = erro.getClass().getSimpleName() + ": " + (raiz.getMessage() == null ? erro.getMessage() : raiz.getMessage());
        String texto = String.valueOf(erro.getMessage()) + " " + raiz.getMessage();
        String dica;
        if (erro instanceof jakarta.mail.AuthenticationFailedException || texto.contains("535") || texto.contains("Username and Password not accepted")) {
            dica = "O servidor de e-mail recusou o login. Em application.properties confira spring.mail.username e spring.mail.password. "
                    + "No Gmail é preciso ativar a verificação em duas etapas e usar uma \"senha de app\" (não a senha normal).";
        } else if (texto.contains("SEU_EMAIL") || texto.contains("SUA_SENHA")) {
            dica = "O e-mail da loja ainda não foi configurado. Troque SEU_EMAIL@gmail.com e SUA_SENHA_DE_APP em application.properties.";
        } else if (raiz instanceof java.net.UnknownHostException || raiz instanceof java.net.ConnectException || raiz instanceof java.net.SocketTimeoutException) {
            dica = "Não foi possível conectar ao servidor de e-mail (smtp.gmail.com:587). Verifique a internet, firewall ou antivírus.";
        } else if (texto.contains("Invalid Addresses") || texto.contains("550") || texto.contains("553")) {
            dica = "O endereço de destino foi recusado (e-mail inexistente ou inválido).";
        } else {
            dica = "Erro ao enviar o e-mail.";
        }
        return dica + " [Detalhe técnico: " + tecnico + "]";
    }


    private String lerTexto(String nome) {
        try {
            return new String(new ClassPathResource("email/" + nome + ".html").getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new IllegalStateException("Não foi possível ler o modelo de e-mail: " + nome, e);
        }
    }

    private byte[] lerLogo() {
        try {
            return new ClassPathResource("email/logo.png").getInputStream().readAllBytes();
        } catch (IOException e) {
            throw new IllegalStateException("Logo do e-mail não encontrada (resources/email/logo.png)", e);
        }
    }

    private byte[] lerFoto(Produto p) {
        if (p.getImagem() == null || p.getImagem().isBlank()) return null;
        try {
            Path arquivo = pastaUploads.resolve("produtos").resolve(Path.of(p.getImagem()).getFileName());
            return Files.exists(arquivo) ? Files.readAllBytes(arquivo) : null;
        } catch (IOException e) { return null; }
    }

    private static String tipo(byte[] b) {
        if (b.length > 3 && (b[0] & 0xFF) == 0x89 && b[1] == 'P') return "image/png";
        if (b.length > 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8) return "image/jpeg";
        if (b.length > 11 && b[8] == 'W' && b[9] == 'E') return "image/webp";
        return "image/png";
    }
}
