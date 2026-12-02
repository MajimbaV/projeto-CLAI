package com.ifpb.edu.br.clai.controller;

import com.ifpb.edu.br.clai.dto.estudodecaso.request.create.EstudoDeCasoAtualizacaoRequestDTO;
import com.ifpb.edu.br.clai.dto.estudodecaso.request.create.EstudoDeCasoCombinadoRequestDto;
import com.ifpb.edu.br.clai.dto.estudodecaso.response.EstudoDeCasoResponseDto;
import com.ifpb.edu.br.clai.dto.estudodecaso.request.create.EstudoDeCasoRequestDto;
import com.ifpb.edu.br.clai.model.estudodecaso.enums.SituacaoEstudoDeCaso;
import com.ifpb.edu.br.clai.service.EstudoDeCasoService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.UUID;

@RestController
@RequestMapping("/estudos-de-caso")
public class EstudoDeCasoController {

    private final EstudoDeCasoService estudoDeCasoService;

    public EstudoDeCasoController(EstudoDeCasoService estudoDeCasoService) {
        this.estudoDeCasoService = estudoDeCasoService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER')")
    public ResponseEntity<EstudoDeCasoResponseDto> createEstudoDeCaso(
            @Valid @RequestBody EstudoDeCasoRequestDto dto) {
        EstudoDeCasoResponseDto response = estudoDeCasoService.createEstudoDeCaso(dto);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.id())
                .toUri();

        return ResponseEntity.created(location).body(response);
    }

    @PostMapping("/combinado")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER')")
    public ResponseEntity<EstudoDeCasoResponseDto> createEstudoDeCasoCombinado(
            @Valid @RequestBody EstudoDeCasoCombinadoRequestDto dto) {
        EstudoDeCasoResponseDto response = estudoDeCasoService.createEstudoDeCasoCombinado(dto);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.id())
                .toUri();

        return ResponseEntity.created(location).body(response);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER','PROFESSOR','USER_GERAL')")
    public ResponseEntity<Page<EstudoDeCasoResponseDto>> getAllEstudosDeCaso(
            Pageable pageable,
            @RequestParam(value = "nomeAluno", required = false) String nomeAluno,
            @RequestParam(value = "matriculaAluno", required = false) String matriculaAluno,
            @RequestParam(value = "situacao", required = false) SituacaoEstudoDeCaso situacao) {
        Page<EstudoDeCasoResponseDto> response = estudoDeCasoService.getAllEstudosDeCaso(pageable, nomeAluno,
                matriculaAluno, situacao);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER')")
    public ResponseEntity<EstudoDeCasoResponseDto> updateEstudoDeCaso(
            @PathVariable("id") UUID id,
            @Valid @RequestBody EstudoDeCasoAtualizacaoRequestDTO dto) {
        EstudoDeCasoResponseDto response = estudoDeCasoService.updateEstudoDeCaso(id, dto);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER','PROFESSOR','USER_GERAL')")
    public ResponseEntity<EstudoDeCasoResponseDto> getEstudoDeCasoById(@PathVariable UUID id) {
        EstudoDeCasoResponseDto response = estudoDeCasoService.getEstudoDeCasoDtoById(id);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN')")
    public ResponseEntity<Void> arquivarEstudoDeCaso(@PathVariable("id") UUID id){
        estudoDeCasoService.arquivarEstudoDeCaso(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/ativar")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN')")
    public ResponseEntity<EstudoDeCasoResponseDto> ativarEstudoDeCaso(@PathVariable("id") UUID id){
        EstudoDeCasoResponseDto response = estudoDeCasoService.ativarEstudoDeCaso(id);
        return ResponseEntity.ok(response);
    }

}