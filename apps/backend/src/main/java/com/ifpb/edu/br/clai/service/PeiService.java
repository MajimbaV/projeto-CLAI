package com.ifpb.edu.br.clai.service;

import com.ifpb.edu.br.clai.dto.pei.PeiRequestDto;
import com.ifpb.edu.br.clai.dto.pei.PeiResponseDto;
import com.ifpb.edu.br.clai.dto.pei.PeiUpdateRequestDto;
import com.ifpb.edu.br.clai.exception.BusinessRuleException;
import com.ifpb.edu.br.clai.exception.ResourceNotFoundException;
import com.ifpb.edu.br.clai.mapper.PeiMapper;
import com.ifpb.edu.br.clai.model.aluno.Aluno;
import com.ifpb.edu.br.clai.model.pei.Pei;
import com.ifpb.edu.br.clai.repository.AlunoRepository;
import com.ifpb.edu.br.clai.repository.PeiRepository;
import com.ifpb.edu.br.clai.specification.PeiSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class PeiService {

    private final PeiRepository peiRepository;
    private final AlunoRepository alunoRepository;
    private final AlunoService alunoService;

    public PeiService(PeiRepository peiRepository, AlunoRepository alunoRepository, AlunoService alunoService) {
        this.peiRepository = peiRepository;
        this.alunoRepository = alunoRepository;
        this.alunoService = alunoService;
    }

    @Transactional
    public PeiResponseDto criar(PeiRequestDto request) {
        UUID alunoId = request.alunoId();
        Aluno aluno = alunoService.buscarOuFalhar(alunoId);

        if (peiRepository.existsByAluno_IdAndAtivoTrue(alunoId) && !Boolean.FALSE.equals(request.ativo())) {
            throw new BusinessRuleException("O aluno já possui um PEI ativo.");
        }

        Pei pei = peiRepository.save(PeiMapper.requestToEntity(request, aluno));
        return PeiMapper.entityToResponse(pei);
    }

    @Transactional(readOnly = true)
    public Page<PeiResponseDto> getAllPeis(
            String nomeAluno,
            String matriculaAluno,
            Boolean statusAtivo,
            Pageable pageable) {
        Specification<Pei> spec = PeiSpecification.comFiltros(nomeAluno, matriculaAluno, statusAtivo);
        return peiRepository.findAll(spec, pageable)
                .map(PeiMapper::entityToResponse);
    }

    @Transactional(readOnly = true)
    public Page<PeiResponseDto> getAllPeis(
            Pageable pageable,
            String nomeAluno,
            String matriculaAluno,
            Boolean statusAtivo) {
        return getAllPeis(nomeAluno, matriculaAluno, statusAtivo, pageable);
    }

    @Transactional(readOnly = true)
    public PeiResponseDto getPeiById(UUID id) {
        return peiRepository.findById(id)
                .map(PeiMapper::entityToResponse)
                .orElseThrow(() -> new ResourceNotFoundException("PEI não encontrado com o ID: " + id));
    }

    @Transactional
    public PeiResponseDto atualizar(UUID id, PeiUpdateRequestDto request) {
        Pei pei = buscarOuFalhar(id);
        PeiMapper.updateEntity(request, pei);
        return PeiMapper.entityToResponse(peiRepository.save(pei));
    }

    @Transactional
    public void desativar(UUID id) {
        Pei pei = buscarOuFalhar(id);
        pei.setAtivo(false);
        peiRepository.save(pei);
    }

    @Transactional
    public PeiResponseDto ativar(UUID id) {
        Pei pei = buscarOuFalhar(id);
        UUID alunoId = pei.getAluno().getId();

        if (peiRepository.existsByAluno_IdAndAtivoTrueAndIdNot(alunoId, id)) {
            throw new BusinessRuleException("O aluno já possui outro PEI ativo.");
        }

        pei.setAtivo(true);
        Pei peiAtualizado = peiRepository.save(pei);
        return PeiMapper.entityToResponse(peiAtualizado);
    }

    private Pei buscarOuFalhar(UUID id) {
        return peiRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PEI não encontrado com o ID: " + id));
    }
}
