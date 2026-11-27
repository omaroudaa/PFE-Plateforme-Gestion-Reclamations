package com.backend.pfe.demo.web.controllers.requests;

import org.springframework.web.multipart.MultipartFile;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FaceLoginRequest {
    private String email;
    private MultipartFile Image;
}
