package com.backend.pfe.demo.doa.entities;

import com.backend.pfe.demo.doa.entities.Enums_reclamation.Services_con;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.Data;

@Entity
@DiscriminatorValue("AGENT")
@Data
public class Agent extends User {
    
    @Enumerated(EnumType.STRING)
    private Services_con service_concerne;

     @Enumerated(EnumType.STRING)
    private AgentType agentType;
}
