package com.backend.pfe.demo.doa.entities;

import java.time.LocalDateTime;

import com.backend.pfe.demo.doa.entities.Enums_reclamation.Categories;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Priorites;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Services_con;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Statuts;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Natures;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
public class Reclamation {
    @Id
    @Column(name ="reference")
    private String ref;

    @Column(name = "numero_mobile")
    private Integer num_mobile;

    @Enumerated(EnumType.STRING)
    private Statuts statut;

    @Enumerated(EnumType.STRING)
    private Categories categorie;

    @Enumerated(EnumType.STRING)
    private  Natures nature;

    @Column(name = "service_concerne")
    @Enumerated(EnumType.STRING)
    private Services_con service_concerne;

    @Enumerated(EnumType.STRING)
    private Priorites priorite;

    private String description;

    private LocalDateTime date_Creation;
    
    private String commentaire_ag;

@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "agent_id", referencedColumnName = "id")
private User agent;

@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "num_concerne")
private Client client;


}






