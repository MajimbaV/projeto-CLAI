package com.ifpb.edu.br.clai.config;

import com.ifpb.edu.br.clai.service.UsuarioService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.web.SecurityFilterChain;
import com.ifpb.edu.br.clai.repository.UsuarioRepository;
import org.springframework.security.oauth2.jwt.BadJwtException;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collection;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {


    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, UsuarioRepository usuarioRepository) throws Exception {
        http
                .cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/auth/**", "/error").permitAll()
                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt ->
                        jwt.jwtAuthenticationConverter(claiJwtAuthenticationConverter(usuarioRepository))))
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable);
        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }

    @Bean
    public AuthenticationManager authenticationManager(UsuarioService usuarioService, PasswordEncoder passwordEncoder){
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(usuarioService);
        provider.setPasswordEncoder(passwordEncoder);
        return new ProviderManager(provider);
    }

    //Assina os Access Tokens
    @Bean
    public JwtEncoder jwtEncoder(@Value("${jwt.secret}") String secret) {
        return NimbusJwtEncoder.withSecretKey(secretKey(secret)).build(); }

    //Valida a assinatura e a expiração dos tokens
    @Bean
    public JwtDecoder jwtDecoder(@Value("${jwt.secret}") String secret) { return NimbusJwtDecoder.withSecretKey(secretKey(secret)).build(); }

    //Usa a mesma chave para assinar e validar (Chave Simétrica com HS256)
    private SecretKey secretKey(String secret) { return new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"); }

    private Converter<Jwt, AbstractAuthenticationToken> claiJwtAuthenticationConverter(UsuarioRepository usuarioRepository) {
        return jwt -> {
            usuarioRepository.findByEmail(jwt.getSubject())
                    .filter(usuario -> Boolean.TRUE.equals(usuario.getStatus()))
                    .orElseThrow(() -> new BadJwtException("Usuario autenticado invalido"));

            Collection<GrantedAuthority> authorities = new ArrayList<>();
            Object rolesClaim = jwt.getClaim("roles");
            if (rolesClaim instanceof Collection<?> roles) {
                for (Object role : roles) {
                    if (role != null) {
                        authorities.add(new SimpleGrantedAuthority("ROLE_" + role));
                    }
                }
            } else if (rolesClaim instanceof String role && !role.isBlank()) {
                authorities.add(new SimpleGrantedAuthority("ROLE_" + role));
            }
            return new JwtAuthenticationToken(jwt, authorities, jwt.getSubject());
        };
    }

}
