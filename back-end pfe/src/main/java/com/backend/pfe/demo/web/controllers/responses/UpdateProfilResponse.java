package com.backend.pfe.demo.web.controllers.responses;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateProfilResponse {
    private String nom;
    private String prenom;
    private String email;
    private String adresse;
    private Integer age;
}
