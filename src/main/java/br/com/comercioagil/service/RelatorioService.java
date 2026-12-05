package br.com.comercioagil.service;
import br.com.comercioagil.dto.*;
import br.com.comercioagil.model.*;
import br.com.comercioagil.repository.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.stereotype.Service;

@Service
public class RelatorioService {

    private final VendaRepository vendaRepository;
    private final DespesaRepository despesaRepository;
    private final ProdutoRepository produtoRepository;
    private final ClienteRepository clienteRepository;

    public RelatorioService(VendaRepository vendaRepository, DespesaRepository despesaRepository,
                            ProdutoRepository produtoRepository, ClienteRepository clienteRepository) {
        this.vendaRepository = vendaRepository;
        this.despesaRepository = despesaRepository;
        this.produtoRepository = produtoRepository;
        this.clienteRepository = clienteRepository;
    }

    public PainelGerencial painel() {
        LocalDate hoje = LocalDate.now();
        LocalDate primeiroDia = hoje.withDayOfMonth(1);
        ResumoVendas vendas = vendasDoPeriodo(primeiroDia, hoje);

        BigDecimal despesas = BigDecimal.ZERO;
        for (Despesa d : despesaRepository.findByVencimentoBetween(primeiroDia, hoje.withDayOfMonth(hoje.lengthOfMonth()))) {
            despesas = despesas.add(d.getValor());
        }

        List<Produto> abaixoDoMinimo = produtoRepository.findAll().stream()
                .filter(p -> p.isAtivo() && p.isEstoqueBaixo()).toList();

        long clientesNovos = clienteRepository.countByDataCadastroAfter(primeiroDia.atStartOfDay());
        return new PainelGerencial(vendas.total(), despesas, vendas.quantidade(), vendas.ticketMedio(),
                clientesNovos, maisVendidos(vendas.vendas()), abaixoDoMinimo);
    }

    private List<ProdutoVendido> maisVendidos(List<Venda> vendas) {
        Map<String, Integer> unidades = new HashMap<>();
        Map<String, String> nomes = new HashMap<>();
        for (Venda v : vendas) {
            for (ItemVenda item : v.getItens()) {
                String codigo = item.getProduto().getCodigo();
                unidades.merge(codigo, item.getQuantidade(), Integer::sum);
                nomes.put(codigo, item.getProduto().getDescricao());
            }
        }
        return unidades.entrySet().stream()
                .sorted((a, b) -> b.getValue() - a.getValue())
                .limit(5)
                .map(e -> new ProdutoVendido(e.getKey(), nomes.get(e.getKey()), e.getValue()))
                .toList();
    }

    public ResumoVendas vendasDoPeriodo(LocalDate inicio, LocalDate fim) {
        LocalDateTime de = inicio.atStartOfDay();
        LocalDateTime ate = fim.plusDays(1).atStartOfDay();
        List<Venda> todas = vendaRepository.findByDataHoraBetweenOrderByDataHoraDesc(de, ate);
        List<Venda> concluidas = todas.stream().filter(v -> v.getStatus() == StatusVenda.CONCLUIDA).toList();

        BigDecimal total = BigDecimal.ZERO;
        for (Venda v : concluidas) total = total.add(v.getTotal());
        BigDecimal ticket = concluidas.isEmpty() ? BigDecimal.ZERO
                : total.divide(BigDecimal.valueOf(concluidas.size()), 2, RoundingMode.HALF_UP);
        return new ResumoVendas(total, concluidas.size(), ticket, todas);
    }

    public LucroRelatorio lucro(LocalDate inicio, LocalDate fim) {
        BigDecimal receitaBruta = BigDecimal.ZERO, descontos = BigDecimal.ZERO, custoTotal = BigDecimal.ZERO;
        Map<String, int[]> unidades = new HashMap<>();
        Map<String, BigDecimal[]> valores = new HashMap<>();   // [receita, custo]
        Map<String, String> nomes = new HashMap<>();
        Set<String> semCusto = new HashSet<>();

        for (Venda v : vendasDoPeriodo(inicio, fim).vendas()) {
            if (v.getStatus() != StatusVenda.CONCLUIDA) continue;
            descontos = descontos.add(v.getDesconto() == null ? BigDecimal.ZERO : v.getDesconto());
            for (ItemVenda item : v.getItens()) {
                Produto p = item.getProduto();
                BigDecimal custoUnit = p.getPrecoCusto() == null ? BigDecimal.ZERO : p.getPrecoCusto();
                if (p.getPrecoCusto() == null || p.getPrecoCusto().signum() == 0) semCusto.add(p.getCodigo());
                BigDecimal receita = item.getSubtotal();
                BigDecimal custo = custoUnit.multiply(BigDecimal.valueOf(item.getQuantidade()));
                receitaBruta = receitaBruta.add(receita);
                custoTotal = custoTotal.add(custo);
                unidades.computeIfAbsent(p.getCodigo(), k -> new int[1])[0] += item.getQuantidade();
                BigDecimal[] acc = valores.computeIfAbsent(p.getCodigo(), k -> new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO});
                acc[0] = acc[0].add(receita);
                acc[1] = acc[1].add(custo);
                nomes.put(p.getCodigo(), p.getDescricao());
            }
        }

        BigDecimal despesas = BigDecimal.ZERO;
        for (Despesa d : despesaRepository.findByVencimentoBetween(inicio, fim)) despesas = despesas.add(d.getValor());

