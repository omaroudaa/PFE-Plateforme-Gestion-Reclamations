package com.backend.pfe.demo.bpmn;

import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.stereotype.Component;



import com.backend.pfe.demo.business.services.WorkflowService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component("notifyAgentDelegate")
@RequiredArgsConstructor
public class NotifierAgentDelegate implements JavaDelegate {

    private final WorkflowService workflowService;

    @Override
    public void execute(DelegateExecution execution) {
        String reference = String.valueOf(execution.getVariable("reference"));
        log.info("=== Timer déclenché pour : {}", reference);
        workflowService.sendMailAgent(reference);
        execution.setVariable("mailAgentStatus", "SENT");
    }
}
