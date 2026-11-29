package com.ifpb.edu.br.clai.controller;


import com.ifpb.edu.br.clai.dto.usuario.UsuarioRequestDto;
import com.ifpb.edu.br.clai.dto.usuario.UsuarioResponseDto;
import com.ifpb.edu.br.clai.mapper.UsuarioMapper;
import com.ifpb.edu.br.clai.model.auth.Usuario;
import com.ifpb.edu.br.clai.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;

@RestController
public class UsuarioController {
    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService){
        this.usuarioService = usuarioService;
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioResponseDto> me(Authentication authentication){
        Usuario usuario = usuarioService.findByEmail(authentication.getName());
        UsuarioResponseDto response = UsuarioMapper.entityToResponse(usuario);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/usuarios")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN')")
    public ResponseEntity<Page<UsuarioResponseDto>> getAllUsuarios(@PageableDefault(page = 0, size = 20)Pageable pageable){
        Page<UsuarioResponseDto> usuarios = usuarioService.getAllUsuarios(pageable);
        return ResponseEntity.ok(usuarios);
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


}
