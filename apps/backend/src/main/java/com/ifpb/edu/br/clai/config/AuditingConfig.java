package com.ifpb.edu.br.clai.config;

import com.ifpb.edu.br.clai.model.auth.Usuario;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.data.domain.AuditorAware;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import jakarta.persistence.EntityManager;
import java.util.Optional;
import java.util.UUID;

@Configuration
public class AuditingConfig {

    @Bean
    public AuditorAware<Usuario> auditorAware(EntityManager entityManager) {
        return () -> {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated()
                    || "anonymousUser".equals(authentication.getPrincipal())) {
                return Optional.empty();
            }

            if (!(authentication.getPrincipal() instanceof Jwt jwt)) {
                throw new IllegalStateException("Principal autenticado nao e um JWT");
            }
            String userId = jwt.getClaimAsString("user_id");
            if (userId == null || userId.isBlank()) {
                throw new IllegalStateException("Access Token nao contem o ID do usuario");
            }

            return Optional.of(entityManager.getReference(Usuario.class, UUID.fromString(userId)));
        };
    }
}
