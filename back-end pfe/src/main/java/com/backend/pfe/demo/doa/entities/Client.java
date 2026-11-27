package com.backend.pfe.demo.doa.entities;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "clients")

public class Client {
    @Id
    @Column(name = "numero_contrat")
    private Integer numero;
    private String nom;
    private String prenom;
    private Integer age;
    private Integer cin;
    private String adresse;
    private String email;
    private String statut;

    @OneToMany(mappedBy = "client")
    @JsonIgnore 
    private List<Reclamation> reclamations;


}
