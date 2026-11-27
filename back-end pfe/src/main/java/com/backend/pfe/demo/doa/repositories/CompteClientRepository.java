package com.backend.pfe.demo.doa.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.backend.pfe.demo.doa.entities.CompteClient;

public interface CompteClientRepository extends JpaRepository<CompteClient,Integer> {
    Optional <CompteClient> findByNumero(Integer numero);

}
