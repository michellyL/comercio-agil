package br.com.comercioagil.repository;

import br.com.comercioagil.model.Venda;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VendaRepository extends JpaRepository<Venda, Long> {
    boolean existsByClienteId(Long clienteId);

    boolean existsByUsuarioId(Long usuarioId);

    @org.springframework.data.jpa.repository.Query("select count(i) > 0 from ItemVenda i where i.produto.id = :produtoId")
    boolean produtoTemVendas(@org.springframework.data.repository.query.Param("produtoId") Long produtoId);

    List<Venda> findByDataHoraBetweenOrderByDataHoraDesc(LocalDateTime inicio, LocalDateTime fim);

    List<Venda> findByUsuarioIdAndDataHoraBetweenOrderByDataHoraDesc(Long usuarioId, LocalDateTime inicio, LocalDateTime fim);
}
