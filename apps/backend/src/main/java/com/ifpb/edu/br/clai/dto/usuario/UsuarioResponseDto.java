package com.ifpb.edu.br.clai.dto.usuario;

import java.util.List;
import java.util.UUID;

public record UsuarioResponseDto(
        UUID id,
        String usuarioEmail,
        String usuarioNome,
        Boolean statusAtivo,
        List<String> roles
) {
}