        BigDecimal receitaLiquida = receitaBruta.subtract(descontos);
        BigDecimal lucroBruto = receitaLiquida.subtract(custoTotal);
        BigDecimal lucroLiquido = lucroBruto.subtract(despesas);

        List<LucroProduto> produtos = new ArrayList<>();
        for (String codigo : valores.keySet()) {
            BigDecimal receita = valores.get(codigo)[0], custo = valores.get(codigo)[1];
            BigDecimal lucro = receita.subtract(custo);
            produtos.add(new LucroProduto(codigo, nomes.get(codigo), unidades.get(codigo)[0], receita, custo, lucro,
                    percentual(lucro, receita)));
        }
        produtos.sort((a, b) -> b.lucro().compareTo(a.lucro()));

        return new LucroRelatorio(receitaBruta, descontos, receitaLiquida, custoTotal, lucroBruto,
                percentual(lucroBruto, receitaLiquida), despesas, lucroLiquido, percentual(lucroLiquido, receitaLiquida),
                semCusto.size(), produtos);
    }

    private double percentual(BigDecimal parte, BigDecimal total) {
        if (total.signum() == 0) return 0;
        return arredondar(parte.doubleValue() * 100 / total.doubleValue());
    }

    public List<ItemABC> classificacaoABC(LocalDate inicio, LocalDate fim) {
        Map<String, BigDecimal> valorPorProduto = new HashMap<>();
        Map<String, String> nomes = new HashMap<>();
        BigDecimal totalGeral = BigDecimal.ZERO;

        for (Venda v : vendasDoPeriodo(inicio, fim).vendas()) {
            if (v.getStatus() != StatusVenda.CONCLUIDA) continue;
            for (ItemVenda item : v.getItens()) {
                String codigo = item.getProduto().getCodigo();
                valorPorProduto.merge(codigo, item.getSubtotal(), BigDecimal::add);
                nomes.put(codigo, item.getProduto().getDescricao());
                totalGeral = totalGeral.add(item.getSubtotal());
            }
        }

        List<Map.Entry<String, BigDecimal>> ordenado = new ArrayList<>(valorPorProduto.entrySet());
        ordenado.sort((a, b) -> b.getValue().compareTo(a.getValue()));

        List<ItemABC> resultado = new ArrayList<>();
        double acumulado = 0;
        for (Map.Entry<String, BigDecimal> e : ordenado) {
            double percentual = e.getValue().doubleValue() * 100 / totalGeral.doubleValue();
            double acumuladoAntes = acumulado;
            acumulado += percentual;
            // Quem começa antes de 80% ainda faz parte da classe A (o item que "cruza" os 80% entra nela)
            String classe = acumuladoAntes < 80 ? "A" : (acumuladoAntes < 95 ? "B" : "C");
            String justificativa = String.format(Locale.US,
                    "Regra ABC: %.1f%% do valor vendido; acumulado %.1f%% → classe %s (A até 80%%, B até 95%%, C acima).",
                    percentual, acumulado, classe);
            resultado.add(new ItemABC(e.getKey(), nomes.get(e.getKey()), e.getValue(),
                    arredondar(percentual), arredondar(acumulado), classe, justificativa));
        }
        return resultado;
    }

    public List<Tendencia> tendencias() {
        LocalDate hoje = LocalDate.now();
        List<Venda> vendas = vendaRepository.findByDataHoraBetweenOrderByDataHoraDesc(
                hoje.minusDays(20).atStartOfDay(), hoje.plusDays(1).atStartOfDay());

        List<Tendencia> resultado = new ArrayList<>();
        for (Produto p : produtoRepository.findAll()) {
            if (!p.isAtivo()) continue;
            int[] semanas = new int[3];   // semanas[0] = semana mais antiga, semanas[2] = a atual
            for (Venda v : vendas) {
                if (v.getStatus() != StatusVenda.CONCLUIDA) continue;
                long diasAtras = java.time.temporal.ChronoUnit.DAYS.between(v.getDataHora().toLocalDate(), hoje);
                int indice = 2 - (int) (diasAtras / 7);
                if (indice < 0 || indice > 2) continue;
                for (ItemVenda item : v.getItens()) {
                    if (item.getProduto().getId().equals(p.getId())) semanas[indice] += item.getQuantidade();
                }
            }
            double media = (semanas[0] + semanas[1] + semanas[2]) / 3.0;
            double dias = media == 0 ? 999 : p.getEstoqueAtual() / (media / 7.0);
            boolean risco = media > 0 && dias < 7;
            String justificativa = String.format(Locale.US,
                    "Média móvel = (%d + %d + %d) / 3 = %.1f un/semana. Estoque %d un ÷ %.2f un/dia = %s dias. %s",
                    semanas[0], semanas[1], semanas[2], media, p.getEstoqueAtual(), media / 7.0,
                    media == 0 ? "sem vendas" : String.format(Locale.US, "%.1f", dias),
                    risco ? "Risco de ruptura (menos de 7 dias)." : "Sem risco no curto prazo.");
            resultado.add(new Tendencia(p.getCodigo(), p.getDescricao(), semanas[0], semanas[1], semanas[2],
                    arredondar(media), p.getEstoqueAtual(), arredondar(dias), risco, justificativa));
        }
        resultado.sort((a, b) -> Boolean.compare(b.riscoDeRuptura(), a.riscoDeRuptura()));
        return resultado;
    }

    private double arredondar(double valor) {
        return Math.round(valor * 10) / 10.0;
    }
}
