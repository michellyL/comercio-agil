package br.com.comercioagil.service;
import br.com.comercioagil.excecao.RegraNegocioException;

public final class Validacao {

    private Validacao() {}

    public static void exigir(boolean condicao, String mensagem) {
        if (!condicao) throw new RegraNegocioException(mensagem);
    }

    public static boolean preenchido(String texto) {
        return texto != null && !texto.isBlank();
    }

    public static boolean emailValido(String email) {
        return preenchido(email) && email.trim().length() <= 120
                && email.trim().matches("^[A-Za-z0-9](?:[A-Za-z0-9._%+-]*[A-Za-z0-9])?@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\\.)+[A-Za-z]{2,}$")
                && !email.contains("..");
    }

    public static String sugestaoDeDominio(String email) {
        String dominio = email.substring(email.indexOf('@') + 1).toLowerCase();
        return switch (dominio) {
            case "gmial.com", "gmai.com", "gmail.con", "gamil.com", "gmail.co", "gnail.com", "gmail.com.br" -> "gmail.com";
            case "hotmial.com", "hotmai.com", "hotmail.con", "hotmal.com" -> "hotmail.com";
            case "outlok.com", "outlook.con", "outloook.com" -> "outlook.com";
            case "yaho.com", "yahoo.con", "yahooo.com" -> "yahoo.com";
            default -> null;
        };
    }

    public static void exigirEmailReal(String email, String mensagemBase) {
        exigir(emailValido(email), mensagemBase + " Formato inválido (use nome@dominio.com).");
        String sugestao = sugestaoDeDominio(email.trim());
        exigir(sugestao == null, mensagemBase + " Você quis dizer " + email.trim().substring(0, email.trim().indexOf('@') + 1) + sugestao + "?");
        String dominio = email.trim().substring(email.trim().indexOf('@') + 1);
        exigir(dominioExiste(dominio), mensagemBase + " O domínio \"" + dominio + "\" não existe ou não recebe e-mails.");
    }

    private static boolean dominioExiste(String dominio) {
        try {
            java.util.Hashtable<String, String> ambiente = new java.util.Hashtable<>();
            ambiente.put("java.naming.factory.initial", "com.sun.jndi.dns.DnsContextFactory");
            ambiente.put("com.sun.jndi.dns.timeout.initial", "2000");
            ambiente.put("com.sun.jndi.dns.timeout.retries", "1");
            javax.naming.directory.DirContext dns = new javax.naming.directory.InitialDirContext(ambiente);
            for (String tipo : new String[]{"MX", "A"}) {
                javax.naming.directory.Attributes r = dns.getAttributes(dominio, new String[]{tipo});
                if (r.get(tipo) != null && r.get(tipo).size() > 0) return true;
            }
            return false;
        } catch (javax.naming.NameNotFoundException e) {
            return false;                       // o domínio não existe
        } catch (Exception e) {
            return true;                        // sem internet/DNS: não bloqueia
        }
    }

    public static boolean telefoneValido(String telefone) {
        String n = somenteNumeros(telefone);
        if (n.length() != 10 && n.length() != 11) return false;
        int ddd = Integer.parseInt(n.substring(0, 2));
        if (ddd < 11 || ddd > 99 || n.chars().distinct().count() == 1) return false;
        return n.length() == 10 || n.charAt(2) == '9';
    }

    public static boolean cnpjValido(String cnpj) {
        String n = somenteNumeros(cnpj);
        if (n.length() != 14 || n.chars().distinct().count() == 1) return false;
        int[] p1 = {5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};
        int[] p2 = {6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};
        return digitoCnpj(n, p1) == n.charAt(12) - '0' && digitoCnpj(n, p2) == n.charAt(13) - '0';
    }

    private static int digitoCnpj(String n, int[] pesos) {
        int soma = 0;
        for (int i = 0; i < pesos.length; i++) soma += (n.charAt(i) - '0') * pesos[i];
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }

    public static String somenteNumeros(String texto) {
        return texto == null ? "" : texto.replaceAll("\\D", "");
    }

    public static boolean cpfValido(String cpf) {
        String numeros = somenteNumeros(cpf);
        if (numeros.length() != 11 || numeros.chars().distinct().count() == 1) return false;
        return calcularDigito(numeros, 9) == numeros.charAt(9) - '0'
                && calcularDigito(numeros, 10) == numeros.charAt(10) - '0';
    }

    private static int calcularDigito(String numeros, int quantidade) {
        int soma = 0;
        for (int i = 0; i < quantidade; i++) {
            soma += (numeros.charAt(i) - '0') * (quantidade + 1 - i);
        }
        int resto = (soma * 10) % 11;
        return resto == 10 ? 0 : resto;
    }
}
