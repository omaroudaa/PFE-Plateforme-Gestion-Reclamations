package com.backend.pfe.demo.web.controllers.requests;

import com.backend.pfe.demo.doa.entities.Enums_reclamation.Services_con;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateAgentRequest {
    private String id;
    private String nom;
    private String prenom;
    private String email;
    private String oldPassword;
    private String newPassword;
    private Integer cin;
    private String statut;
    private Services_con service_concerne;

}
