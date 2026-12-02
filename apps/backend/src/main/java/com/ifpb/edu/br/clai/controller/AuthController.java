package com.ifpb.edu.br.clai.controller;


import com.ifpb.edu.br.clai.dto.auth.LoginRequestDto;
import com.ifpb.edu.br.clai.dto.auth.TokenResponseDto;
import com.ifpb.edu.br.clai.model.auth.Sessao;
import com.ifpb.edu.br.clai.model.auth.Usuario;
import com.ifpb.edu.br.clai.service.TokenService;
import com.ifpb.edu.br.clai.service.UsuarioService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UsuarioService usuarioService;
    private final TokenService tokenService;

    public AuthController(AuthenticationManager authenticationManager, UsuarioService usuarioService, TokenService tokenService){
        this.authenticationManager = authenticationManager;
        this.usuarioService = usuarioService;
        this.tokenService = tokenService;
    }

    @PostMapping("/login")
    public ResponseEntity<TokenResponseDto> login(@RequestBody LoginRequestDto request){
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.senha())
        );

        Usuario usuario = usuarioService.findByEmail(request.email());
        String refreshToken = tokenService.createSession(usuario).rawRefreshToken();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, tokenService.createRefreshCookie(refreshToken).toString())
                .body(tokenService.createAccessToken(usuario));
    }

    @PostMapping("/refresh")
    public TokenResponseDto refresh(
            @CookieValue(name = TokenService.REFRESH_COOKIE, required = false) String refreshToken) {
        Sessao session = tokenService.findValidSession(refreshToken);
        return tokenService.createAccessToken(session.getUsuario());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(name = TokenService.REFRESH_COOKIE, required = false) String refreshToken) {
        tokenService.deleteSession(refreshToken);
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, tokenService.deleteRefreshCookie().toString())
                .build();
    }

}
