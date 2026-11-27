package com.backend.pfe.demo.doa.entities;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "reclamation_interactions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReclamationInteraction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String message;

    private LocalDateTime date;

    // Rôle de l'auteur : MANAGER / TECHNICIEN / COMMERCIAL
    @Enumerated(EnumType.STRING)
    private AgentType auteurType;

    // Type d'événement : ORIENTATION / RETOUR_MANAGER / COMMENTAIRE
    @Enumerated(EnumType.STRING)
    private EventType eventType;

    // Réclamation concernée
    @ManyToOne
    private Reclamation reclamation;

    // ✅ Agent directement (pas User) — évite les HibernateProxy + casts
    // Seul un Agent peut créer des interactions, jamais un User générique
    @ManyToOne
    private Agent auteur;
}