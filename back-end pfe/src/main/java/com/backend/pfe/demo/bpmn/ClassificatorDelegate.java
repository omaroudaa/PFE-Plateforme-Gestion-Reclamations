package com.backend.pfe.demo.bpmn;

import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.stereotype.Component;

import com.backend.pfe.demo.business.services.WorkflowService;
import com.backend.pfe.demo.web.controllers.responses.ClassificatorResponse;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Component("ClassificatorDelegate")
public class ClassificatorDelegate implements JavaDelegate {
    private final WorkflowService service; 
    @Override
    public void execute(DelegateExecution execution){
        String description =(String) execution.getVariable("description");
        if(description == null || description.isBlank()){
            throw new RuntimeException("Process variable 'description' is required");
        }
        ClassificatorResponse r =service.classify(description);
        execution.setVariable("description", r.getDescription());
        execution.setVariable("nature", r.getNature());
        execution.setVariable("categorie", r.getCategorie());
        execution.setVariable("service", r.getService());
        execution.setVariable("priorite", r.getPriorite());
        execution.setVariable("statut", r.getStatut());
        execution.setVariable("dateCreation", r.getDateCreation());
        execution.setVariable("confidence", r.getConfidence());
        System.out.println("Classification OK => " + r);

    }
}
