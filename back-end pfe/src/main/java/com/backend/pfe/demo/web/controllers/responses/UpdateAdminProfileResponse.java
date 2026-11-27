package com.backend.pfe.demo.web.controllers.responses;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateAdminProfileResponse {

    private String nom;
    private String prenom;
    private Integer cin;
    private String email; 
}
