package com.backend.pfe.demo.bpmn;

import java.time.LocalDateTime;

import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.stereotype.Component;

import com.backend.pfe.demo.business.services.WorkflowService;
import com.backend.pfe.demo.web.controllers.requests.ReclamationRequest;
import com.backend.pfe.demo.web.controllers.responses.ClassificatorResponse;

import lombok.RequiredArgsConstructor;
@RequiredArgsConstructor
@Component("SaveReclamationDelegate")
public class SaveReclamationDelegate implements JavaDelegate {
    private final WorkflowService workflowService;
    public void execute(DelegateExecution execution){
        String description =(String)execution.getVariable("description");
        Integer numConcerne =(Integer)execution.getVariable("num_concerne");
        Integer numMobile = (Integer)execution.getVariable("num_mobile");
        String reference =(String)execution.getVariable("reference");
        String nature = (String) execution.getVariable("nature");
        String categorie = (String) execution.getVariable("categorie");
        String service = (String) execution.getVariable("service");
        String priorite = (String) execution.getVariable("priorite");
        String statut = (String) execution.getVariable("statut");
        LocalDateTime dateCreation =(LocalDateTime) execution.getVariable("dateCreation");
        if (reference == null || numConcerne == null || description == null || description.isBlank()) {
          throw new RuntimeException("Variables manquantes pour sauvegarde");
        }
        ReclamationRequest request = new ReclamationRequest();
        request.setNum_mobile(numMobile);
        request.setNum_concerne(numConcerne);

        ClassificatorResponse response = new ClassificatorResponse();
        response.setDescription(description);
        response.setNature(nature);
        response.setCategorie(categorie);
        response.setService(service);
        response.setPriorite(priorite);
        response.setStatut(statut);
        response.setDateCreation(dateCreation);
        workflowService.saveReclamaion(request, response, reference);

    }


}
