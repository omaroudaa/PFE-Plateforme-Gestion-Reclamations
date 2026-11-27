package com.backend.pfe.demo.web.controllers.responses;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class GetReclamationResponse {
    private String reference;
    private String nature;
    private String num_mobile;
    private String num_concerne;
    private String statut;
}
