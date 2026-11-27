package com.backend.pfe.demo.web.controllers.responses;

import com.backend.pfe.demo.doa.entities.Enums_reclamation.Categories;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Natures;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Priorites;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Statuts;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AgentUpdateReclamationResponse {
    private Natures nature;
    private Categories categorie;
    private Statuts statut;
    private Priorites priorite;
    private String description;
    private String commentaire_ag;
}

