package com.ifpb.edu.br.clai.config;

import com.ifpb.edu.br.clai.model.auth.Role;
import com.ifpb.edu.br.clai.model.auth.Usuario;
import com.ifpb.edu.br.clai.model.auth.enums.NomeRoles;
import com.ifpb.edu.br.clai.repository.RoleRepository;
import com.ifpb.edu.br.clai.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Configuration
public class AuthSeedConfig {

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Bean
    @Transactional
    CommandLineRunner initAdminUser(UsuarioRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {
            // 1. Garante que as roles básicas existam no banco
            Role roleAdmin = roleRepository.findByRole(NomeRoles.CLAI_ADMIN)
                    .orElseGet(() -> roleRepository.save(new Role(NomeRoles.CLAI_ADMIN)));
            Role roleUser = roleRepository.findByRole(NomeRoles.CLAI_USER)
                    .orElseGet(() -> roleRepository.save(new Role(NomeRoles.CLAI_USER)));
            roleRepository.findByRole(NomeRoles.PROFESSOR)
                    .orElseGet(() -> roleRepository.save(new Role(NomeRoles.PROFESSOR)));
            roleRepository.findByRole(NomeRoles.USER_GERAL)
                    .orElseGet(() -> roleRepository.save(new Role(NomeRoles.USER_GERAL)));

            // 2. Só cria o usuário se ele ainda não existir (idempotência)
            if (userRepository.findByEmail(adminEmail).isEmpty()) {
                Usuario admin = new Usuario();
                admin.setEmail(adminEmail);
                admin.setHashSenha(passwordEncoder.encode(adminPassword));
                admin.setNome("Admin");
                admin.setRoles(Set.of(roleAdmin, roleUser));
                admin.setStatus(true);

                userRepository.save(admin);
            } else {
                Usuario admin = userRepository.findByEmail(adminEmail).orElseThrow();
                admin.setHashSenha(passwordEncoder.encode(adminPassword));
                admin.setStatus(true);
                admin.getRoles().add(roleAdmin);
                admin.getRoles().add(roleUser);
                userRepository.save(admin);
            }
        };
    }
}