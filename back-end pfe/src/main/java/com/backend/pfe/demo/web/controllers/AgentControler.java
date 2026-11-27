package com.backend.pfe.demo.web.controllers;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.camunda.bpm.engine.TaskService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.camunda.bpm.engine.task.Task;

import com.backend.pfe.demo.config.Loggable;
import com.backend.pfe.demo.doa.entities.Agent;
import com.backend.pfe.demo.doa.entities.AgentType;
import com.backend.pfe.demo.doa.entities.EventType;
import com.backend.pfe.demo.doa.entities.Reclamation;
import com.backend.pfe.demo.doa.entities.ReclamationInteraction;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Statuts;
import com.backend.pfe.demo.doa.repositories.AgentRepository;
import com.backend.pfe.demo.doa.repositories.ReclamationInteractionRepository;
import com.backend.pfe.demo.doa.repositories.ReclamationRepository;
import com.backend.pfe.demo.web.controllers.requests.AgentUpdateReclamationResquest;
import com.backend.pfe.demo.web.controllers.requests.UpdateAgentProfilRequest;
import com.backend.pfe.demo.web.controllers.responses.AgentChargeResponse;
import com.backend.pfe.demo.web.controllers.responses.AgentUpdateReclamationResponse;
import com.backend.pfe.demo.web.controllers.responses.GetReclamationAgentResponse;
import com.backend.pfe.demo.web.controllers.responses.InteractionResponse;
import com.backend.pfe.demo.web.controllers.responses.UpdateAgentProfileResponse;

import lombok.RequiredArgsConstructor;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
@RequestMapping("/api/agent")
public class AgentControler {

    private final AgentRepository agentRepository;
    private final ReclamationRepository reclamationRepository;
    private final ReclamationInteractionRepository interactionRepository;
    private final PasswordEncoder passwordEncoder;
    private final TaskService taskService;
    // ════════════════════════════════════════════════════════
    // PROFIL
    // ════════════════════════════════════════════════════════

