package com.backend.pfe.demo.web.controllers.requests;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Data
public class ClientAuthreq2 {
    private  Integer numero;
    private  String otp;

}
