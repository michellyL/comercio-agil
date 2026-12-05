package br.com.comercioagil.controller;

import br.com.comercioagil.dto.*;
import br.com.comercioagil.service.AutenticacaoService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AutenticacaoService service;

    public AuthController(AutenticacaoService service) {
        this.service = service;
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest dados) {
        return service.entrar(dados);
    }

    @PostMapping("/logout")
    public void logout(@RequestHeader("X-Token") String token) {
        service.sair(token);
    }
}
