package com.backend.pfe.demo.doa.repositories;

import java.util.List;
import java.util.Optional;

import org.apache.ibatis.annotations.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.backend.pfe.demo.doa.entities.Agent;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Services_con;

public interface AgentRepository extends  JpaRepository<Agent ,String> {
    Optional<Agent>findByEmail(String email);

    @Query("""
    SELECT a, COUNT(r) 
    FROM Agent a 
    LEFT JOIN a.reclamations r 
        ON r.statut != 'CLOTURE' 
    WHERE a.service_concerne = :service 
    AND a.agentType != com.backend.pfe.demo.doa.entities.AgentType.MANAGER
    GROUP BY a
    ORDER BY COUNT(r) ASC
    """)
    List<Object[]> findAgentsWithLoadByService(@Param("service") Services_con service);

    @Query("""
        SELECT a FROM Agent a
        WHERE a.service_concerne = :service
        AND a.agentType = com.backend.pfe.demo.doa.entities.AgentType.MANAGER
    """)
    Optional<Agent> findManagerByService(@Param("service") Services_con service);
}
