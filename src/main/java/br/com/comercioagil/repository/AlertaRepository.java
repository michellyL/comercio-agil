package br.com.comercioagil.repository;

import br.com.comercioagil.model.Alerta;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlertaRepository extends JpaRepository<Alerta, Long> {
    List<Alerta> findAllByOrderByDataHoraDesc();
}