    @GetMapping("/{email}/getProfile")
    public ResponseEntity<Agent> getProfile(@PathVariable String email) {
        Optional<Agent> agent = agentRepository.findByEmail(email);
        if (agent.isPresent()) return ResponseEntity.ok(agent.get());
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{email}/update-profile")
    public ResponseEntity<UpdateAgentProfileResponse> updateProfile(
            @PathVariable String email,
            @RequestBody UpdateAgentProfilRequest request) {

        Agent agent = agentRepository.findByEmail(email).orElse(null);
        if (agent == null) return ResponseEntity.notFound().build();

        agent.setNom(request.getNom());
        agent.setPrenom(request.getPrenom());
        agent.setCin(request.getCin());
        agent.setEmail(request.getEmail());

        if (request.getNewPassword() != null && !request.getNewPassword().isBlank()) {
            if (!passwordEncoder.matches(request.getOldPassword(), agent.getPassword())) {
                return ResponseEntity.badRequest().body(null);
            }
            agent.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }

        agentRepository.save(agent);
        return ResponseEntity.ok(new UpdateAgentProfileResponse(
                agent.getNom(), agent.getPrenom(), agent.getCin(), agent.getEmail()));
    }

    // ════════════════════════════════════════════════════════
    // RÉCLAMATIONS — Lecture & Modification
    // ════════════════════════════════════════════════════════

    @GetMapping("/{email}/status")
    public ResponseEntity<List<String>> getStatus(@PathVariable String email) {
        List<String> status = reclamationRepository.getStatus(email);
        if (status.isEmpty()) return ResponseEntity.noContent().build();
        return ResponseEntity.ok(status);
    }

    @GetMapping("/{email}/getAssignedReclamations")
    public List<GetReclamationAgentResponse> getReclamation(@PathVariable String email) {
        List<Reclamation> reclamations = reclamationRepository.findByAgentEmail(email);
        List<GetReclamationAgentResponse> responses = new ArrayList<>();

        for (Reclamation r : reclamations) {
            GetReclamationAgentResponse rec = new GetReclamationAgentResponse();
            rec.setReference(r.getRef());
            rec.setNum_concerne(r.getClient().getNumero());
            rec.setNature(r.getNature().toString());
            rec.setCategorie(r.getCategorie().toString());
            rec.setStatut(r.getStatut().toString());
            rec.setPriorite(r.getPriorite().toString());
            rec.setDate_creation(r.getDate_Creation());
            rec.setDescription(r.getDescription());
            rec.setCommentaire_ag(r.getCommentaire_ag());
            rec.setNum_mobile(r.getNum_mobile());
            rec.setNom(r.getClient().getNom());
            rec.setPrenom(r.getClient().getPrenom());
            rec.setEmail(r.getClient().getEmail());
            rec.setAdresse(r.getClient().getAdresse());
            responses.add(rec);
        }
        return responses;
    }

    @Loggable(action = "TRAITEMENT_RECLAMATION", entite = "RECLAMATION",
              details = "Modification d'une réclamation par un agent")
    @PutMapping("/{reference}/update-reclamation")
    public ResponseEntity<AgentUpdateReclamationResponse> updateReclamation(
            @PathVariable String reference,
            @RequestBody AgentUpdateReclamationResquest req) {

        Reclamation rec = reclamationRepository.findById(reference).orElse(null);
        if (rec == null) return ResponseEntity.notFound().build();

        rec.setNature(req.getNature());
        rec.setCategorie(req.getCategorie());
        rec.setStatut(req.getStatut());
        rec.setPriorite(req.getPriorite());
        rec.setCommentaire_ag(req.getCommentaire_ag());
        rec.setDescription(req.getDescription());
        reclamationRepository.save(rec);
         if (req.getStatut() == Statuts.CLOTURE) {

            Task task = taskService.createTaskQuery()
                    // variable process
                    .processVariableValueEquals( "reference",rec.getRef())
                    // ID exact de la UserTask BPMN
                    .taskDefinitionKey("Activity_1tugbkh")
                    .singleResult();
            if (task != null) {
                taskService.complete(
                        task.getId(),
                        Map.of(
                                "reference", rec.getRef(),
                                "num_mobile", rec.getNum_mobile()
                        )
                );
            }
        }
        return ResponseEntity.ok(new AgentUpdateReclamationResponse(
                rec.getNature(), rec.getCategorie(), rec.getStatut(),
                rec.getPriorite(), rec.getDescription(), rec.getCommentaire_ag()));
    }

    @Loggable(action = "SUPPRESSION_RECLAMATION", entite = "RECLAMATION",
              details = "Suppression d'une réclamation par un agent")
    @DeleteMapping("/{reference}/delete-reclamation")
    public ResponseEntity<?> deleteReclamation(@PathVariable String reference) {
        if (!reclamationRepository.existsById(reference)) return ResponseEntity.notFound().build();
        reclamationRepository.deleteById(reference);
        return ResponseEntity.ok().build();
    }

    // ════════════════════════════════════════════════════════
    // ORIENTATION — Manager vers Agent
    // ════════════════════════════════════════════════════════

        @GetMapping("/{email}/getServiceAgents")
        public ResponseEntity<List<AgentChargeResponse>> getTeamAgents(@PathVariable String email) {

            Agent manager = agentRepository.findByEmail(email).orElse(null);
            if (manager == null) return ResponseEntity.notFound().build();

            List<Object[]> results = agentRepository
                    .findAgentsWithLoadByService(manager.getService_concerne());

            List<AgentChargeResponse> response = results.stream().map(row -> {
                Agent a     = (Agent) row[0]; // safe : vient de JPQL, pas d'un proxy lazy
                Long  count = (Long)  row[1];

                String dispo;
                if      (count == 0) dispo = "LIBRE";
                else if (count <= 3) dispo = "CHARGE";
                else                 dispo = "SURCHARGE";

                return new AgentChargeResponse(
                        a.getId(), a.getNom(), a.getPrenom(),
                        a.getEmail(), a.getAgentType(), count, dispo);
            }).toList();

            return ResponseEntity.ok(response);
        }

        @Loggable(action = "ORIENTATION_RECLAMATION", entite = "RECLAMATION",
                details = "Orientation d'une réclamation par le manager vers un agent")
        @PutMapping("/{reference}/orienter")
        public ResponseEntity<?> orienterReclamation( @PathVariable String reference, @RequestParam String agentEmail, @RequestParam String motif) {

            Reclamation rec = reclamationRepository.findById(reference).orElse(null);
            if (rec == null) return ResponseEntity.notFound().build();

            Agent agentCible = agentRepository.findByEmail(agentEmail).orElse(null);
            if (agentCible == null) return ResponseEntity.notFound().build();

            String managerEmail = rec.getAgent().getEmail();
            Agent manager = agentRepository.findByEmail(managerEmail).orElse(null);
            if (manager == null) return ResponseEntity.notFound().build();

            rec.setAgent(agentCible);
            rec.setStatut(Statuts.EN_COUR);
            reclamationRepository.save(rec);

            sauvegarderInteraction(rec, manager, AgentType.MANAGER, EventType.ORIENTATION, motif);

            return ResponseEntity.ok().build();
        }

        // ════════════════════════════════════════════════════════
        // RETOUR AU MANAGER — Agent vers Manager
        // ════════════════════════════════════════════════════════

        @Loggable(action = "RETOUR_MANAGER", entite = "RECLAMATION",
                details = "Retour d'une réclamation au manager par un agent")
        @PutMapping("/{reference}/retourner-manager")
        public ResponseEntity<?> retournerAuManager(
                @PathVariable String reference,
                @RequestParam String motif) {

            Reclamation rec = reclamationRepository.findById(reference).orElse(null);
            if (rec == null) return ResponseEntity.notFound().build();

            // Email du proxy safe → recharge l'agent réel depuis le repo
            String agentEmail = rec.getAgent().getEmail();
            Agent agentActuel = agentRepository.findByEmail(agentEmail).orElse(null);
            if (agentActuel == null) return ResponseEntity.notFound().build();

            Agent manager = agentRepository
                    .findManagerByService(agentActuel.getService_concerne())
                    .orElse(null);
            if (manager == null) return ResponseEntity.notFound().build();

            rec.setAgent(manager);
            rec.setStatut(Statuts.ASSIGNE);
            reclamationRepository.save(rec);

            sauvegarderInteraction(rec, agentActuel, agentActuel.getAgentType(),
                    EventType.RETOUR_MANAGER, motif);

            return ResponseEntity.ok().build();
        }

    // ════════════════════════════════════════════════════════
    // INTERACTIONS — Timeline + Table globale
    // ════════════════════════════════════════════════════════

    // Timeline d'UNE réclamation (modal détails)
    @GetMapping("/{reference}/interactions")
    public ResponseEntity<List<InteractionResponse>> getInteractions(
            @PathVariable String reference) {

        List<ReclamationInteraction> list =
                interactionRepository.findByReclamationRefOrderByDateAsc(reference);

        List<InteractionResponse> response = list.stream().map(i -> new InteractionResponse(
                i.getId(),
                i.getMessage(),
                i.getDate(),
                i.getAuteurType().toString(),
                i.getEventType().toString(),
                i.getAuteur().getNom() + " " + i.getAuteur().getPrenom(),
                i.getAuteur().getEmail(),
                i.getReclamation().getRef()  // ← référence réclamation (8ème paramètre)
        )).toList();

        return ResponseEntity.ok(response);
    }

    // TOUTES les interactions du service (composant table globale)
    @GetMapping("/{email}/all-interactions")
    public ResponseEntity<List<InteractionResponse>> getAllInteractions(
            @PathVariable String email) {

        Agent agent = agentRepository.findByEmail(email).orElse(null);
        if (agent == null) return ResponseEntity.notFound().build();

        List<ReclamationInteraction> list =
                interactionRepository.findByServiceOrderByDateDesc(
                        agent.getService_concerne());

        List<InteractionResponse> response = list.stream().map(i -> new InteractionResponse(
                i.getId(),
                i.getMessage(),
                i.getDate(),
                i.getAuteurType().toString(),
                i.getEventType().toString(),
                i.getAuteur().getNom() + " " + i.getAuteur().getPrenom(),
                i.getAuteur().getEmail(),
                i.getReclamation().getRef()  // ← référence réclamation (8ème paramètre)
        )).toList();

        return ResponseEntity.ok(response);
    }

    // ════════════════════════════════════════════════════════
    // STATS
    // ════════════════════════════════════════════════════════

    @GetMapping("/{id}/getStats")
    public ResponseEntity<?> getStats(@PathVariable String id) {
        if (!agentRepository.existsById(id)) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(reclamationRepository.getStats(id));
    }

    @GetMapping("/stats/line")
    public List<Object[]> getStatsLine(
            @RequestParam String agentId,
            @RequestParam String startDate,
            @RequestParam String endDate) {
        return reclamationRepository.getLineStats(agentId, startDate, endDate);
    }

    // ════════════════════════════════════════════════════════
    // HELPER PRIVÉ
    // ════════════════════════════════════════════════════════

    /**
     * Sauvegarde une interaction dans la timeline d'une réclamation.
     * Paramètre auteur : Agent (et non User) car l'entité ReclamationInteraction
     * a été mise à jour avec "private Agent auteur" au lieu de "private User auteur".
     * Cela évite les problèmes de HibernateProxy et les casts.
     */
    private void sauvegarderInteraction(
            Reclamation reclamation,
            Agent auteur,              // ← Agent directement, pas User
            AgentType auteurType,
            EventType eventType,
            String message) {

        ReclamationInteraction interaction = ReclamationInteraction.builder()
                .reclamation(reclamation)
                .auteur(auteur)
                .auteurType(auteurType)
                .eventType(eventType)
                .message(message)
                .date(LocalDateTime.now())
                .build();

        interactionRepository.save(interaction);
    }
}