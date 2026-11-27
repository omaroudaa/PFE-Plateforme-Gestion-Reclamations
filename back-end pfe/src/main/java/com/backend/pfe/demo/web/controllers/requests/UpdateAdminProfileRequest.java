package com.backend.pfe.demo.web.controllers.requests;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateAdminProfileRequest {

    private String nom;
    private String prenom;
    private Integer cin;
    private String email;
    private String oldPassword;
    private String newPassword;
}

