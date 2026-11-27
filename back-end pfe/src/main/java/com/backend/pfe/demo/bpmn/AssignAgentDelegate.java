package com.backend.pfe.demo.bpmn;

import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.stereotype.Component;

import com.backend.pfe.demo.business.services.WorkflowService;
import com.backend.pfe.demo.doa.entities.User;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Component("AssignAgentDelegate")
public class AssignAgentDelegate implements JavaDelegate {
    private final WorkflowService service;
    @Override
    public void execute(DelegateExecution execution){
        String reference = (String) execution.getVariable("reference");
        if (reference == null || reference.isBlank()) {
            throw new RuntimeException("Variable manquante: reference");
        }
        User agent = service.affectAgent(reference);
        execution.setVariable("agent_id", String.valueOf(agent.getId()));
        execution.setVariable("agent_email", agent.getEmail());
        execution.setVariable("agent_nom", agent.getNom());
        execution.setVariable("agent_prenom", agent.getPrenom());
    }

}
