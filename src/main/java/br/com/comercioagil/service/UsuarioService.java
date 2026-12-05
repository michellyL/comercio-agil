package br.com.comercioagil.service;
import static br.com.comercioagil.service.Validacao.*;

import br.com.comercioagil.dto.UsuarioRequest;
import br.com.comercioagil.dto.UsuarioResposta;
import br.com.comercioagil.excecao.RegraNegocioException;
import br.com.comercioagil.model.Perfil;
import br.com.comercioagil.model.Usuario;
import br.com.comercioagil.repository.ClienteRepository;
import br.com.comercioagil.repository.MovimentacaoRepository;
import br.com.comercioagil.repository.UsuarioRepository;
import br.com.comercioagil.repository.VendaRepository;
import br.com.comercioagil.seguranca.CriptografiaRSA;
import br.com.comercioagil.seguranca.SenhaHash;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class UsuarioService {

    private final UsuarioRepository repository;
    private final CriptografiaRSA criptografia;
    private final SenhaHash senhaHash;
    private final VendaRepository vendaRepository;
    private final MovimentacaoRepository movimentacaoRepository;
    private final ClienteRepository clienteRepository;

    public UsuarioService(UsuarioRepository repository, CriptografiaRSA criptografia, SenhaHash senhaHash,
                          VendaRepository vendaRepository, MovimentacaoRepository movimentacaoRepository,
                          ClienteRepository clienteRepository) {
        this.repository = repository;
        this.criptografia = criptografia;
        this.senhaHash = senhaHash;
        this.vendaRepository = vendaRepository;
        this.movimentacaoRepository = movimentacaoRepository;
        this.clienteRepository = clienteRepository;
    }

    public List<UsuarioResposta> listar() {
        return repository.findAll().stream().map(this::paraResposta).toList();
    }

    public UsuarioResposta criar(UsuarioRequest dados) {
        exigir(preenchido(dados.nome()), "Informe o nome completo.");
        exigirEmailReal(dados.email(), "E-mail inválido.");
        exigir(repository.findByEmail(dados.email().trim().toLowerCase()).isEmpty(), "Já existe um usuário com esse e-mail.");
        exigir(cpfValido(dados.cpf()), "CPF inválido.");
        exigir(preenchido(dados.senha()) && dados.senha().length() >= 6, "A senha provisória deve ter pelo menos 6 caracteres.");
        exigir(preenchido(dados.perfil()), "Escolha o perfil de acesso.");

        Usuario usuario = new Usuario();
        usuario.setNome(dados.nome().trim());
        usuario.setEmail(dados.email().trim().toLowerCase());
        usuario.setCpfCriptografado(criptografia.criptografar(somenteNumeros(dados.cpf())));
        usuario.setSenhaHash(senhaHash.gerar(dados.senha()));            // só o hash é guardado
        aplicarPerfilEValores(usuario, dados);
        return paraResposta(repository.save(usuario));
    }

    public UsuarioResposta atualizar(Long id, UsuarioRequest dados, Usuario logado) {
        Usuario usuario = buscar(id);
        exigir(preenchido(dados.nome()), "Informe o nome completo.");
        exigirEmailReal(dados.email(), "E-mail inválido.");
        String email = dados.email().trim().toLowerCase();
        exigir(repository.findByEmail(email).map(o -> o.getId().equals(id)).orElse(true), "Já existe outro usuário com esse e-mail.");
        if (preenchido(dados.cpf())) {
            exigir(cpfValido(dados.cpf()), "CPF inválido.");
            usuario.setCpfCriptografado(criptografia.criptografar(somenteNumeros(dados.cpf())));
        }
        if (preenchido(dados.senha())) {
            exigir(dados.senha().length() >= 6, "A nova senha deve ter pelo menos 6 caracteres.");
            usuario.setSenhaHash(senhaHash.gerar(dados.senha()));
        }
        // não deixar a loja sem administrador, nem a pessoa tirar o próprio acesso sem querer
        boolean viraOperador = usuario.isAdministrador() && "OPERADOR".equals(dados.perfil());
        boolean ficaInativo = dados.ativo() != null && !dados.ativo() && usuario.isAtivo();
        if (viraOperador || ficaInativo) {
            exigir(!usuario.getId().equals(logado.getId()), "Você não pode tirar o seu próprio acesso. Peça para outra administradora fazer isso.");
            exigirOutroAdministrador(usuario);
        }
        usuario.setNome(dados.nome().trim());
        usuario.setEmail(email);
        aplicarPerfilEValores(usuario, dados);
        if (dados.ativo() != null) usuario.setAtivo(dados.ativo());
        return paraResposta(repository.save(usuario));
    }

    public UsuarioResposta inativar(Long id, Usuario logado) {
        Usuario usuario = buscar(id);
        exigir(!usuario.getId().equals(logado.getId()), "Você não pode inativar o seu próprio usuário.");
        exigirOutroAdministrador(usuario);
        usuario.inativar();
        return paraResposta(repository.save(usuario));
    }

    public UsuarioResposta ativar(Long id) {
        Usuario usuario = buscar(id);
        usuario.ativar();
        return paraResposta(repository.save(usuario));
    }

    public String excluir(Long id, Usuario logado) {
        Usuario usuario = buscar(id);
        exigir(!usuario.getId().equals(logado.getId()), "Você não pode excluir o seu próprio usuário.");
        exigirOutroAdministrador(usuario);
        boolean temHistorico = vendaRepository.existsByUsuarioId(id) || movimentacaoRepository.existsByUsuarioId(id)
                || clienteRepository.existsByCadastradoPorId(id);
        if (temHistorico) {
            usuario.inativar();
            repository.save(usuario);
            return "Este usuário já tem vendas ou movimentações no sistema, então não pode ser apagado: ele foi INATIVADO e o histórico foi mantido.";
        }
        repository.delete(usuario);
        return "Usuário excluído.";
    }

    private Usuario buscar(Long id) {
        return repository.findById(id).orElseThrow(() -> new RegraNegocioException("Usuário não encontrado."));
    }

    private void exigirOutroAdministrador(Usuario usuario) {
        if (usuario.isAdministrador() && usuario.isAtivo()) {
            exigir(repository.countByPerfilAndAtivoTrue(Perfil.ADMINISTRADOR) > 1, "O sistema precisa ter pelo menos uma administradora ativa.");
        }
    }

    private void aplicarPerfilEValores(Usuario usuario, UsuarioRequest dados) {
        exigir(preenchido(dados.perfil()), "Escolha o perfil de acesso.");
        Perfil perfil;
        try { perfil = Perfil.valueOf(dados.perfil()); } catch (IllegalArgumentException e) { throw new RegraNegocioException("Perfil de acesso inválido."); }
        usuario.setPerfil(perfil);
        if (perfil == Perfil.ADMINISTRADOR) {
            usuario.setMetaMensal(BigDecimal.ZERO);
            usuario.setComissaoPercentual(BigDecimal.ZERO);
            usuario.setSalario(BigDecimal.ZERO);
            return;
        }
        BigDecimal meta = dados.metaMensal() == null ? BigDecimal.ZERO : dados.metaMensal();
        BigDecimal comissao = dados.comissaoPercentual() == null ? BigDecimal.ZERO : dados.comissaoPercentual();
        BigDecimal salario = dados.salario() == null ? BigDecimal.ZERO : dados.salario();
        exigir(meta.signum() >= 0, "A meta mensal não pode ser negativa.");
        exigir(comissao.signum() >= 0 && comissao.compareTo(BigDecimal.valueOf(100)) <= 0, "A comissão deve estar entre 0% e 100%.");
        exigir(salario.signum() >= 0, "O salário não pode ser negativo.");
        usuario.setMetaMensal(meta);
        usuario.setComissaoPercentual(comissao);
        usuario.setSalario(salario);
    }

    private UsuarioResposta paraResposta(Usuario u) {
        return new UsuarioResposta(u.getId(), u.getNome(), u.getEmail(), criptografia.mascarar(u.getCpfCriptografado()),
                u.getPerfil().name(), u.getMetaMensal(), u.getComissaoPercentual(), u.getSalario(), u.isAtivo());
    }
}
