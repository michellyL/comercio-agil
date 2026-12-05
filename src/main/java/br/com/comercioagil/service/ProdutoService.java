package br.com.comercioagil.service;
import static br.com.comercioagil.service.Validacao.*;

import br.com.comercioagil.dto.InfoArvore;
import br.com.comercioagil.dto.ProdutoRequest;
import br.com.comercioagil.estrutura.ArvoreBinariaBusca;
import br.com.comercioagil.excecao.RegraNegocioException;
import br.com.comercioagil.model.Produto;
import br.com.comercioagil.repository.ProdutoRepository;
import java.math.BigDecimal;
import br.com.comercioagil.repository.MovimentacaoRepository;
import br.com.comercioagil.repository.VendaRepository;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.stereotype.Service;

@Service
public class ProdutoService {

    private final ProdutoRepository repository;
    private final CategoriaService categoriaService;
    private final AlertaService alertaService;
    private final VendaRepository vendaRepository;
    private final MovimentacaoRepository movimentacaoRepository;
    private final Path pastaFotos;

    public ProdutoService(ProdutoRepository repository, CategoriaService categoriaService, AlertaService alertaService,
                          VendaRepository vendaRepository, MovimentacaoRepository movimentacaoRepository,
                          @Value("${gestio.uploads.pasta:uploads}") String pastaUploads) {
        this.repository = repository;
        this.categoriaService = categoriaService;
        this.alertaService = alertaService;
        this.vendaRepository = vendaRepository;
        this.movimentacaoRepository = movimentacaoRepository;
        this.pastaFotos = Path.of(pastaUploads).toAbsolutePath().resolve("produtos");
    }

    private ArvoreBinariaBusca<String, Produto> montarArvore() {
        ArvoreBinariaBusca<String, Produto> arvore = new ArvoreBinariaBusca<>();
        for (Produto produto : repository.findAll()) {
            arvore.inserir(chave(produto.getCodigo()), produto);
        }
        return arvore;
    }

    private static String chave(String codigo) {
        return "0".repeat(Math.max(0, 8 - codigo.length())) + codigo;
    }

    public List<Produto> listar() {
        return montarArvore().emOrdem();
    }

    public Produto buscarPorCodigo(String codigo) {
        Produto produto = montarArvore().buscar(chave(codigo.toUpperCase()));
        if (produto == null) throw new RegraNegocioException("Produto não encontrado: " + codigo);
        return produto;
    }

    public InfoArvore infoDaArvore() {
        ArvoreBinariaBusca<String, Produto> arvore = montarArvore();
        List<String> codigos = arvore.emOrdem().stream().map(Produto::getCodigo).toList();
        return new InfoArvore(arvore.tamanho(), arvore.altura(), arvore.chaveDaRaiz(), codigos);
    }

    public Produto buscar(Long id) {
        return repository.findById(id).orElseThrow(() -> new RegraNegocioException("Produto não encontrado."));
    }

    public Produto criar(ProdutoRequest dados) {
        validar(dados);
        Produto produto = new Produto();
        preencher(produto, dados);
        produto.setCodigo("NOVO-" + UUID.randomUUID());            // provisório (o código é obrigatório e único)
        produto.setEstoqueAtual(dados.estoqueInicial() == null ? 0 : dados.estoqueInicial());
        Produto salvo = repository.save(produto);
        salvo.setCodigo(String.format("%02d", salvo.getId()));     // código automático: 01, 02, 03...
        salvo = repository.save(salvo);
        alertaService.recalcular();
        return salvo;
    }

    public Produto atualizar(Long id, ProdutoRequest dados) {
        validar(dados);
        Produto produto = buscar(id);
        preencher(produto, dados);       // estoque NÃO muda aqui: só por entrada, venda ou ajuste
        Produto salvo = repository.save(produto);
        alertaService.recalcular();
        return salvo;
    }

