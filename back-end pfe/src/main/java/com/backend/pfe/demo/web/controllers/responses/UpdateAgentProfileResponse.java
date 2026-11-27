package com.backend.pfe.demo.web.controllers.responses;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateAgentProfileResponse {
    private String nom;
    private String prenom;
    private Integer cin;
    private String email;
     

}
