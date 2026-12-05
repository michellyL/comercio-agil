package br.com.comercioagil.controller;
import br.com.comercioagil.model.Alerta;
import br.com.comercioagil.service.AlertaService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/alertas")
public class AlertaController {

    private final AlertaService service;
    public AlertaController(AlertaService service) {
        this.service = service;
    }

    @GetMapping
    public List<Alerta> listar() { return service.listar(); }

    @PostMapping("/{id}/lido")
    public Alerta marcarComoLido(@PathVariable Long id) { return service.marcarComoLido(id); }

    @PostMapping("/lidos")
    public List<Alerta> marcarTodosComoLidos() {
        service.marcarTodosComoLidos();
        return service.listar();
    }

    // atualizar alertas
    @PostMapping("/recalcular")
    public List<Alerta> recalcular() {
        service.recalcular();
        return service.listar();
    }
}
