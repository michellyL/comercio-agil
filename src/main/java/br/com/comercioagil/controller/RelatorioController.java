package br.com.comercioagil.controller;

import br.com.comercioagil.dto.*;
import br.com.comercioagil.service.RelatorioService;
import java.time.LocalDate;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/relatorios")
public class RelatorioController {

    private final RelatorioService service;

    public RelatorioController(RelatorioService service) {
        this.service = service;
    }

    @GetMapping("/painel")
    public PainelGerencial painel() { return service.painel(); }

    /** Ex.: /api/relatorios/vendas?inicio=2026-11-01&fim=2026-11-30 */
    @GetMapping("/vendas")
    public ResumoVendas vendas(@RequestParam String inicio, @RequestParam String fim) {
        return service.vendasDoPeriodo(LocalDate.parse(inicio), LocalDate.parse(fim));
    }

    /** Ex.: /api/relatorios/lucro?inicio=2026-11-01&fim=2026-11-30 */
    @GetMapping("/lucro")
    public LucroRelatorio lucro(@RequestParam String inicio, @RequestParam String fim) {
        return service.lucro(LocalDate.parse(inicio), LocalDate.parse(fim));
    }

    @GetMapping("/abc")
    public List<ItemABC> abc(@RequestParam String inicio, @RequestParam String fim) {
        return service.classificacaoABC(LocalDate.parse(inicio), LocalDate.parse(fim));
    }

    @GetMapping("/tendencias")
    public List<Tendencia> tendencias() { return service.tendencias(); }
}
