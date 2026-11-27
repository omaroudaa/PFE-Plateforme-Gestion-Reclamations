package com.backend.pfe.demo.business.services;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.backend.pfe.demo.doa.entities.Client;
import com.backend.pfe.demo.doa.entities.Reclamation;
import com.backend.pfe.demo.doa.entities.User;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Categories;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Natures;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Priorites;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Services_con;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Statuts;
import com.backend.pfe.demo.doa.repositories.ClientRepository;
import com.backend.pfe.demo.doa.repositories.ReclamationRepository;
import com.backend.pfe.demo.doa.repositories.UserRepository;
import com.backend.pfe.demo.web.controllers.requests.ReclamationRequest;
import com.backend.pfe.demo.web.controllers.responses.ClassificatorResponse;
import com.twilio.Twilio;

import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;


@Slf4j
@RequiredArgsConstructor
@Service
public class WorkflowService {
    private final RestTemplate restTemplate;
    private final ReclamationRepository repository;
    private final ClientRepository clientRepository;
    private final ReclamationRepository reclamationRepository;
    private final UserRepository userRepository;
    private final JavaMailSender mailSender;

    @Value("${spam.url}")
    private String spamUrl;

    public boolean checkSpam(String description) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> req =
            new HttpEntity<>(Map.of("description", description), headers);
        ResponseEntity<Map> res =
            restTemplate.postForEntity(spamUrl, req, Map.class);
        if (!res.getStatusCode().is2xxSuccessful() || res.getBody() == null) {
            // en cas d'erreur Flask : on laisse passer pour ne pas bloquer le client
            return true;
        }
        return (Boolean) res.getBody().getOrDefault("is_spam", false);
    }

    public void saveReclamaion(ReclamationRequest request , ClassificatorResponse r ,String ref ){
        Reclamation reclamation = new Reclamation();
        reclamation.setRef(ref);
        reclamation.setNature(Natures.valueOf(r.getNature()));
        reclamation.setCategorie(Categories.valueOf(r.getCategorie()));
        reclamation.setDate_Creation(r.getDateCreation());
        reclamation.setService_concerne(Services_con.valueOf(r.getService()));
        reclamation.setPriorite(Priorites.valueOf(r.getPriorite()));
        reclamation.setStatut(Statuts.valueOf(r.getStatut()));
        reclamation.setDescription(r.getDescription());
        reclamation.setNum_mobile(request.getNum_mobile());
        reclamation.setAgent(null);
        Client client = clientRepository
        .findById(request.getNum_concerne())
        .orElseThrow(() -> new RuntimeException("Client introuvable"));
        reclamation.setClient(client);
        repository.save(reclamation);
    }

    public String generateReference(){
    return "REC-" +UUID.randomUUID().toString().substring(0,6).toUpperCase();
    }
    @Value("${classificator.url}")
    private String classificatorUrl;
    public ClassificatorResponse classify(String description){
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> req =
        new HttpEntity<>(Map.of("description", description), headers);

        ResponseEntity<ClassificatorResponse> res =
        restTemplate.postForEntity(classificatorUrl, req, ClassificatorResponse.class); 
        
         if (!res.getStatusCode().is2xxSuccessful() || res.getBody() == null) {
            throw new RuntimeException("Classifier API failed: " + res.getStatusCode());
        }
        return res.getBody();
    }

    public User affectAgent(String reference){
         Reclamation rec = reclamationRepository.findById(reference)
         .orElseThrow(() -> new RuntimeException("Réclamation introuvable: " + reference));
         User agent = userRepository.assignAgent(rec.getService_concerne()).get(0);
         rec.setAgent(agent);
         reclamationRepository.save(rec);
         return agent;
    }
    @Value("${twilio.accountSid}")
   private String accountSid;

   @Value("${twilio.authToken}")
   private String authToken;

   @Value("${twilio.from}")
   private String from;

   @PostConstruct
   void initTwilio() {
    Twilio.init(accountSid, authToken);
  }

  public String sendSms(String to, String text) {
    /* 
    
    Message msg = Message.creator(
        new PhoneNumber(to),
        new PhoneNumber(from),
        text
    ).create();
    return msg.getSid();*/
    return null;
  }

  // (optionnel) helper si tes numéros sont tunisien 8 chiffres
  public String toE164TN(String mobile) {
    String m = mobile.replaceAll("\\s+", "");
    if (m.startsWith("+")) return m;
    if (m.startsWith("216")) return "+" + m;
    return "+216" + m;
  }

 public void sendMailAgent(String reference) {

    log.info("=== sendMailAgent appelé pour : {}", reference);

    Reclamation rec = reclamationRepository.findById(reference)
        .orElseThrow(() -> new RuntimeException("Réclamation introuvable : " + reference));

    log.info("=== Priorité lue en base : {}", rec.getPriorite());
    log.info("=== Statut lu en base : {}", rec.getStatut());

    if (rec.getPriorite() != Priorites.HAUTE) {
        log.info("=== STOP : priorité pas HAUTE, mail non envoyé");
        return;
    }

    if (rec.getStatut() == Statuts.RESOLUT || rec.getStatut() == Statuts.CLOTURE ||rec.getStatut() == Statuts.EN_COUR) {
        log.info("=== STOP : réclamation déjà traitée, mail non envoyé");
        return;
    }

    User agent = rec.getAgent();
    if (agent == null) {
        log.warn("=== STOP : aucun agent assigné");
        return;
    }

    log.info("=== Envoi mail à : {}", agent.getEmail());

    SimpleMailMessage message = new SimpleMailMessage();
    message.setTo(agent.getEmail());
    message.setSubject("⚠️ Réclamation priorité HAUTE non traitée depuis 24h");
    message.setText(
        "Cher agent TT " + agent.getNom() + ",\n\n" +
        "La réclamation suivante n'a pas été traitée depuis plus de 24 heures :\n\n" +
        "  - Référence   : " + rec.getRef()           + "\n" +
        "  - Catégorie   : " + rec.getCategorie()     + "\n" +
        "  - Priorité    : " + rec.getPriorite()      + "\n" +
        "  - Description : " + rec.getDescription()   + "\n" +
        "  - Date créée  : " + rec.getDate_Creation() + "\n\n" +
        "Merci de la traiter dans les plus brefs délais.\n\n" +
        "Cordialement,\nSystème de gestion — Tunisie Telecom"
    );

    mailSender.send(message);
    log.info("=== Mail envoyé avec succès ✅");
}
}
