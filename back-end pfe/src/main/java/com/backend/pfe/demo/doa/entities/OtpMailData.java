package com.backend.pfe.demo.doa.entities;

import java.time.LocalDateTime;

public class OtpMailData {
    private String code;
    private LocalDateTime createdAt;

    public OtpMailData(String code, LocalDateTime createdAt) {
        this.code = code;
        this.createdAt = createdAt;
    }

    public String getCode() {
        return code;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}