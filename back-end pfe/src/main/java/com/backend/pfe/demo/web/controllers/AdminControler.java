package com.backend.pfe.demo.web.controllers;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.backend.pfe.demo.config.Loggable;
import com.backend.pfe.demo.doa.entities.Admin;
import com.backend.pfe.demo.doa.entities.Agent;
import com.backend.pfe.demo.doa.entities.Client;
import com.backend.pfe.demo.doa.entities.Reclamation;
import com.backend.pfe.demo.doa.entities.Roles;
import com.backend.pfe.demo.doa.entities.User;
import com.backend.pfe.demo.doa.repositories.AdminRepository;
import com.backend.pfe.demo.doa.repositories.AgentRepository;
import com.backend.pfe.demo.doa.repositories.ClientRepository;
import com.backend.pfe.demo.doa.repositories.ReclamationRepository;
import com.backend.pfe.demo.doa.repositories.UserRepository;
import com.backend.pfe.demo.web.controllers.requests.UpdateAdminProfileRequest;
import com.backend.pfe.demo.web.controllers.requests.UpdateAdminRequest;
import com.backend.pfe.demo.web.controllers.requests.UpdateAgentRequest;
import com.backend.pfe.demo.web.controllers.requests.UpdateClientRequest;
import com.backend.pfe.demo.web.controllers.responses.UpdateAdminProfileResponse;

import lombok.RequiredArgsConstructor;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
@RequestMapping("/api/admin")
public class AdminControler {

    private final AdminRepository adminRepository;
    private final ClientRepository clientRepository;
    private final UserRepository userRepository;
    private final ReclamationRepository reclamationRepository;
    private final AgentRepository agentRepository;

    private final PasswordEncoder passwordEncoder;

    @GetMapping("/{email}/getProfile")
    public ResponseEntity<Admin> getProfile(@PathVariable String email){
        Optional<Admin> admin = adminRepository.findByEmail(email);
        if (admin.isPresent()) {
            return ResponseEntity.ok(admin.get());
        }
        else{
            return ResponseEntity.notFound().build();
        }
    }
    @PutMapping("/{email}/update-profile")
    public ResponseEntity<?> updateProfile( @PathVariable String email, @RequestBody UpdateAdminProfileRequest request) {
        Admin admin = adminRepository.findByEmail(email).orElse(null);
        if (admin == null) {
            return ResponseEntity.notFound().build();
        }
        admin.setNom(request.getNom());
        admin.setPrenom(request.getPrenom());
        admin.setCin(request.getCin());
        admin.setEmail(request.getEmail());

        if (request.getNewPassword() != null && !request.getNewPassword().isEmpty()) {
            if (request.getOldPassword() == null ||
                !passwordEncoder.matches(request.getOldPassword(), admin.getPassword())) {
                return ResponseEntity.badRequest().body("Ancien mot de passe incorrect");
            }
            admin.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }
        adminRepository.save(admin);
        UpdateAdminProfileResponse response =
                new UpdateAdminProfileResponse(
                        admin.getNom(),
                        admin.getPrenom(),
                        admin.getCin(),
                        admin.getEmail()
                );
        return ResponseEntity.ok(response);
    }
   @GetMapping("/getStats")
    public Map<String, Long> getKpisStats() {
        Map<String, Long> stats = new HashMap<>();

        stats.put("clients", clientRepository.countClients());
        stats.put("agents", userRepository.countAgents());
        stats.put("reclamations", reclamationRepository.CountReclamations());
        stats.put("notClotured", reclamationRepository.countNotCloturedReclamations());
        return stats;
    }
    @GetMapping("/AcountStats")
    public Map<String, Long> getAcountStats() {
        Map<String, Long> stats = new HashMap<>();
        List<Object[]> listClients = clientRepository.countClientsByStatut();
        List<Object[]> listUsers   = userRepository.countUsersByStatut();
        long totalActif    = 0L;
        long totalSuspendu = 0L;

        for (Object[] row : listClients) {
            String statut = (String) row[0];
            Long   count  = (Long)   row[1];
            if ("ACTIF".equalsIgnoreCase(statut)) {
                totalActif    += count;
            } else if ("SUSPENDUE".equalsIgnoreCase(statut)) {
                totalSuspendu += count;
            }
        }

        for (Object[] row : listUsers) {
            String statut = (String) row[0];
            Long   count  = (Long)   row[1];
            if ("ACTIF".equalsIgnoreCase(statut)) {
                totalActif    += count;
            } else if ("SUSPENDUE".equalsIgnoreCase(statut)) {
                totalSuspendu += count;
            }
        }
        stats.put("ACTIF",    totalActif);
        stats.put("SUSPENDUE", totalSuspendu);
        return stats;
    }
    @GetMapping("/AgentsStats")
    public Map<String, Long> getAgentsStat() {

    List<Object[]> result = userRepository.countAgentsByService();
    Map<String, Long> stats = new HashMap<>();

    for(Object[] row : result){
        String service;
        if (row[0] != null) {
            service = row[0].toString();
        } else {
            service = "AUTRE";
        }   
        Long count = (Long) row[1];
        stats.put(service, count);
}
    return stats;
    }

