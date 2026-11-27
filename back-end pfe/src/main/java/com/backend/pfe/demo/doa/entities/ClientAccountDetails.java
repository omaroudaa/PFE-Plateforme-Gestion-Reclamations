package com.backend.pfe.demo.doa.entities;

import java.util.Collection;
import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import lombok.RequiredArgsConstructor;
@RequiredArgsConstructor
public class ClientAccountDetails implements UserDetails {
    private final CompteClient compte;
    @Override
    public String getUsername() {
        return String.valueOf(compte.getNumero()); // username = numero
    }
    @Override
    public String getPassword(){
        return compte.getPassword();
    }
    
     @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + compte.getRole().name()));
    }
    @Override
    public boolean isEnabled(){
        return compte.isActive();
    }
    @Override public boolean isAccountNonExpired() {
         return true;
    }
    @Override public boolean isAccountNonLocked() {
         return true; 
    }
    @Override public boolean isCredentialsNonExpired() {
         return true; 
    }


}
