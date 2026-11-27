package com.backend.pfe.demo.web.controllers.requests;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateClientRequest {
    private Integer numero;
    private String nom;
    private String prenom;
    private Integer age;
    private Integer cin;
    private String adresse;
    private String email;
    private String statut;
}
