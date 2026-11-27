    package com.backend.pfe.demo.doa.entities;

    import java.util.Collection;
    import java.util.List;

    import org.springframework.security.core.GrantedAuthority;
    import org.springframework.security.core.authority.SimpleGrantedAuthority;
    import org.springframework.security.core.userdetails.UserDetails;

    import com.fasterxml.jackson.annotation.JsonIgnore;

    import jakarta.persistence.Column;
    import jakarta.persistence.DiscriminatorColumn;
    import jakarta.persistence.Entity;
    import jakarta.persistence.EnumType;
    import jakarta.persistence.Enumerated;
    import jakarta.persistence.Id;
    import jakarta.persistence.Inheritance;
    import jakarta.persistence.OneToMany;
    import jakarta.persistence.Table;
    import lombok.AllArgsConstructor;
    import lombok.Builder;
    import lombok.Data;
    import lombok.NoArgsConstructor;
    import jakarta.persistence.DiscriminatorType;
    import jakarta.persistence.InheritanceType;
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Entity
    @Table(name = "users")
    @Inheritance(strategy = InheritanceType.SINGLE_TABLE)
    @DiscriminatorColumn(name = "role", discriminatorType = DiscriminatorType.STRING)
    public class User implements UserDetails {
        @Id
        private String id;
        private String nom;
        private String prenom;
        private String email;
        private String password;
        private Integer cin;
        private String statut;
        @Enumerated(EnumType.STRING)
        @Column(name = "role", insertable = false, updatable = false)
        private Roles role;
 
        @OneToMany(mappedBy = "agent")
        @JsonIgnore 
        private List<Reclamation> reclamations;

        @Override
        public Collection<? extends GrantedAuthority> getAuthorities() {
            return List.of(new SimpleGrantedAuthority(role.name()));
        }
        @Override
        public String getUsername() {
            return email;
        }
        @Override
        public boolean isAccountNonExpired(){
            return true;
        }
        @Override
        public boolean isAccountNonLocked(){
            return true;
        }
        @Override
        public boolean isCredentialsNonExpired(){
            return true;
        }
        @Override
        public boolean isEnabled(){
            return true;
        }



    }
