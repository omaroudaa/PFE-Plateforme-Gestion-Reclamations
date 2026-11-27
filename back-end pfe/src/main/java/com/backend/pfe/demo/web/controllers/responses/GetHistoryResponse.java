package com.backend.pfe.demo.web.controllers.responses;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class GetHistoryResponse {
    private String reference;
    private String description;
    private String categorie;
    private LocalDateTime date_creation;
    private String nature;
    private Integer num_mobile;
    private Integer num_concerne;
    private String statut;


}
