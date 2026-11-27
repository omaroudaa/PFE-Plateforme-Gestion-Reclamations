package com.backend.pfe.demo.business.services;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.backend.pfe.demo.doa.entities.ClientAccountDetails;
import com.backend.pfe.demo.doa.entities.CompteClient;
import com.backend.pfe.demo.doa.repositories.CompteClientRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ClientAccountDetailsService {

    private final CompteClientRepository repository;

    public UserDetails loadByNumero(Integer numero){
        CompteClient compte = repository.findByNumero(numero)
            .orElseThrow(() -> new UsernameNotFoundException("Compte client introuvable"));
        return new ClientAccountDetails(compte);
    }

}
