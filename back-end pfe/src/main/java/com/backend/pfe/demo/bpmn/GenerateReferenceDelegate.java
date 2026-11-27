package com.backend.pfe.demo.bpmn;

import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.stereotype.Component;

import com.backend.pfe.demo.business.services.WorkflowService;

import lombok.RequiredArgsConstructor;
@RequiredArgsConstructor
@Component("generateReferenceDelegate")
public class GenerateReferenceDelegate implements JavaDelegate {
    private final WorkflowService service;

    @Override 
    public void execute(DelegateExecution execution){
        String ref = service.generateReference();
        execution.setVariable("reference", ref);
        System.out.println("reference generer" +ref);
    }
}
