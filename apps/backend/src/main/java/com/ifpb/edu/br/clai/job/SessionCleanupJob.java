package com.ifpb.edu.br.clai.job;

import com.ifpb.edu.br.clai.repository.SessaoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Component
public class SessionCleanupJob {
    private static final Logger log = LoggerFactory.getLogger(SessionCleanupJob.class);

    private final SessaoRepository sessaoRepository;

    public SessionCleanupJob(SessaoRepository sessaoRepository) {
        this.sessaoRepository = sessaoRepository;
    }

    // A cron vem do application.properties (jwt.refresh-token.cleanup-cron).
    @Scheduled(cron = "${jwt.refresh-token.cleanup-cron}")
    @Transactional
    public void deleteExpiredSessions() {
        long deleted = sessaoRepository.deleteByExpiresAtBefore(Instant.now());
        log.info("Limpeza de sessoes: {} sessao(oes) expirada(s) apagada(s)", deleted);
    }
}
