package com.ifpb.edu.br.clai.controller;

import java.net.URI;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.ifpb.edu.br.clai.dto.rai.request.RaiRequestDto;
import com.ifpb.edu.br.clai.dto.rai.response.RaiResponseDto;
import com.ifpb.edu.br.clai.service.RaiService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;

@RestController
@RequestMapping("/rais")
public class RaiController {

    private final RaiService raiService;

    public RaiController(RaiService raiService) {
        this.raiService = raiService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER','PROFESSOR','USER_GERAL')")
    public ResponseEntity<Page<RaiResponseDto>> getAllRais(
            @RequestParam(required = false) @Pattern(regexp = "^(?:\\s*|.{3,})$", message = "A busca por nome deve conter no mínimo 3 caracteres") String nomeAluno,
            @RequestParam(required = false) @Pattern(regexp = "^(?:\\s*|\\d+)$", message = "A matrícula para busca deve conter apenas números") String matriculaAluno,
            @RequestParam(required = false) UUID peaId,
            @RequestParam(required = false) UUID peiId,
            @PageableDefault(page = 0, size = 20) Pageable pageable) {
        return ResponseEntity.ok(raiService.getAllRais(nomeAluno, matriculaAluno, peaId, peiId, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER','PROFESSOR','USER_GERAL')")
    public ResponseEntity<RaiResponseDto> getRaiById(@PathVariable("id") UUID id) {
        return ResponseEntity.ok(raiService.getRaiById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER', 'PROFESSOR')")
    public ResponseEntity<RaiResponseDto> createRai(@Valid @RequestBody RaiRequestDto request) {
        RaiResponseDto response = raiService.createRai(request);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.id())
                .toUri();

        return ResponseEntity.created(location).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER','PROFESSOR')")
    public ResponseEntity<RaiResponseDto> updateRai(
            @PathVariable("id") UUID id,
            @Valid @RequestBody RaiRequestDto request) {
        return ResponseEntity.ok(raiService.updateRai(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','PROFESSOR')")
    public ResponseEntity<Void> deleteRai(@PathVariable("id") UUID id) {
        raiService.deleteRai(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/ativar")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','PROFESSOR')")
    public ResponseEntity<RaiResponseDto> reativarRai(@PathVariable("id") UUID id) {
        return ResponseEntity.ok(raiService.reativarRai(id));
    }
}