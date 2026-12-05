package br.com.comercioagil.excecao;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

@RestControllerAdvice
public class TratadorDeErros {

    @ExceptionHandler(RegraNegocioException.class)
    public ResponseEntity<Map<String, Object>> regraDeNegocio(RegraNegocioException e) {
        return resposta(HttpStatus.BAD_REQUEST, e.getMessage(), null, e);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> integridade(DataIntegrityViolationException e) {
        return resposta(HttpStatus.CONFLICT, "Não foi possível salvar: o dado entra em conflito com outro registro "
                + "(valor repetido ou registro em uso).", causaRaiz(e), e);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> jsonInvalido(HttpMessageNotReadableException e) {
        return resposta(HttpStatus.BAD_REQUEST, "Os dados enviados estão em um formato inválido (confira números, datas e campos obrigatórios).",
                causaRaiz(e), e);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> arquivoGrande(MaxUploadSizeExceededException e) {
        return resposta(HttpStatus.PAYLOAD_TOO_LARGE, "A foto é grande demais. Use uma imagem de até 5 MB.", null, e);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> erroInesperado(Exception e) {
        e.printStackTrace();   // também fica registrado no console do IntelliJ
        return resposta(HttpStatus.INTERNAL_SERVER_ERROR, "Aconteceu um erro inesperado no sistema.", causaRaiz(e), e);
    }

    private ResponseEntity<Map<String, Object>> resposta(HttpStatus status, String mensagem, String detalhe, Exception e) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("mensagem", mensagem);
        if (detalhe != null) corpo.put("detalhe", detalhe);
        corpo.put("tipo", e.getClass().getSimpleName());
        corpo.put("status", status.value());
        return ResponseEntity.status(status).body(corpo);
    }

    private String causaRaiz(Throwable e) {
        Throwable raiz = e;
        while (raiz.getCause() != null && raiz.getCause() != raiz) raiz = raiz.getCause();
        return raiz.getClass().getSimpleName() + ": " + raiz.getMessage();
    }
}
