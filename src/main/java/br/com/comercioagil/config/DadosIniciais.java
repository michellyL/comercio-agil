package br.com.comercioagil.config;
import br.com.comercioagil.dto.ProdutoRequest;
import br.com.comercioagil.dto.UsuarioRequest;
import br.com.comercioagil.model.Categoria;
import br.com.comercioagil.model.Cliente;
import br.com.comercioagil.model.Despesa;
import br.com.comercioagil.model.Fornecedor;
import br.com.comercioagil.repository.CategoriaRepository;
import br.com.comercioagil.repository.ClienteRepository;
import br.com.comercioagil.repository.DespesaRepository;
import br.com.comercioagil.repository.FornecedorRepository;
import br.com.comercioagil.repository.UsuarioRepository;
import br.com.comercioagil.service.ProdutoService;
import br.com.comercioagil.service.UsuarioService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DadosIniciais implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioService usuarioService;
    private final CategoriaRepository categoriaRepository;
    private final ProdutoService produtoService;
    private final FornecedorRepository fornecedorRepository;
    private final ClienteRepository clienteRepository;
    private final DespesaRepository despesaRepository;

    public DadosIniciais(UsuarioRepository usuarioRepository, UsuarioService usuarioService,
                         CategoriaRepository categoriaRepository, ProdutoService produtoService,
                         FornecedorRepository fornecedorRepository, ClienteRepository clienteRepository,
                         DespesaRepository despesaRepository) {
        this.fornecedorRepository = fornecedorRepository;
        this.clienteRepository = clienteRepository;
        this.despesaRepository = despesaRepository;
        this.usuarioRepository = usuarioRepository;
        this.usuarioService = usuarioService;
        this.categoriaRepository = categoriaRepository;
        this.produtoService = produtoService;
    }

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() == 0) criarUsuariosECatalogo();
        cadastrosDeExemplo();
    }

    private void criarUsuariosECatalogo() {

        // CPFs de exemplo (válidos pelo cálculo dos dígitos verificadores)
        usuarioService.criar(new UsuarioRequest("Mariana Costa", "admin@comercioagil.com", "529.982.247-25",
                "admin123", "ADMINISTRADOR", BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, true));
        usuarioService.criar(new UsuarioRequest("Ryan Rodrigues", "ryan@comercioagil.com", "111.444.777-35",
                "operador123", "OPERADOR", new BigDecimal("25000"), new BigDecimal("7"), new BigDecimal("1800"), true));

        Categoria vestuario = nova("Vestuário");
        Categoria calcados = nova("Calçados");
        nova("Acessórios");

        produto("Camiseta Básica Algodão", "M", "Branca", "45.90", 25, 5, vestuario);
        produto("Calça Jeans Slim", "G", "Azul Escuro", "129.90", 15, 4, vestuario);
        produto("Tênis casual branco", "38", "Branco", "219.90", 8, 3, calcados);
        produto("Sandália de tiras", "37", "Nude", "89.90", 0, 3, calcados);
        System.out.println(">>> Dados de exemplo criados. Login: admin@comercioagil.com / admin123");
    }

    private void cadastrosDeExemplo() {
        if (fornecedorRepository.count() == 0) {
        forn("Malharia Boa Vista", "12.345.678/0001-95", "(62) 3431-3471", "contato@malhariaboavista.com.br", "Vestuário", "Goiânia", "GO");
        forn("Confecções Sol Nascente", "19.346.589/0001-02", "(62) 3504-1791", "contato@confeccõessolnasce.com.br", "Vestuário", "Anápolis", "GO");
        forn("Calçados Passo Firme", "26.347.500/0001-98", "(11) 3174-9779", "contato@calcadospassofirme.com.br", "Calçados", "Franca", "SP");
        forn("Indústria Têxtil Aurora", "33.348.411/0001-21", "(62) 3196-6991", "contato@industriatextilaur.com.br", "Vestuário", "Jaraguá", "GO");
        forn("Bolsas e Cia", "40.349.322/0001-65", "(62) 3696-1950", "contato@bolsasecia.com.br", "Acessórios", "Goiânia", "GO");
        forn("Embalagens Rápido Pack", "47.350.233/0001-88", "(62) 3619-4517", "contato@embalagensrapidopa.com.br", "Embalagens", "Aparecida de Goiânia", "GO");
        forn("Jeans Planalto", "54.351.144/0001-11", "(61) 3138-2408", "contato@jeansplanalto.com.br", "Vestuário", "Brasília", "DF");
        forn("Sandálias Verão Feliz", "61.352.055/0001-55", "(11) 3544-7851", "contato@sandaliasveraofeli.com.br", "Calçados", "Birigui", "SP");
        forn("Bijuterias Brilho Real", "68.352.966/0001-21", "(11) 3171-4943", "contato@bijuteriasbrilhore.com.br", "Acessórios", "Limeira", "SP");
        forn("Moda Íntima Delicata", "75.353.877/0001-65", "(21) 3192-7955", "contato@modaintimadelicata.com.br", "Vestuário", "Nova Friburgo", "RJ");
        forn("Cintos e Couros Cerrado", "82.354.788/0001-07", "(62) 3160-3028", "contato@cintosecouroscerra.com.br", "Acessórios", "Goiânia", "GO");
        forn("Tênis Urbano Calçados", "89.355.699/0001-16", "(51) 3328-2013", "contato@tenisurbanocalcado.com.br", "Calçados", "Novo Hamburgo", "RS");
        forn("Etiquetas e Cabides Gold", "96.356.610/0001-00", "(62) 3690-7499", "contato@etiquetasecabidesg.com.br", "Outros", "Goiânia", "GO");
        forn("Camisaria Estilo Próprio", "10.335.752/1000-30", "(34) 3150-4622", "contato@camisariaestilopro.com.br", "Vestuário", "Uberlândia", "MG");
        forn("Distribuidora Moda Já", "11.035.843/2000-76", "(62) 3147-3181", "contato@distribuidoramodaj.com.br", "Vestuário", "Goiânia", "GO");
        }
        if (clienteRepository.count() == 0) {
        cli("Ana Beatriz Souza", "ana.souza@gmail.com", "(62) 98593-7867", 2);
        cli("Camila Ferreira Lima", "camila.lima@hotmail.com", "(62) 98295-9858", 4);
        cli("Juliana Alves Pereira", "juliana.pereira@outlook.com", "(62) 98241-6054", 6);
        cli("Larissa Gomes Martins", "larissa.martins@gmail.com", "(62) 99147-3961", 8);
        cli("Fernanda Ribeiro Costa", "fernanda.costa@yahoo.com.br", "(62) 98211-4078", 10);
        cli("Patrícia Santos Rocha", "patricia.rocha@gmail.com", "(62) 98762-2596", 12);
        cli("Renata Oliveira Dias", "renata.dias@hotmail.com", "(62) 99121-2028", 14);
        cli("Beatriz Carvalho Nunes", "beatriz.nunes@outlook.com", "(62) 99155-1976", 16);
        cli("Gabriela Mendes Araújo", "gabriela.araujo@gmail.com", "(62) 99267-4374", 18);
        cli("Isabela Teixeira Barros", "isabela.barros@yahoo.com.br", "(62) 99016-9711", 20);
        cli("Mariana Cardoso Pinto", "mariana.pinto@gmail.com", "(62) 98875-6146", 22);
        cli("Luana Moreira Freitas", "luana.freitas@hotmail.com", "(62) 98953-8424", 24);
        cli("Carolina Batista Reis", "carolina.reis@outlook.com", "(62) 98740-5911", 26);
        cli("Débora Vieira Campos", "debora.campos@gmail.com", "(62) 98508-3945", 28);
        cli("Thaís Monteiro Duarte", "thais.duarte@yahoo.com.br", "(62) 99431-4999", 30);
        }
        if (despesaRepository.count() == 0) {
        desp("Aluguel da loja", "Ocupação", "2800", 1, -1, true, true);
        desp("Conta de energia", "Energia", "420", 10, 0, true, false);
        desp("Conta de água", "Água", "135", 12, 0, true, false);
        desp("Internet e telefone", "Internet", "189.9", 8, -1, true, true);
        desp("Salário - operador de caixa", "Pessoal", "1800", 5, 0, true, true);
        desp("Contador", "Pessoal", "450", 15, 0, true, false);
        desp("Anúncios nas redes sociais", "Marketing", "350", 18, -1, false, true);
        desp("Sistema de caixa (mensalidade)", "Outros", "99.9", 20, 0, true, false);
        desp("Material de limpeza", "Outros", "86.5", 6, 0, false, true);
        desp("Sacolas e embalagens", "Outros", "210", 14, -1, false, true);
        desp("Manutenção do ar-condicionado", "Ocupação", "280", 22, 0, false, false);
        desp("Vitrine e manequins", "Marketing", "640", 25, 0, false, false);
        desp("Taxa da maquininha", "Outros", "175.3", 28, -1, true, true);
        desp("Segurança e alarme", "Ocupação", "129", 4, 0, true, true);
        desp("Impressão de panfletos", "Marketing", "220", 16, 0, false, false);
        }
        System.out.println(">>> Cadastros de exemplo conferidos (fornecedores, clientes e despesas).");
    }

    private void forn(String nome, String cnpj, String telefone, String email, String tipo, String cidade, String uf) {
        Fornecedor f = new Fornecedor();
        f.setNome(nome); f.setCnpj(cnpj); f.setTelefone(telefone); f.setEmail(email);
        f.setTipoFornecimento(tipo); f.setCidade(cidade); f.setUf(uf);
        fornecedorRepository.save(f);
    }

    private void cli(String nome, String email, String telefone, int diasAtras) {
        Cliente c = new Cliente();
        c.setNome(nome); c.setEmail(email); c.setTelefone(telefone);
        c.setDataCadastro(LocalDateTime.now().minusDays(diasAtras));
        usuarioRepository.findAll().stream().findFirst().ifPresent(c::setCadastradoPor);
        clienteRepository.save(c);
    }

    private void desp(String descricao, String categoria, String valor, int dia, int mesesAtras, boolean recorrente, boolean paga) {
        LocalDate base = LocalDate.now().plusMonths(mesesAtras);
        Despesa d = new Despesa();
        d.setDescricao(descricao); d.setCategoria(categoria); d.setValor(new BigDecimal(valor));
        d.setVencimento(base.withDayOfMonth(Math.min(dia, base.lengthOfMonth())));
        d.setRecorrente(recorrente); d.setPaga(paga);
        despesaRepository.save(d);
    }

    private Categoria nova(String nome) {
        Categoria c = new Categoria();
        c.setNome(nome);
        return categoriaRepository.save(c);
    }

    private void produto(String descricao, String tamanho, String cor, String preco,
                         int estoque, int minimo, Categoria categoria) {
        BigDecimal venda = new BigDecimal(preco);
        produtoService.criar(new ProdutoRequest(descricao, null, tamanho, "Não se aplica", cor,
                venda.multiply(new BigDecimal("0.55")).setScale(2, java.math.RoundingMode.HALF_UP), venda, "UN",
                estoque, minimo, categoria.getId(), true));
    }
}
