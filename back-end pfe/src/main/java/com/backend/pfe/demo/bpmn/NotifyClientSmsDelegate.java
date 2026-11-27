package com.backend.pfe.demo.bpmn;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.stereotype.Component;

import com.backend.pfe.demo.business.services.WorkflowService;

@Slf4j
@Component("NotifyClientSmsDelegate")
@RequiredArgsConstructor
public class NotifyClientSmsDelegate implements JavaDelegate {
    private final WorkflowService workflowService;
    @Override
    public void execute(DelegateExecution execution) {

        String reference = String.valueOf(execution.getVariable("reference"));
        String statut = String.valueOf(execution.getVariable("statut"));

        String numMobile = String.valueOf(execution.getVariable("num_mobile"))
                .replaceAll("\\s+", "");

        // on ajoute +216 au debut de numero
        String to = numMobile.startsWith("+") ? numMobile : "+216" + numMobile;

        String text = "Votre réclamation a été enregistrée sous la référence "
                + reference + ". Statut: " + statut
                + ". Vous serez informé de toute mise à jour.";
        String sid = workflowService.sendSms(to, text);

        execution.setVariable("smsSid", sid);
        execution.setVariable("smsStatus", "SENT");
    }
}