package com.backend.pfe.demo.web.controllers.responses;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UpdateReclamationResponse {
    private String reference;
    private Integer num_mobile;
    private String description;
    
}
