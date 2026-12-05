package br.com.comercioagil.repository;

import br.com.comercioagil.model.MovimentacaoEstoque;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MovimentacaoRepository extends JpaRepository<MovimentacaoEstoque, Long> {
    @org.springframework.transaction.annotation.Transactional
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("delete from MovimentacaoEstoque m where m.produto.id = :produtoId")
    void apagarDoProduto(@org.springframework.data.repository.query.Param("produtoId") Long produtoId);

    List<MovimentacaoEstoque> findAllByOrderByDataHoraDesc();

    boolean existsByUsuarioId(Long usuarioId);
}
