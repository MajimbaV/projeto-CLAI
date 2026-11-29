package com.ifpb.edu.br.clai.repository;

import com.ifpb.edu.br.clai.model.auth.Usuario;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, UUID> {

    @EntityGraph(attributePaths = "roles")
    Optional<Usuario> findByEmail(String email);

    @EntityGraph(attributePaths = "roles")
    Optional<Usuario> findWithRolesById(UUID id);

    boolean existsByEmail(String email);
}
