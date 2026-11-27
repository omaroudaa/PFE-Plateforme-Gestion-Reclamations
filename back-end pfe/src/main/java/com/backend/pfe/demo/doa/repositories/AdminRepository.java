package com.backend.pfe.demo.doa.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.backend.pfe.demo.doa.entities.Admin;

public interface AdminRepository extends  JpaRepository<Admin ,String> {
    Optional<Admin>findByEmail(String email);
}
