package br.com.comercioagil.repository;

import br.com.comercioagil.model.Novidade;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NovidadeRepository extends JpaRepository<Novidade, Long> {
    List<Novidade> findAllByOrderByDataEnvioDesc();
}
