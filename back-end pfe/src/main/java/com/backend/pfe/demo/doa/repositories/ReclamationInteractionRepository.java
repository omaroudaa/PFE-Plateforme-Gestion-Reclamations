package com.backend.pfe.demo.doa.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.backend.pfe.demo.doa.entities.Enums_reclamation.Services_con;
import com.backend.pfe.demo.doa.entities.ReclamationInteraction;

public interface ReclamationInteractionRepository
        extends JpaRepository<ReclamationInteraction, Long> {

    // Timeline d'UNE réclamation — triée par date croissante
    // Utilisée dans le modal de traitement pour afficher les échanges
    // Le nom "Ref" doit correspondre exactement au champ @Id de l'entité Reclamation
    List<ReclamationInteraction> findByReclamationRefOrderByDateAsc(String ref);

    // TOUTES les interactions d'un service — triées par date décroissante
    // Utilisée dans le composant table globale des interactions
    // Fonctionne car auteur est maintenant Agent (qui a service_concerne)
    @Query("""
        SELECT ri FROM ReclamationInteraction ri
        WHERE ri.auteur.service_concerne = :service
        ORDER BY ri.date DESC
    """)
    List<ReclamationInteraction> findByServiceOrderByDateDesc(
            @Param("service") Services_con service);
}