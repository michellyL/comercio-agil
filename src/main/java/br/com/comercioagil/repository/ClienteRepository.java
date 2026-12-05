package br.com.comercioagil.repository;

import br.com.comercioagil.model.Cliente;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
    List<Cliente> findByAtivoTrue();

    boolean existsByCadastradoPorId(Long usuarioId);

    long countByCadastradoPorIdAndDataCadastroAfter(Long usuarioId, LocalDateTime desde);

    long countByDataCadastroAfter(LocalDateTime desde);
}
