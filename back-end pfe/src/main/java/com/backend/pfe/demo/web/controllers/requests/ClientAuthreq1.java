package com.backend.pfe.demo.web.controllers.requests;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor 
@Builder
@NoArgsConstructor
public class ClientAuthreq1 {
    private  Integer numero;
}
