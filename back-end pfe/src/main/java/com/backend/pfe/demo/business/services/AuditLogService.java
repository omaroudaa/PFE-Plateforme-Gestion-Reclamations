package com.backend.pfe.demo.business.services;

import com.backend.pfe.demo.doa.entities.AuditLog;
import com.backend.pfe.demo.doa.repositories.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository repository;

    public void log(String adminEmail, String action,
                    String entite, String entiteId,
                    String details, String ipAddress) {
        AuditLog log = AuditLog.builder()
                .adminEmail(adminEmail)
                .action(action)
                .entite(entite)
                .entiteId(entiteId)
                .details(details)
                .ipAddress(ipAddress)
                .dateHeure(LocalDateTime.now())
                .build();
        repository.save(log);
    }

    public List<AuditLog> getAllLogs() {
        return repository.findAllByOrderByDateHeureDesc();
    }

    public List<AuditLog> getLogsByAdmin(String email) {
        return repository.findByAdminEmailOrderByDateHeureDesc(email);
    }

    public List<AuditLog> getLogsByAction(String action) {
        return repository.findByActionOrderByDateHeureDesc(action);
    }
}