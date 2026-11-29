package com.ifpb.edu.br.clai.repository;

import com.ifpb.edu.br.clai.model.auth.Role;
import com.ifpb.edu.br.clai.model.auth.enums.NomeRoles;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByRole(NomeRoles role);
}
