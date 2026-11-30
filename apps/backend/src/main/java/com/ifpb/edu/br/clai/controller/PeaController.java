package com.ifpb.edu.br.clai.controller;

import java.net.URI;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.validation.annotation.Validated;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.UUID;

import com.ifpb.edu.br.clai.dto.pea.PeaRequestDto;
import com.ifpb.edu.br.clai.dto.pea.PeaResponseDto;
import com.ifpb.edu.br.clai.service.PeaService;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;

@RestController
@RequestMapping("/peas")
@Validated
public class PeaController {
    private final PeaService peaService;

    public PeaController(PeaService peaService){
        this.peaService = peaService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER','PROFESSOR')")
    public ResponseEntity<PeaResponseDto> createPea(@Valid @RequestBody PeaRequestDto request) {
        PeaResponseDto response = peaService.createPea(request);

        URI location = ServletUriComponentsBuilder
            .fromCurrentRequest()
            .path("/{id}")
            .buildAndExpand(response.id())
            .toUri();

        return ResponseEntity.created(location).body(response);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER','PROFESSOR','USER_GERAL')")
    public ResponseEntity<Page<PeaResponseDto>> getAllPeas(
            @RequestParam(required = false)
            @Size(min = 3, message = "A busca por nome deve conter no mínimo 3 caracteres")
            String nomeAluno,

            @RequestParam(required = false)
            @Pattern(regexp = "^\\d+$", message = "A matrícula para busca deve conter apenas números")
            String matriculaAluno,

            @RequestParam(required = false) UUID peiId,
            @RequestParam(required = false) Boolean statusAtivo,
            @PageableDefault(page = 0, size = 20) Pageable pageable
    ) {
        Page<PeaResponseDto> peas = peaService.getAllPeas(
                nomeAluno,
                matriculaAluno,
                peiId,
                statusAtivo,
                pageable
        );
        return ResponseEntity.ok(peas);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER','PROFESSOR','USER_GERAL')")
    public ResponseEntity<PeaResponseDto> getPeaById(@PathVariable("id") UUID id) {
        return ResponseEntity.ok(peaService.getPeaById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER','PROFESSOR')")
    public ResponseEntity<PeaResponseDto> updatePea(
            @PathVariable("id") UUID id,
            @Valid @RequestBody PeaRequestDto request) {
        return ResponseEntity.ok(peaService.updatePea(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','PROFESSOR')")
    public ResponseEntity<Void> deletePea(@PathVariable("id") UUID id) {
        peaService.deletePea(id);
        return ResponseEntity.noContent().build();
    }
}
