package com.ifpb.edu.br.clai.mapper;

import com.ifpb.edu.br.clai.dto.usuario.UsuarioRequestDto;
import com.ifpb.edu.br.clai.dto.usuario.UsuarioResponseDto;
import com.ifpb.edu.br.clai.model.auth.Role;
import com.ifpb.edu.br.clai.model.auth.Usuario;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Set;

public class UsuarioMapper {
    public static void requestToEntity(UsuarioRequestDto request, Usuario usuario) {
        usuario.setEmail(request.usuarioEmail());
        usuario.setNome(request.usuarioNome());

        if (request.statusAtivo() != null) {
            usuario.setStatus(request.statusAtivo());
        }
    }

    public static UsuarioResponseDto entityToResponse(Usuario usuario) {
        return new UsuarioResponseDto(
                usuario.getId(),
                usuario.getEmail(),
                usuario.getNome(),
                usuario.getStatus(),
                usuario.getRoleNames()
        );
    }
}
