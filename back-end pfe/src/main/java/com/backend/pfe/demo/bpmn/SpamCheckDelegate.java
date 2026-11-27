package com.backend.pfe.demo.bpmn;

import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.stereotype.Component;

import com.backend.pfe.demo.business.services.WorkflowService;

import lombok.RequiredArgsConstructor;
@RequiredArgsConstructor
@Component("SpamCheckDelegate")
public class SpamCheckDelegate implements JavaDelegate {

    private final WorkflowService service;

    @Override
    public void execute(DelegateExecution execution) {
        String description = (String) execution.getVariable("description");

        if (description == null || description.isBlank()) {
            // description vide = spam direct, pas besoin d'appeler Flask
            execution.setVariable("is_spam", true);
            return;
        }
        boolean isSpam = service.checkSpam(description);
        execution.setVariable("is_spam", isSpam);

        System.out.println("Spam Check => is_spam=" + isSpam + " pour: " + description);
    }
}
