package com.backend.pfe.demo.web.controllers.responses;

import com.backend.pfe.demo.doa.entities.AgentType;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AgentChargeResponse {
    private String id ;
    private String nom;
    private String prenom;
    private String email;
    private AgentType agentType;
    private Long nombreReclamations;
    private String disponibilite;
}
