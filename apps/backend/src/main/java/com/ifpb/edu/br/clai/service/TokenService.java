package com.ifpb.edu.br.clai.service;

import com.ifpb.edu.br.clai.dto.auth.TokenResponseDto;
import com.ifpb.edu.br.clai.model.auth.Sessao;
import com.ifpb.edu.br.clai.model.auth.Usuario;
import com.ifpb.edu.br.clai.repository.SessaoRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.CredentialsExpiredException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class TokenService {

    public static final String REFRESH_COOKIE = "refresh_token";

    // Carrega a Session salva com o hash + o token bruto para colocar no cookie
    public record CreatedSession(Sessao sessao, String rawRefreshToken) {}

    @Value("${jwt.access-token.expiration}")
    private Duration accessTokenExpiration;

    @Value("${jwt.refresh-token.expiration}")
    private Duration refreshTokenExpiration;

    @Value("${jwt.refresh-token.cookie-secure}")
    private boolean cookieSecure;

    private final JwtEncoder jwtEncoder;
    private final SessaoRepository sessaoRepository;

    public TokenService(JwtEncoder jwtEncoder, SessaoRepository sessaoRepository) {
        this.jwtEncoder = jwtEncoder;
        this.sessaoRepository = sessaoRepository;
    }

    // ---------- Access token: JWT de curta duracao, vai no corpo da resposta ----------

    public TokenResponseDto createAccessToken(Usuario usuario) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(usuario.getEmail())                  // "sub": "maria@gmail.com"
                .issuedAt(now)                                // "iat"
                .expiresAt(now.plus(accessTokenExpiration))   // "exp"
                .claim("user_id", usuario.getId().toString())
                .claim("roles", usuario.getRoleNames())          // "roles": ["USER"]
                .build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
        return new TokenResponseDto(token, accessTokenExpiration.toSeconds());
    }

    // ---------- Refresh token: texto aleatorio de longa duracao, vai no cookie ----------

    public CreatedSession createSession(Usuario usuario) {
        String rawRefreshToken = UUID.randomUUID().toString();
        String hashedRefreshToken = hashToken(rawRefreshToken);
        Instant expiresAt = Instant.now().plus(refreshTokenExpiration);

        Sessao sessaoSalva = sessaoRepository.save(new Sessao(hashedRefreshToken, expiresAt, usuario));
        return new CreatedSession(sessaoSalva, rawRefreshToken);
    }

    // Devolve a sessao do refresh token ou responde 401
    public Sessao findValidSession(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new BadCredentialsException("Refresh token ausente");
        }

        String hashedRefreshToken = hashToken(rawRefreshToken);
        Sessao session = sessaoRepository.findByHashRefreshToken(hashedRefreshToken)
                .orElseThrow(() -> new BadCredentialsException("Refresh token invalido"));

        if (session.getExpiresAt().isBefore(Instant.now())) {
            sessaoRepository.delete(session);
            throw new CredentialsExpiredException("Refresh token expirado");
        }

        if (!session.getUsuario().getStatus()) {
            sessaoRepository.delete(session);
            throw new DisabledException("Usuário Inativo");
        }
        return session;
    }

    public void deleteSession(String rawRefreshToken) {
        if (rawRefreshToken != null && !rawRefreshToken.isEmpty()) {
            String hashedRefreshToken = hashToken(rawRefreshToken);
            sessaoRepository.findByHashRefreshToken(hashedRefreshToken).ifPresent(sessaoRepository::delete);
        }
    }

    @Transactional
    public void deleteAllUserSessions(UUID usuarioId){
        sessaoRepository.deleteAllByUsuarioId(usuarioId);
    }

    // ---------- Cookie do refresh token ----------

    public ResponseCookie createRefreshCookie(String rawRefreshToken) {
        return refreshCookie(rawRefreshToken, refreshTokenExpiration);
    }

    public ResponseCookie deleteRefreshCookie() {
        return refreshCookie("", Duration.ZERO);
    }


    private ResponseCookie refreshCookie(String value, Duration maxAge) {
        return ResponseCookie.from(REFRESH_COOKIE, value)
                .httpOnly(true)        // JavaScript nao consegue ler o cookie
                .secure(cookieSecure)  // so trafega em HTTPS
                .sameSite("Strict")    // nao e enviado em requisicoes vindas de outros sites
                .path("/auth")         // so e enviado para /auth/login, /auth/refresh e /auth/logout
                .maxAge(maxAge)
                .build();
    }

    // Utilitário para criar Hash SHA-256 do Refresh Token
    private String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hashBytes); // Retorna string hexadecimal de 64 caracteres
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Algoritmo SHA-256 indisponivel", e);
        }
    }
}