    public Produto inativar(Long id) {
        Produto produto = buscar(id);
        produto.inativar();
        Produto salvo = repository.save(produto);
        alertaService.recalcular();
        return salvo;
    }

    public String excluir(Long id) {
        Produto produto = buscar(id);
        if (vendaRepository.produtoTemVendas(id)) {
            produto.inativar();
            repository.save(produto);
            alertaService.recalcular();
            return "Este produto já tem vendas registradas, então não pode ser apagado: ele foi INATIVADO e o histórico de vendas foi mantido.";
        }
        movimentacaoRepository.apagarDoProduto(id);
        apagarArquivo(produto.getImagem());
        repository.delete(produto);
        alertaService.recalcular();
        return "Produto excluído.";
    }

    public Produto salvarImagem(Long id, MultipartFile arquivo) {
        Produto produto = buscar(id);
        exigir(arquivo != null && !arquivo.isEmpty(), "Escolha uma foto.");
        String tipo = arquivo.getContentType() == null ? "" : arquivo.getContentType();
        String extensao = switch (tipo) {
            case "image/png" -> ".png";
            case "image/jpeg" -> ".jpg";
            case "image/webp" -> ".webp";
            default -> null;
        };
        exigir(extensao != null, "Formato de imagem não aceito. Use PNG, JPG ou WEBP.");
        exigir(arquivo.getSize() <= 5 * 1024 * 1024, "A foto é grande demais. Use uma imagem de até 5 MB.");
        try {
            Files.createDirectories(pastaFotos);
            String nome = produto.getId() + "-" + UUID.randomUUID().toString().substring(0, 8) + extensao;
            Files.write(pastaFotos.resolve(nome), arquivo.getBytes());
            apagarArquivo(produto.getImagem());                     // troca: apaga a foto antiga
            produto.setImagem("/uploads/produtos/" + nome);
            return repository.save(produto);
        } catch (IOException e) {
            throw new RegraNegocioException("Não foi possível gravar a foto no servidor: " + e.getMessage());
        }
    }

    private void apagarArquivo(String caminho) {
        if (caminho == null || caminho.isBlank()) return;
        try { Files.deleteIfExists(pastaFotos.resolve(Path.of(caminho).getFileName())); } catch (IOException ignorado) { }
    }

    private void validar(ProdutoRequest dados) {
        exigir(preenchido(dados.descricao()), "Informe o nome do produto.");
        exigir(dados.preco() != null && dados.preco().compareTo(BigDecimal.ZERO) > 0, "Informe o preço de venda (maior que zero).");
        exigir(dados.precoCusto() == null || dados.precoCusto().compareTo(BigDecimal.ZERO) >= 0, "O preço de custo não pode ser negativo.");
        exigir(dados.categoriaId() != null, "Selecione uma categoria.");
        exigir(dados.estoqueInicial() == null || dados.estoqueInicial() >= 0, "O estoque não pode ser negativo.");
        exigir(dados.estoqueMinimo() == null || dados.estoqueMinimo() >= 0, "O estoque mínimo não pode ser negativo.");
    }

    private void preencher(Produto produto, ProdutoRequest dados) {
        produto.setDescricao(dados.descricao().trim());
        produto.setDetalhes(dados.detalhes());
        produto.setTamanho(dados.tamanho());
        produto.setNumeracao(dados.numeracao());
        produto.setCor(dados.cor());
        produto.setPrecoCusto(dados.precoCusto());
        produto.setUnidade(preenchido(dados.unidade()) ? dados.unidade() : "UN");
        produto.setPreco(dados.preco());
        produto.setEstoqueMinimo(dados.estoqueMinimo() == null ? 0 : dados.estoqueMinimo());
        produto.setCategoria(categoriaService.buscar(dados.categoriaId()));
        if (dados.ativo() != null) produto.setAtivo(dados.ativo());   // combo "Status" da tela Editar produto
    }
}
