package com.backend.pfe.demo.web.controllers.requests;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateReclamationRequest {
    private String reference;
    private Integer num_mobile;
    private String description;

}
