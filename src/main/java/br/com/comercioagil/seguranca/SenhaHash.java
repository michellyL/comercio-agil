package br.com.comercioagil.seguranca;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.security.spec.InvalidKeySpecException;
import java.util.Base64;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import org.springframework.stereotype.Component;

@Component
public class SenhaHash {

    private static final int ITERACOES = 100_000;

    public String gerar(String senha) {
        byte[] sal = new byte[16];
        new SecureRandom().nextBytes(sal);                    // sal aleatório (cada senha tem o seu)
        return Base64.getEncoder().encodeToString(sal) + ":" + calcular(senha, sal);
    }

    public boolean conferir(String senha, String guardado) {
        String[] partes = guardado.split(":");
        byte[] sal = Base64.getDecoder().decode(partes[0]);
        return calcular(senha, sal).equals(partes[1]);
    }

    private String calcular(String senha, byte[] sal) {
        try {
            PBEKeySpec spec = new PBEKeySpec(senha.toCharArray(), sal, ITERACOES, 256);
            byte[] hash = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException | InvalidKeySpecException e) {
            throw new IllegalStateException("Não foi possível gerar o hash da senha", e);
        }
    }
}
