package com.ifpb.edu.br.clai.model.auth;

import com.ifpb.edu.br.clai.model.auth.enums.NomeRoles;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "role", schema = "public")
@Getter
@Setter
@NoArgsConstructor
public class Role {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, unique = true)
    private NomeRoles role;

    public Role(NomeRoles role){
        this.role = role;
    }
}
