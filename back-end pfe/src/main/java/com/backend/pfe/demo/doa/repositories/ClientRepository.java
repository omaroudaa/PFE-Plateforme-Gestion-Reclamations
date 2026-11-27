package com.backend.pfe.demo.doa.repositories;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.backend.pfe.demo.doa.entities.Client;

public interface ClientRepository extends JpaRepository<Client, Integer> {
    @Query("SELECT COUNT(c) FROM Client c")
    Long countClients();

    @Query("SELECT c.statut, COUNT(c) FROM Client c GROUP BY c.statut")
    List<Object[]> countClientsByStatut();

    @Query("SELECT c.numero FROM Client c")
    List<String> findAllNumeroContrats();

    @Query("SELECT c.adresse, COUNT(c) FROM Client c GROUP BY c.adresse")
    List<Object[]> findAllClientAdresses();
}

