package br.com.comercioagil.seguranca;
import java.math.BigInteger;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
@Component
public class CriptografiaRSA {
    private final BigInteger n;
    private final BigInteger e;
    private final BigInteger d;

    public CriptografiaRSA(@Value("${gestio.rsa.p}") String p,
                           @Value("${gestio.rsa.q}") String q,
                           @Value("${gestio.rsa.e}") String e) {
        BigInteger primoP = new BigInteger(p);
        BigInteger primoQ = new BigInteger(q);
        this.n = primoP.multiply(primoQ);
        BigInteger phi = primoP.subtract(BigInteger.ONE).multiply(primoQ.subtract(BigInteger.ONE));
        this.e = new BigInteger(e);
        this.d = this.e.modInverse(phi);   // inverso modular
    }
    //Recebe o CPF só com números e devolve o texto criptografado (em hexadecimal). //
    public String criptografar(String cpf) {
        // Colocamos um "1" na frente para não perder zeros à esquerda (ex.: 012... virou 1012...)
        BigInteger mensagem = new BigInteger("1" + cpf);
        BigInteger cifrado = mensagem.modPow(e, n);     // m^e mod n
        return cifrado.toString(16);
    }
    //Faz o caminho de volta e devolve o CPF original.
    public String descriptografar(String cifradoHex) {
        BigInteger cifrado = new BigInteger(cifradoHex, 16);
        BigInteger mensagem = cifrado.modPow(d, n);     // c^d mod n
        return mensagem.toString().substring(1);        // tira o "1" que colocamos na frente
    }
    // Mostra só os 2 últimos números de um CPF, ex.: ***.***.***-34 .
    public String mascarar(String cifradoHex) {
        if (cifradoHex == null || cifradoHex.isBlank()) return "";
        String cpf = descriptografar(cifradoHex);
        return "***.***." + cpf.substring(6, 9) + "-" + cpf.substring(9);
    }
}
