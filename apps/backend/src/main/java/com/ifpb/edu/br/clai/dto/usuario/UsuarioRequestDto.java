package com.ifpb.edu.br.clai.dto.usuario;

import com.ifpb.edu.br.clai.model.auth.enums.NomeRoles;
import jakarta.validation.constraints.*;

import java.util.List;

public record UsuarioRequestDto(
        @NotBlank(message = "O email do usuário é obrigatório")
        @Email(message = "Formato de e-mail inválido. O domínio e extensão são obrigatórios")
        @Size(max = 100, message = "O email deve ter no máximo 100 caracteres")
        String usuarioEmail,

        @NotBlank(message = "A senha do usuário é obrigatória")
        @Size(min = 8, message = "A senha deve possuir no mínimo 8 caracteres")
        String usuarioSenha,

        @NotBlank(message = "O nome do usuário é obrigatório")
        @Size(max = 100, message = "O nome do usuário deve ter no máximo 100 caracteres")
        String usuarioNome,

        Boolean statusAtivo,

        @NotEmpty(message = "O usuário deve possuir ao menos uma role")
        List<@NotNull NomeRoles> roles
) {
}
