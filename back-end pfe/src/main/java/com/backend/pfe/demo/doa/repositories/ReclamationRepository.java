package com.backend.pfe.demo.doa.repositories;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.backend.pfe.demo.doa.entities.Reclamation;

public interface ReclamationRepository extends JpaRepository<Reclamation,String> {
    @Query("SELECT r FROM Reclamation r WHERE r.client.numero = :numero")
    List<Reclamation> findByNumConcerne(@Param("numero") Integer numero);

    @Query("SELECT r FROM Reclamation r WHERE r.agent.email = :email")
    List<Reclamation> findByAgentEmail(@Param("email") String email);

    @Query("SELECT r.statut FROM Reclamation r WHERE r.client.numero= :numero")
    List<String> getStats(@Param("numero") Integer numero);

    @Query("SELECT r.statut FROM Reclamation r WHERE r.agent.email= :email")
    List<String> getStatus(@Param("email") String email);

    @Query("SELECT r.categorie AS categorie, COUNT(r.categorie) AS nombre FROM Reclamation r WHERE r.agent.id = :id GROUP BY r.categorie")
    List<Object[]> getStats(@Param("id") String id);
    
    @Query(value = """
    SELECT 
        d.jour AS jour,
        COALESCE(COUNT(r), 0) AS nombre
    FROM 
        generate_series(
            CAST(:startDate AS DATE),
            CAST(:endDate AS DATE),
            INTERVAL '1 day'
        ) AS d(jour)
    LEFT JOIN reclamation r 
        ON DATE(r.date_creation) = d.jour
        AND r.agent_id = :agentId
    GROUP BY d.jour
    ORDER BY d.jour
    """, nativeQuery = true)
    List<Object[]> getLineStats(
        @Param("agentId") String agentId,
        @Param("startDate") String startDate,
        @Param("endDate") String endDate
    );

    @Query("SELECT COUNT(r) FROM Reclamation r")
    Long CountReclamations();

    @Query("SELECT COUNT(r) FROM Reclamation r WHERE r.statut <> 'CLOTURE'")
    Long countNotCloturedReclamations();

    @Query("SELECT r FROM Reclamation r WHERE r.agent.id = :id")
    List<Reclamation> findByAgent(@Param("id") String id);

    @Query(value = """
    SELECT 
        d.jour AS jour,
        COALESCE(COUNT(r), 0) AS nombre
    FROM 
        generate_series(
            CAST(:startDate AS DATE),
            CAST(:endDate AS DATE),
            INTERVAL '1 day'
        ) AS d(jour)
    LEFT JOIN reclamation r 
        ON DATE(r.date_creation) = d.jour
    GROUP BY d.jour
    ORDER BY d.jour
    """, nativeQuery = true)
    List<Object[]> getGlobalLineStats(
        @Param("startDate") String startDate,
        @Param("endDate") String endDate
    );

    @Query("SELECT r.categorie AS categorie, COUNT(r.categorie) AS nombre FROM Reclamation r GROUP BY r.categorie")
    List<Object[]> getGlobalBarStats();
}
