package com.backend.pfe.demo.web.controllers;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.apache.http.HttpStatus;
import org.camunda.bpm.engine.RuntimeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.backend.pfe.demo.business.services.WorkflowService;
import com.backend.pfe.demo.config.Loggable;
import com.backend.pfe.demo.doa.entities.Client;
import com.backend.pfe.demo.doa.entities.Reclamation;
import com.backend.pfe.demo.doa.repositories.ClientRepository;
import com.backend.pfe.demo.doa.repositories.ReclamationRepository;
import com.backend.pfe.demo.web.controllers.requests.ReclamationRequest;
import com.backend.pfe.demo.web.controllers.requests.UpdateProfilRequest;
import com.backend.pfe.demo.web.controllers.requests.UpdateReclamationRequest;
import com.backend.pfe.demo.web.controllers.responses.GetHistoryResponse;
import com.backend.pfe.demo.web.controllers.responses.GetReclamationResponse;
import com.backend.pfe.demo.web.controllers.responses.UpdateProfilResponse;
import com.backend.pfe.demo.web.controllers.responses.UpdateReclamationResponse;

import lombok.RequiredArgsConstructor;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
@RequestMapping("/api/client")
public class ClientControler {
    private final RuntimeService runtimeService;
    private final ReclamationRepository reclamationRepository;
    private final ClientRepository clientRepository;
    private final WorkflowService workflowService;
    @GetMapping("/{numero}/stats")
    public List<String> getStats(@PathVariable Integer numero){
        List<String> stats = new ArrayList<>();
        stats = reclamationRepository.getStats(numero);
        return stats;
    }
    @Loggable(action = "DEPOT_RECLAMATION", entite = "RECLAMATION", details = "Dépôt d'une nouvelle réclamation")
    @PostMapping("/reclamate")
    public ResponseEntity<String> Reclamate(@RequestBody ReclamationRequest req){
        boolean isSpam = workflowService.checkSpam(req.getDescription());
        if (isSpam) {
        return ResponseEntity
            .badRequest()
            .body("Réclamation rejetée : contenu invalide ou spam");
        }
        Map<String, Object> vars = new HashMap<>();
        vars.put("num_concerne", req.getNum_concerne());
        vars.put("num_mobile", req.getNum_mobile());
        vars.put("description", req.getDescription());
        
        runtimeService.startProcessInstanceByKey("reclamation_process", vars);
        return ResponseEntity.accepted().body("Réclamation envoyée avec succès");
    }
    @GetMapping("/getReclamation/{reference}")
    public ResponseEntity<GetReclamationResponse> searchReclamation(@PathVariable String reference){
    Optional<Reclamation> reclamationOpt = reclamationRepository.findById(reference);

    if (reclamationOpt.isEmpty()) {
        return ResponseEntity.status(HttpStatus.SC_NOT_FOUND).body(null);
    }
    Reclamation reclamation = reclamationOpt.get();
    GetReclamationResponse res = new GetReclamationResponse();
    res.setReference(reclamation.getRef());
    res.setNum_concerne(reclamation.getClient().getNumero().toString());
    res.setNum_mobile(reclamation.getNum_mobile().toString());
    res.setNature(reclamation.getNature().toString());
    res.setStatut(reclamation.getStatut().toString());

    return ResponseEntity.ok(res);
    }
    @GetMapping("/{numero}/history")
    public List<GetHistoryResponse> getHistory(@PathVariable Integer numero){
        List<Reclamation> reclamations = reclamationRepository.findByNumConcerne(numero);
        List<GetHistoryResponse> responses = new ArrayList<>();
        for(Reclamation r : reclamations){
            GetHistoryResponse res = new GetHistoryResponse();
            res.setReference(r.getRef());
            res.setCategorie(r.getCategorie().toString());
            res.setDate_creation(r.getDate_Creation());
            res.setDescription(r.getDescription());
            res.setNature(r.getNature().toString());
            res.setNum_mobile(r.getNum_mobile());
            res.setNum_concerne(r.getClient().getNumero());
            res.setStatut(r.getStatut().toString());
            responses.add(res);
        }
        return responses;
    }
    @Loggable(action = "SUPPRESSION", entite = "RECLAMATION", details = "Suppression d'une réclamation par le client")

    @DeleteMapping("/{reference}/delete-reclamation")
    public ResponseEntity<?> deleteReclamation(@PathVariable String reference){
        boolean exist = reclamationRepository.existsById(reference);
        if(exist){
            reclamationRepository.deleteById(reference);
            return ResponseEntity.ok().build();
        }
        else{
            return ResponseEntity.notFound().build();
        } 
    }
    @Loggable(action = "MODIFICATION_RECLAMATION", entite = "RECLAMATION", details = "Modification d'une réclamation par le client")
    @PutMapping("/{reference}/update-reclamation")
    public ResponseEntity<UpdateReclamationResponse> updateReclamation(@PathVariable String reference , @RequestBody UpdateReclamationRequest req){
        Reclamation rec = reclamationRepository.findById(reference).orElse(null);
        if(rec == null){
            return ResponseEntity.notFound().build();
        }
        rec.setDescription(req.getDescription());
        rec.setNum_mobile(req.getNum_mobile());
        reclamationRepository.save(rec);

        UpdateReclamationResponse resp = new UpdateReclamationResponse( rec.getRef(),
        rec.getNum_mobile(),
        rec.getDescription()
    );
        return ResponseEntity.ok().body(resp);  
    }
    @GetMapping("/{numero}/getProfile")
    public ResponseEntity<Client> getProfile(@PathVariable Integer numero){
    Optional<Client> client = clientRepository.findById(numero);

    if(client.isPresent()){
        return ResponseEntity.ok(client.get());
    }
    return ResponseEntity.notFound().build();
    }

    @PutMapping("/{numero}/update-profile")
    public ResponseEntity<UpdateProfilResponse> updateProfile(@PathVariable Integer numero , @RequestBody UpdateProfilRequest request ){
        Client client = clientRepository.findById(numero).orElse(null);
        if(client == null){
            return ResponseEntity.notFound().build();
        }
        client.setNom(request.getNom());
        client.setPrenom(request.getPrenom());
        client.setAdresse(request.getAdresse());
        client.setAge(request.getAge());
        client.setEmail(request.getEmail());
        clientRepository.save(client);

        UpdateProfilResponse res = new UpdateProfilResponse(client.getNom(),client.getPrenom(),client.getEmail(),client.getAdresse(),client.getAge());
        return ResponseEntity.ok().body(res);
    }
}
