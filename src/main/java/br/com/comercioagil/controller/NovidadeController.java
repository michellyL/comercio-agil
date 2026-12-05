package br.com.comercioagil.controller;

import br.com.comercioagil.dto.*;
import br.com.comercioagil.model.*;
import br.com.comercioagil.service.NovidadeService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/novidades")
public class NovidadeController {

    private final NovidadeService service;

    public NovidadeController(NovidadeService service) {
        this.service = service;
    }

    @GetMapping("/modelos")
    public ModeloEmail[] modelos() { return ModeloEmail.values(); }

    @GetMapping
    public List<Novidade> historico() { return service.historico(); }

    @PostMapping("/previa")
    public String previa(@RequestBody NovidadeRequest dados) { return service.previa(dados); }

    @PostMapping("/enviar")
    public ResultadoEnvio enviar(@RequestBody NovidadeRequest dados) { return service.enviar(dados); }
}
