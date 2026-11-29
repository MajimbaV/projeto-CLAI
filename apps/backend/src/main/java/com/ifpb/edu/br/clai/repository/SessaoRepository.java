package com.ifpb.edu.br.clai.repository;

import com.ifpb.edu.br.clai.model.auth.Sessao;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SessaoRepository extends JpaRepository<Sessao, UUID> {

    @EntityGraph(attributePaths = {"usuario", "usuario.roles"})
    Optional<Sessao> findByHashRefreshToken(String hashRefreshToken);

    // DELETE FROM sessions WHERE expires_at < ?  (devolve quantas linhas apagou)
    long deleteByExpiresAtBefore(Instant instant);
}
