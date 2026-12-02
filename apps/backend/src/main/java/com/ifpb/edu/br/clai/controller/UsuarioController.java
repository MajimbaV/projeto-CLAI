package com.ifpb.edu.br.clai.controller;


import com.ifpb.edu.br.clai.dto.usuario.UsuarioRequestDto;
import com.ifpb.edu.br.clai.dto.usuario.UsuarioResponseDto;
import com.ifpb.edu.br.clai.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.UUID;

@RestController
public class UsuarioController {
    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService){
        this.usuarioService = usuarioService;
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioResponseDto> me(Authentication authentication){
        UsuarioResponseDto response = usuarioService.buscarDtoPorEmail(authentication.getName());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/usuarios")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN')")
    public ResponseEntity<Page<UsuarioResponseDto>> getAllUsuarios(@PageableDefault(page = 0, size = 20)Pageable pageable){
        Page<UsuarioResponseDto> usuarios = usuarioService.getAllUsuarios(pageable);
        return ResponseEntity.ok(usuarios);
    }

    @PreAuthorize("hasAnyRole('CLAI_ADMIN')")
    @GetMapping("/usuarios/{id}")
    public ResponseEntity<UsuarioResponseDto> getUsuarioById(@PathVariable("id") UUID id){
        UsuarioResponseDto response = usuarioService.buscarDtoOuFalhar(id);
        return ResponseEntity.ok(response);
    }

    @PreAuthorize("hasAnyRole('CLAI_ADMIN')")
    @GetMapping("/usuarios/email/{email}")
    public ResponseEntity<UsuarioResponseDto> getUsuarioByEmail(@PathVariable("email") String email){
        UsuarioResponseDto response = usuarioService.buscarDtoPorEmail(email);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/usuarios")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN')")
    public ResponseEntity<UsuarioResponseDto> createUsuario(@Valid @RequestBody UsuarioRequestDto dto){
        UsuarioResponseDto response = usuarioService.createUsuario(dto);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.id())
                .toUri();


        return ResponseEntity.created(location).body(response);
    }

    @DeleteMapping("/usuarios/email/{email}")
    @PreAuthorize("hasRole('CLAI_ADMIN')")
    public ResponseEntity<Void> desativarUsuarioByEmail(@PathVariable("email") String email){
        usuarioService.inativarUsuario(email);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/usuarios/email/{email}/apagar")
    @PreAuthorize("hasRole('CLAI_ADMIN')")
    public ResponseEntity<Void> apagarUsuarioByEmail(@PathVariable("email") String email){
        usuarioService.deleteUsuario(email);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/usuarios/email/{email}/ativar")
    @PreAuthorize("hasRole('CLAI_ADMIN')")
    public ResponseEntity<UsuarioResponseDto> reativarUsuarioByEmail(@PathVariable("email") String email){
        usuarioService.ativarUsuario(email);
        UsuarioResponseDto response = usuarioService.buscarDtoPorEmail(email);
        return ResponseEntity.ok(response);
    }


}
