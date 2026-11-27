package com.backend.pfe.demo.web.controllers.responses;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class InteractionResponse {

    private Long id;
    private String message;
    private LocalDateTime date;

    // MANAGER / TECHNICIEN / COMMERCIAL
    private String auteurType;

    // ORIENTATION / RETOUR_MANAGER / COMMENTAIRE
    private String eventType;

    // Nom complet de l'auteur
    private String auteurNom;

    // Email de l'auteur
    private String auteurEmail;

    // Référence de la réclamation concernée
    // Nécessaire pour le composant table globale des interactions
    private String referenceReclamation;
}