package com.backend.pfe.demo.doa.entities;

import java.time.LocalDateTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "compte_client")
public class CompteClient {
    @Id
    @Column(name = "numero")
    private Integer numero;

    private String password;

    @Column(name = "is_active")
    private boolean active;

    private LocalDateTime  activationDate;
    
    @Enumerated(EnumType.STRING)
    private Roles role;

    @OneToOne
    @MapsId 
    @JoinColumn(name = "numero") 
    private Client client;



}
