package br.com.comercioagil.repository;

import br.com.comercioagil.model.Despesa;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DespesaRepository extends JpaRepository<Despesa, Long> {
    List<Despesa> findAllByOrderByVencimentoDesc();

    List<Despesa> findByVencimentoBetween(LocalDate inicio, LocalDate fim);

    List<Despesa> findByCategoria(String categoria);
}
