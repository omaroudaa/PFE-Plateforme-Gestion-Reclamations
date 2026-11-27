package com.backend.pfe.demo.web.controllers.responses;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@AllArgsConstructor
@NoArgsConstructor
public class GetReclamationAgentResponse {
    private String reference;
    private Integer num_concerne;
    private String nature;
    private String categorie;
    private String statut;
    private String priorite;
    private LocalDateTime date_creation; 
    private String description;
    private String commentaire_ag;
    private Integer num_mobile;
    private String nom;
    private String prenom;
    private String email;
    private String adresse;
}
