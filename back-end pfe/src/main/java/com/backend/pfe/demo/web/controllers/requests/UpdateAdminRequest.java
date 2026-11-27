package com.backend.pfe.demo.web.controllers.requests;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateAdminRequest {
    private String id;
    private String nom;
    private String prenom;
    private String email;
    private String oldPassword;
    private String newPassword;
    private Integer cin;
    private String statut;
    private Boolean is_super;

}

