package br.com.comercioagil.service;

import static br.com.comercioagil.service.Validacao.*;

import br.com.comercioagil.dto.ClienteRequest;
import br.com.comercioagil.dto.ClienteResposta;
import br.com.comercioagil.excecao.RegraNegocioException;
import br.com.comercioagil.model.Cliente;
import br.com.comercioagil.model.Usuario;
import br.com.comercioagil.repository.ClienteRepository;
import br.com.comercioagil.repository.VendaRepository;
import br.com.comercioagil.seguranca.CriptografiaRSA;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ClienteService {

    private final ClienteRepository repository;
    private final CriptografiaRSA criptografia;
    private final VendaRepository vendaRepository;

    public ClienteService(ClienteRepository repository, CriptografiaRSA criptografia, VendaRepository vendaRepository) {
        this.repository = repository;
        this.criptografia = criptografia;
        this.vendaRepository = vendaRepository;
    }

    public List<ClienteResposta> listar() {
        List<ClienteResposta> lista = new ArrayList<>();
        for (Cliente c : repository.findAll()) {
            lista.add(paraResposta(c));
        }
        return lista;
    }

    public ClienteResposta buscar(Long id) {
        return paraResposta(buscarEntidade(id));
    }

    public ClienteResposta criar(ClienteRequest dados, Usuario quemCadastrou) {
        validar(dados, null);
        Cliente cliente = new Cliente();
        cliente.setCadastradoPor(quemCadastrou);
        preencher(cliente, dados);
        return paraResposta(repository.save(cliente));
    }

    public ClienteResposta atualizar(Long id, ClienteRequest dados) {
        validar(dados, id);
        Cliente cliente = buscarEntidade(id);
        preencher(cliente, dados);
        return paraResposta(repository.save(cliente));
    }

    public ClienteResposta inativar(Long id) {
        Cliente cliente = buscarEntidade(id);
        cliente.inativar();
        return paraResposta(repository.save(cliente));
    }

    public ClienteResposta ativar(Long id) {
        Cliente cliente = buscarEntidade(id);
        cliente.ativar();
        return paraResposta(repository.save(cliente));
    }


    private Cliente buscarEntidade(Long id) {
        return repository.findById(id).orElseThrow(() -> new RegraNegocioException("Cliente não encontrado."));
    }

    public String excluir(Long id) {
        Cliente cliente = buscarEntidade(id);
        if (vendaRepository.existsByClienteId(id)) {
            cliente.inativar();
            repository.save(cliente);
            return "Este cliente tem vendas registradas, então foi INATIVADO (o histórico de vendas foi mantido).";
        }
        repository.delete(cliente);
        return "Cliente excluído.";
    }

    private void validar(ClienteRequest dados, Long idAtual) {
        exigir(preenchido(dados.nome()) && dados.nome().trim().length() >= 3 && dados.nome().matches("^[\\p{L} .'-]+$"),
                "Informe o nome completo (apenas letras).");
        exigirEmailReal(dados.email(), "E-mail inválido (ele é obrigatório para receber as novidades).");
        exigir(telefoneValido(dados.telefone()), "Telefone inválido. Use DDD + número, ex.: (62) 99999-1234.");
        boolean temCpf = preenchido(dados.cpf());            // o CPF é opcional: só confere se foi preenchido
        if (temCpf) exigir(cpfValido(dados.cpf()), "CPF inválido. Confira os números digitados.");
        String email = dados.email().trim().toLowerCase();
        String cpfCifrado = temCpf ? criptografia.criptografar(somenteNumeros(dados.cpf())) : null;
        for (Cliente outro : repository.findAll()) {
            if (idAtual != null && outro.getId().equals(idAtual)) continue;
            exigir(!email.equalsIgnoreCase(outro.getEmail()), "Já existe um cliente com esse e-mail.");
            if (cpfCifrado != null) exigir(!cpfCifrado.equals(outro.getCpfCriptografado()), "Já existe um cliente com esse CPF.");
        }
    }

    private void preencher(Cliente cliente, ClienteRequest dados) {
        cliente.setNome(dados.nome().trim());
        cliente.setEmail(dados.email().trim().toLowerCase());
        cliente.setTelefone(dados.telefone().trim());
        if (preenchido(dados.cpf())) {                       // CPF em branco = continua como estava
            cliente.setCpfCriptografado(criptografia.criptografar(somenteNumeros(dados.cpf())));  // CPF protegido
        }
    }

    private ClienteResposta paraResposta(Cliente c) {
        return new ClienteResposta(c.getId(), c.getNome(), c.getEmail(), c.getTelefone(),
                c.getCpfCriptografado() == null ? null : criptografia.mascarar(c.getCpfCriptografado()), c.isAtivo(), c.getDataCadastro());
    }
}
