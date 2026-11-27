package com.backend.pfe.demo.web.controllers.responses;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClassificatorResponse {
    private String description;
    private String nature;
    private String categorie;
    private String service;
    private String priorite;
    private String statut;
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime dateCreation;
    private Double confidence;

}
