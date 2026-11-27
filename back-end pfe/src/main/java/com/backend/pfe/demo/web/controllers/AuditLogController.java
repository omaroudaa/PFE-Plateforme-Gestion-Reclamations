package com.backend.pfe.demo.web.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.backend.pfe.demo.business.services.AuditLogService;

import lombok.RequiredArgsConstructor;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
@RequestMapping("/api/admin/audit")
public class AuditLogController {

    private final AuditLogService auditLogService;

    // Tous les logs — super admin uniquement
    @GetMapping("/logs")
    public ResponseEntity<?> getAllLogs() {
        return ResponseEntity.ok(auditLogService.getAllLogs());
    }

    // Logs par admin
    @GetMapping("/logs/admin/{email}")
    public ResponseEntity<?> getByAdmin(@PathVariable String email) {
        return ResponseEntity.ok(auditLogService.getLogsByAdmin(email));
    }

    // Logs par action
    @GetMapping("/logs/action/{action}")
    public ResponseEntity<?> getByAction(@PathVariable String action) {
        return ResponseEntity.ok(auditLogService.getLogsByAction(action));
    }
}
