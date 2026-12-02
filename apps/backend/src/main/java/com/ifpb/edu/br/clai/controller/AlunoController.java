package com.ifpb.edu.br.clai.controller;

import com.ifpb.edu.br.clai.dto.aluno.AlunoRequestDto;
import com.ifpb.edu.br.clai.dto.aluno.AlunoResponseDto;
import com.ifpb.edu.br.clai.service.AlunoOrquestrador;
import com.ifpb.edu.br.clai.service.AlunoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;

import java.net.URI;
import java.util.UUID;

@RestController
@RequestMapping("/alunos")
public class AlunoController {
    private final AlunoService alunoService;
    private final AlunoOrquestrador alunoOrquestrador;

    public AlunoController(AlunoService alunoService, AlunoOrquestrador alunoOrquestrador) {
        this.alunoService = alunoService;
        this.alunoOrquestrador = alunoOrquestrador;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER','PROFESSOR','USER_GERAL')")
    public ResponseEntity<Page<AlunoResponseDto>> getAllAlunos(
            @RequestParam(required = false) String nome,
            @RequestParam(required = false) String matricula,
            @RequestParam(required = false) String curso,
            @RequestParam(required = false) UUID cursoId,
            @RequestParam(required = false) String periodo,
            @RequestParam(required = false) Boolean maioridade,
            @RequestParam(required = false) Boolean statusAtivo,
            @PageableDefault(page = 0, size = 10) Pageable pageable) {

        Page<AlunoResponseDto> alunos = alunoService.getAllAlunos(
                nome, matricula, curso, cursoId, periodo, maioridade, statusAtivo, pageable);

        return ResponseEntity.ok(alunos);
    }

    @GetMapping("/matricula/{matricula}")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER','PROFESSOR','USER_GERAL')")
    public ResponseEntity<AlunoResponseDto> getAlunoById(@PathVariable("matricula") String matricula) {
        AlunoResponseDto response = alunoService.getAlunoByMatricula(matricula);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER')")
    public ResponseEntity<AlunoResponseDto> createAluno(@Valid @RequestBody AlunoRequestDto dto) {
        AlunoResponseDto response = alunoService.createAluno(dto);

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.id())
                .toUri();

        return ResponseEntity.created(location).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLAI_ADMIN','CLAI_USER')")
    public ResponseEntity<AlunoResponseDto> updateAluno(@PathVariable("id") UUID id,
            @Valid @RequestBody AlunoRequestDto dto) {
        AlunoResponseDto response = alunoService.updateAluno(id, dto);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/matricula/{matricula}")
    @PreAuthorize("hasRole('CLAI_ADMIN')")
    public ResponseEntity<Void> inativarAluno(@PathVariable("matricula") String matricula) {
        alunoOrquestrador.inativarAlunoComDocumentos(matricula);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/matricula/{matricula}/ativar")
    @PreAuthorize("hasRole('CLAI_ADMIN')")
    public ResponseEntity<AlunoResponseDto> ativarAluno(@PathVariable("matricula") String matricula) {
        alunoService.ativarPorMatricula(matricula);
        AlunoResponseDto response = alunoService.getAlunoByMatricula(matricula);

        return ResponseEntity.ok(response);
    }

}
