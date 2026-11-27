package com.backend.pfe.demo.bpmn;

import org.camunda.bpm.engine.delegate.DelegateExecution;
import org.camunda.bpm.engine.delegate.JavaDelegate;
import org.springframework.stereotype.Component;

import com.backend.pfe.demo.business.services.WorkflowService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;


@Slf4j
@Component("NotifyClientCloturation")
@RequiredArgsConstructor
public class NotifyClientCloturation implements JavaDelegate{
     private final WorkflowService workflowService;
    @Override
    public void execute(DelegateExecution execution) {

        String reference = String.valueOf(execution.getVariable("reference"));
        String numMobile = String.valueOf(execution.getVariable("num_mobile"))
                .replaceAll("\\s+", "");

        // si on stocke juste 95860030, on ajoute +216
        String to = numMobile.startsWith("+") ? numMobile : "+216" + numMobile;

        String text = "Votre réclamation " + reference 
        + " a été traitée et clôturée avec succès. "
        + "Nous espérons que notre service vous a satisfait. "
        + "Merci de votre confiance. — Tunisie Telecom";

        String sid = workflowService.sendSms(to, text);
        execution.setVariable("smsSid", sid);
        execution.setVariable("smsStatus", "SENT");
    }
   

}
