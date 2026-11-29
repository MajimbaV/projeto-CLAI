package com.ifpb.edu.br.clai.repository;

import com.ifpb.edu.br.clai.model.auth.Sessao;
import com.ifpb.edu.br.clai.model.auth.Usuario;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SessaoRepository extends JpaRepository<Sessao, UUID> {

    @EntityGraph(attributePaths = {"usuario", "usuario.roles"})
    Optional<Sessao> findByHashRefreshToken(String hashRefreshToken);

    // DELETE FROM sessions WHERE expires_at < ?  (devolve quantas linhas apagou)
    long deleteByExpiresAtBefore(Instant instant);

    @Modifying
    @Query("DELETE FROM Sessao s WHERE s.usuario.id = :usuarioId")
    void deleteAllByUsuarioId(@Param("usuarioId") UUID usuarioId);
}
