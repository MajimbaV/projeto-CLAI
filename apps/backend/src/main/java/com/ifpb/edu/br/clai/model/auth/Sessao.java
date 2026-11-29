package com.ifpb.edu.br.clai.model.auth;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "sessao", schema = "public")
@Getter
@Setter
@NoArgsConstructor
public class Sessao {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "hash_refresh_token", nullable = false, unique = true)
    private String hashRefreshToken;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @ManyToOne(optional = false)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    public Sessao(String refreshToken, Instant expiresAt, Usuario usuario){
        this.hashRefreshToken = refreshToken;
        this.expiresAt = expiresAt;
        this.usuario = usuario;
    }
}
