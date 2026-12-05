package br.com.comercioagil.service;
import br.com.comercioagil.dto.ResumoOperador;
import br.com.comercioagil.model.StatusVenda;
import br.com.comercioagil.model.Usuario;
import br.com.comercioagil.model.Venda;
import br.com.comercioagil.repository.ClienteRepository;
import br.com.comercioagil.repository.VendaRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class OperadorService {

    private final VendaRepository vendaRepository;
    private final ClienteRepository clienteRepository;

    public OperadorService(VendaRepository vendaRepository, ClienteRepository clienteRepository) {
        this.vendaRepository = vendaRepository;
        this.clienteRepository = clienteRepository;
    }

    public ResumoOperador resumo(Usuario usuario) {
        LocalDate hoje = LocalDate.now();
        LocalDate primeiroDia = hoje.withDayOfMonth(1);

        List<Venda> vendas = vendaRepository.findByUsuarioIdAndDataHoraBetweenOrderByDataHoraDesc(
                usuario.getId(), primeiroDia.atStartOfDay(), hoje.plusDays(1).atStartOfDay())
                .stream().filter(v -> v.getStatus() == StatusVenda.CONCLUIDA).toList();

        BigDecimal vendido = BigDecimal.ZERO;
        for (Venda v : vendas) vendido = vendido.add(v.getTotal());

        BigDecimal meta = usuario.getMetaMensal();
        BigDecimal falta = meta.subtract(vendido).max(BigDecimal.ZERO);
        double percentual = meta.signum() == 0 ? 0 : Math.min(100, vendido.doubleValue() * 100 / meta.doubleValue());
        BigDecimal comissao = vendido.multiply(usuario.getComissaoPercentual())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        int diasRestantes = hoje.lengthOfMonth() - hoje.getDayOfMonth();
        long clientes = clienteRepository.countByCadastradoPorIdAndDataCadastroAfter(usuario.getId(), primeiroDia.atStartOfDay());

        return new ResumoOperador(usuario.getNome(), meta, vendido, falta, Math.round(percentual * 10) / 10.0,
                meta.signum() > 0 && vendido.compareTo(meta) >= 0, diasRestantes, usuario.getComissaoPercentual(),
                comissao, vendas.size(), clientes, vendas.stream().limit(5).toList());
    }
}