    @GetMapping("/GetClients")
    public ResponseEntity<?> getClients() {
        List<Client> clients = clientRepository.findAll();
        if (clients.isEmpty()) {
            return ResponseEntity.status(204).build(); 
        }
        return ResponseEntity.ok(clients);
    }

    @GetMapping("/GetUsers")
    public ResponseEntity<?> getUsers() {
        List<User> users = userRepository.findAll();
        if (users.isEmpty()) {
            return ResponseEntity.status(204).build(); 
        }
        return ResponseEntity.ok(users);
    }
    @Loggable(action = "CREATION_CLIENT", entite = "CLIENT", details = "Création d'un nouveau client")
    @PostMapping("/createClient")
    public ResponseEntity<?> createClient(@RequestBody Client client) {
        if (client.getNumero() != null && clientRepository.existsById(client.getNumero())) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body("Client avec le meme numero déjà existant");
        }

    Client savedClient = clientRepository.save(client);

    return ResponseEntity.ok(savedClient);
    }

    @PutMapping("/{numero}/updateClient")
        public ResponseEntity<?> updateClient(@PathVariable Integer numero, @RequestBody UpdateClientRequest req) {
        Optional<Client> c = clientRepository.findById(numero);

        if (c.isEmpty()) {
            return ResponseEntity.status(404).body("Client introuvable");
        }

        Client client = c.get();

        client.setNom(req.getNom());
        client.setPrenom(req.getPrenom());
        client.setAge(req.getAge());
        client.setCin(req.getCin());
        client.setAdresse(req.getAdresse());
        client.setEmail(req.getEmail());
        client.setStatut(req.getStatut());

        clientRepository.save(client);
        return ResponseEntity.ok(client);
        }
    @Loggable(action = "SUPPRESSION_AGENT", entite = "AGENT", details = "Suppression d'un agent")
    @DeleteMapping("/{numero}/deleteClient")
    public ResponseEntity<?> deleteClient(@PathVariable Integer numero){
        if (!clientRepository.existsById(numero)) {
            return ResponseEntity.notFound().build();
        }
        clientRepository.deleteById(numero);
    return ResponseEntity.ok("Client supprimé avec succès");
    }
    @GetMapping("/GetAgents")
    public ResponseEntity<?> getAgents() {
        List<Agent> agents = agentRepository.findAll();
        if (agents.isEmpty()) {
            return ResponseEntity.status(204).build(); 
        }
        return ResponseEntity.ok(agents);
    }
    @Loggable(action = "CREATION_AGENT", entite = "AGENT", details = "Création d'un nouvel agent")
    @PostMapping("/createAgent")
    public ResponseEntity<?> createAgent(@RequestBody Agent agent) {

        if (agent.getId() != null && agentRepository.existsById(agent.getId())) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body("Agent avec le meme identifiant déjà existant");
        }
        agent.setPassword(passwordEncoder.encode(agent.getPassword()));        
        agent.setRole(Roles.AGENT);
        Agent savedAgent = agentRepository.save(agent);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedAgent);
    }

    @PutMapping("/{id}/updateAgent")
    public ResponseEntity<?> updateAgent(@PathVariable String id, @RequestBody UpdateAgentRequest req) {
    Optional<Agent> optional = agentRepository.findById(id);

    if (optional.isEmpty()) {
        return ResponseEntity.status(404).body("Agent introuvable");
    }
    Agent ag = optional.get();

    if (req.getNewPassword() != null && !req.getNewPassword().isEmpty()) {

        if (req.getOldPassword() == null || req.getOldPassword().isEmpty()) {
            return ResponseEntity.badRequest().body("Ancien mot de passe obligatoire");
        }

        if (!passwordEncoder.matches(req.getOldPassword(), ag.getPassword())) {
            return ResponseEntity.badRequest().body("Ancien mot de passe incorrect");
        }

        ag.setPassword(passwordEncoder.encode(req.getNewPassword()));

    }
    // Si aucun nouveau mot de passe fourni , on garde l'existant
    ag.setNom(req.getNom());
    ag.setPrenom(req.getPrenom());
    ag.setEmail(req.getEmail());
    ag.setCin(req.getCin());
    ag.setStatut(req.getStatut());
    ag.setService_concerne(req.getService_concerne());

    agentRepository.save(ag);
    return ResponseEntity.ok(ag);
    }
    @Loggable(action = "SUPPRESSION_AGENT", entite = "AGENT", details = "Suppression d'un agent")
    @DeleteMapping("/{id}/deleteAgent")
    public ResponseEntity<?> deleteAgent(@PathVariable String id){

    Agent agent = agentRepository.findById(id)
        .orElseThrow(() -> new RuntimeException("Agent introuvable"));

    // Détacher l’agent des réclamations
    List<Reclamation> recs = reclamationRepository.findByAgent(id);

    for (Reclamation r : recs) {
        r.setAgent(null);
    }
    reclamationRepository.saveAll(recs);
    agentRepository.delete(agent);
    return ResponseEntity.ok("Agent supprimé");
    }
    @GetMapping("/GetAdmins")
    public ResponseEntity<?> getAdmins() {
        List<Admin> admins = adminRepository.findAll();
        if (admins.isEmpty()) {
            return ResponseEntity.status(204).build(); 
        }
        return ResponseEntity.ok(admins);
    }
    @Loggable(action = "ADMIN", entite = "ADMIN", details = "Création d'un nouvel admin")
    @PostMapping("/createAdmin")
    public ResponseEntity<?> createAdmin(@RequestBody Admin admin) {

        if (admin.getId() != null && adminRepository.existsById(admin.getId())) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body("admin avec le meme identifiant déjà existant");
        }
        admin.setPassword(passwordEncoder.encode(admin.getPassword()));        
        admin.setRole(Roles.ADMIN);
        Admin savedAdmin = adminRepository.save(admin);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedAdmin);
    }
    @PutMapping("/{id}/updateAdmin")
    public ResponseEntity<?> updateAdmin(@PathVariable String id, @RequestBody UpdateAdminRequest req) {
    Optional<Admin> optional = adminRepository.findById(id);

    if (optional.isEmpty()) {
        return ResponseEntity.status(404).body("Admin introuvable");
    }
    Admin ad = optional.get();

    if (req.getNewPassword() != null && !req.getNewPassword().isEmpty()) {

        if (req.getOldPassword() == null || req.getOldPassword().isEmpty()) {
            return ResponseEntity.badRequest().body("Ancien mot de passe obligatoire");
        }

        if (!passwordEncoder.matches(req.getOldPassword(), ad.getPassword())) {
            return ResponseEntity.badRequest().body("Ancien mot de passe incorrect");
        }

        ad.setPassword(passwordEncoder.encode(req.getNewPassword()));

    }
    // Si aucun nouveau mot de passe fourni , on garde l'existant
    ad.setNom(req.getNom());
    ad.setPrenom(req.getPrenom());
    ad.setEmail(req.getEmail());
    ad.setCin(req.getCin());
    ad.setStatut(req.getStatut());
    ad.setIs_super(req.getIs_super());

    adminRepository.save(ad);
    return ResponseEntity.ok(ad);
    }

    @Loggable(action = "SUPPRESSION_ADMIN", entite = "ADMIN", details = "Suppression d'un admin")
    @DeleteMapping("/{id}/deleteAdmin")
    public ResponseEntity<?> deleteAdmin(@PathVariable String id){
        Admin admin = adminRepository.findById(id)
        .orElseThrow(() -> new RuntimeException("Admin introuvable"));
        adminRepository.delete(admin);
        return ResponseEntity.ok("Admin supprimé");
    }
    @GetMapping("/stats/line")
    public List<Object[]> getStatsLine( @RequestParam String startDate,@RequestParam String endDate) {
    return reclamationRepository.getGlobalLineStats( startDate, endDate);
    }

    @GetMapping("/stats/bar")
    public List<Object[]> getBarStats(){
        return reclamationRepository.getGlobalBarStats();
    }

    @GetMapping("/stats/donut")
    public Map<String, Long> getClientsCategorie() {
        List<String> numeros = clientRepository.findAllNumeroContrats();
        long countFixe = 0;
        long countMobile = 0;
        long countAutre = 0;
        for (String num : numeros) {
            if (num != null) {
                if (num.startsWith("7")) {
                    countFixe++;
                } else if (num.startsWith("9")) {
                    countMobile++;
                } else {
                    countAutre++;
                }
            }
        }
        Map<String, Long> result = new HashMap<>();
        result.put("fixe", countFixe);
        result.put("mobile", countMobile);
        result.put("autre", countAutre);
        return result;
    }

    @GetMapping("/stats/donut-address")
    public Map<String, Long> getClientsByAddress() {
        List<Object[]> results = clientRepository.findAllClientAdresses();
        Map<String, Long> map = new HashMap<>();

        for (Object[] row : results) {
            String adresse = (String) row[0];
            Long count = (Long) row[1];
            map.put(adresse, count);
        }
        return map;
    }
    
}


