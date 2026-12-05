package br.com.comercioagil.repository;

import br.com.comercioagil.model.Usuario;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);

    long countByPerfilAndAtivoTrue(br.com.comercioagil.model.Perfil perfil);
}
