package br.com.comercioagil.service;
import static br.com.comercioagil.service.Validacao.*;

import br.com.comercioagil.dto.NovidadeRequest;
import br.com.comercioagil.dto.ResultadoEnvio;
import br.com.comercioagil.model.Cliente;
import br.com.comercioagil.model.Novidade;
import br.com.comercioagil.repository.ClienteRepository;
import br.com.comercioagil.repository.NovidadeRepository;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import org.springframework.stereotype.Service;

@Service
public class NovidadeService {

    private final ClienteRepository clienteRepository;
    private final NovidadeRepository novidadeRepository;
    private final EmailService emailService;

    public NovidadeService(ClienteRepository clienteRepository, NovidadeRepository novidadeRepository,
                           EmailService emailService) {
        this.clienteRepository = clienteRepository;
        this.novidadeRepository = novidadeRepository;
        this.emailService = emailService;
    }

    public List<Novidade> historico() {
        return novidadeRepository.findAllByOrderByDataEnvioDesc();
    }

    /** Pré-visualização: devolve o HTML do e-mail (igual ao que será enviado) sem enviar nada. */
    public String previa(NovidadeRequest dados) {
        exigir(dados.modelo() != null, "Escolha um modelo.");
        return emailService.previa(dados.modelo(), dados.assunto(), dados.mensagem(), dados.campos());
    }

    public ResultadoEnvio enviar(NovidadeRequest dados) {
        exigir(dados.modelo() != null, "Escolha um modelo.");
        exigir(preenchido(dados.assunto()), "Informe o assunto do e-mail.");

        exigir(emailService.estaConfigurado(), "O e-mail da loja ainda não foi configurado, por isso nada foi enviado. "
                + "Abra src/main/resources/application.properties e troque SEU_EMAIL@gmail.com (spring.mail.username e gestio.email.remetente) "
                + "e SUA_SENHA_DE_APP (spring.mail.password) pelo Gmail da loja e pela senha de app de 16 letras. Depois reinicie o back-end.");

        EmailService.EmailMontado email = emailService.montar(dados.modelo(), dados.assunto(), dados.mensagem(), dados.campos());

        // ESTRUTURA DE DADOS: fila (FIFO). Quem foi cadastrado primeiro recebe primeiro.
        Queue<Cliente> filaDeEnvio = new ArrayDeque<>(clienteRepository.findByAtivoTrue());
        int total = filaDeEnvio.size();
        exigir(total > 0, "Não há clientes ativos cadastrados para receber o e-mail.");

        int enviados = 0;
        List<String> erros = new ArrayList<>();
        while (!filaDeEnvio.isEmpty()) {
            Cliente cliente = filaDeEnvio.poll();   // tira o primeiro da fila
            try {
                emailService.enviar(cliente.getEmail(), dados.assunto(), email);
                enviados++;
            } catch (Exception e) {
                // um e-mail com problema não impede os outros, mas o motivo é guardado para mostrar na tela
                erros.add(cliente.getNome() + " <" + cliente.getEmail() + ">: " + EmailService.explicarErro(e));
                e.printStackTrace();   // também aparece no console do IntelliJ
            }
        }

        Novidade registro = new Novidade();
        registro.setModelo(dados.modelo());
        registro.setAssunto(dados.assunto());
        registro.setMensagem(dados.mensagem() == null ? "" : dados.mensagem());
        registro.setTotalEnviados(enviados);
        registro.setTotalFalhas(erros.size());
        novidadeRepository.save(registro);
        return new ResultadoEnvio(total, enviados, erros.size(), erros);
    }
}
