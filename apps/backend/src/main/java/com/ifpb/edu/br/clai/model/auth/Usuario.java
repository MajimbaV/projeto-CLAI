package com.ifpb.edu.br.clai.model.auth;


import com.ifpb.edu.br.clai.model.auth.enums.NomeRoles;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "usuario", schema = "public")
@Getter
@Setter
@NoArgsConstructor
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "us_email", nullable = false, unique = true, length = 100)
    private String email;

    //Hash BCrypt
    @Column(name = "us_senha_hash", nullable = false)
    private String hashSenha;

    @Column(name = "us_nome", nullable = false, length = 100)
    private String nome;

    @Column(name = "status", nullable = false)
    private boolean status = true;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(name = "usuarios_roles",
        joinColumns = @JoinColumn(name = "usuario_id"),
        inverseJoinColumns = @JoinColumn(name = "role_id"))
    private Set<Role> roles = new HashSet<>();


    public List<String> getRoleNames() {
        return roles.stream().map(role -> role.getRole().name()).sorted().toList();
    }
}
