package com.backend.pfe.demo.doa.repositories;

import com.backend.pfe.demo.doa.entities.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findByAdminEmailOrderByDateHeureDesc(String email);
    List<AuditLog> findAllByOrderByDateHeureDesc();
    List<AuditLog> findByActionOrderByDateHeureDesc(String action);
}