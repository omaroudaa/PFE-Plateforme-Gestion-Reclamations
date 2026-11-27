package com.backend.pfe.demo.doa.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String adminId;       // qui a fait l'action
    private String adminEmail;    // pour affichage
    private String action;        // CONNEXION, MODIFICATION_RECLAMATION...
    private String entite;        // RECLAMATION, ADMIN, AGENT...
    private String entiteId;      // id de l'objet concerné
    
    @Column(length = 500)
    private String details;       // description lisible

    private String ipAddress;     // IP de la requête
    private LocalDateTime dateHeure; // horodatage
}