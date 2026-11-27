package com.backend.pfe.demo.doa.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.backend.pfe.demo.doa.entities.User;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Services_con;

public interface UserRepository extends JpaRepository<User ,String> {
    Optional<User>findByEmail(String email);
    @Query("""
      SELECT u                                      
      FROM User u                                   
      WHERE u.role = com.backend.pfe.demo.doa.entities.Roles.AGENT
      AND u.service_concerne = :service             
      ORDER BY (
        SELECT COUNT(r)                             
        FROM Reclamation r
        WHERE r.agent = u                           
        AND r.statut <> com.backend.pfe.demo.doa.entities.Enums_reclamation.Statuts.CLOTURE
      ) ASC                                         
  """)
  List<User> assignAgent(@Param("service") Services_con service);

  @Query("SELECT COUNT(u) FROM User u WHERE u.role = 'AGENT'")
    Long countAgents();

  @Query("SELECT u.statut, COUNT(u) FROM User u GROUP BY u.statut")
  List<Object[]> countUsersByStatut();

  @Query("SELECT u.service_concerne, COUNT(u) FROM User u WHERE u.role ='AGENT' GROUP BY u.service_concerne ")
  List<Object[]> countAgentsByService();
  
  }
