package com.ifpb.edu.br.clai.service;

import com.ifpb.edu.br.clai.dto.usuario.UsuarioRequestDto;
import com.ifpb.edu.br.clai.dto.usuario.UsuarioResponseDto;
import com.ifpb.edu.br.clai.exception.BusinessRuleException;
import com.ifpb.edu.br.clai.exception.ResourceNotFoundException;
import com.ifpb.edu.br.clai.mapper.UsuarioMapper;
import com.ifpb.edu.br.clai.model.auth.Role;
import com.ifpb.edu.br.clai.model.auth.Usuario;
import com.ifpb.edu.br.clai.model.auth.enums.NomeRoles;
import com.ifpb.edu.br.clai.repository.RoleRepository;
import com.ifpb.edu.br.clai.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

@Service
public class UsuarioService implements UserDetailsService {

    private UsuarioRepository usuarioRepository;
    private RoleRepository roleRepository;
    private PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, RoleRepository roleRepository
            , PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException{
        Usuario usuario =usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado" + email));

        return org.springframework.security.core.userdetails.User
                .withUsername(usuario.getEmail())
                .password(usuario.getHashSenha())
                .roles(usuario.getRoleNames().toArray(new String[0]))
                .disabled(!usuario.getStatus())
                .build();
    }

    public Usuario buscarOuFalhar(UUID id){
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com ID" + id));
    }

    public Usuario findByEmail(String email){
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com email" + email));
    }

    public UsuarioResponseDto createUsuario(UsuarioRequestDto request) {
        validarUsuarioExiste(request.usuarioEmail(), null);

        Set<Role> roles = new HashSet<>();
        for (NomeRoles roleName : request.roles()) {
            Role role = roleRepository.findByRole(roleName)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role invalida: " + roleName));
            roles.add(role);
        }


        Usuario usuario = new Usuario();
        UsuarioMapper.requestToEntity(request, usuario);
        usuario.setHashSenha(passwordEncoder.encode(request.usuarioSenha()));
        usuario.setRoles(roles);

        Usuario usuarioSalvo = usuarioRepository.save(usuario);
        return UsuarioMapper.entityToResponse(usuarioSalvo);
    }


    public void validarUsuarioExiste(String email, UUID id){
        boolean usuarioJaExiste;

        if(id == null){
            usuarioJaExiste = usuarioRepository.existsByEmail(email);
        }else{
            usuarioJaExiste = usuarioRepository.existsById(id);
        }
        if(usuarioJaExiste){
            throw new BusinessRuleException("Já existe um usúario cadastrado com o email " + email + ".");
        }

    }


}
