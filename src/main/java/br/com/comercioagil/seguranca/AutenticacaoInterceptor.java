package br.com.comercioagil.seguranca;
import br.com.comercioagil.model.Usuario;
import br.com.comercioagil.repository.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.List;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class AutenticacaoInterceptor implements HandlerInterceptor {

    private static final List<String> ROTAS_DE_GESTAO = List.of(
            "/api/despesas", "/api/relatorios", "/api/novidades", "/api/alertas", "/api/usuarios");

    private final SessaoUsuarios sessoes;
    private final UsuarioRepository usuarioRepository;

    public AutenticacaoInterceptor(SessaoUsuarios sessoes, UsuarioRepository usuarioRepository) {
        this.sessoes = sessoes;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if (request.getMethod().equals("OPTIONS")) return true;   // pré-verificação do navegador (CORS)

        String caminho = request.getRequestURI();
        if (caminho.equals("/api/auth/login")) return true;       // login é livre

        Long usuarioId = sessoes.buscarUsuarioId(request.getHeader("X-Token"));
        Usuario usuario = (usuarioId == null) ? null : usuarioRepository.findById(usuarioId).orElse(null);

        if (usuario == null || !usuario.isAtivo()) {
            erro(response, 401, "Faça login para continuar.");
            return false;
        }

        boolean rotaDeGestao = ROTAS_DE_GESTAO.stream().anyMatch(caminho::startsWith);
        boolean exclusao = request.getMethod().equals("DELETE");   // excluir cadastros: só administrador
        if ((rotaDeGestao || exclusao) && !usuario.isAdministrador()) {
            erro(response, 403, "Área exclusiva para administradores.");
            return false;
        }

        request.setAttribute("usuarioLogado", usuario);           // os controllers pegam daqui
        return true;
    }

    private void erro(HttpServletResponse response, int status, String mensagem) throws Exception {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"mensagem\":\"" + mensagem + "\",\"status\":" + status + "}");
    }
}
