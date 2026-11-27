package com.backend.pfe.demo.web.controllers;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.backend.pfe.demo.business.services.ClientAccountDetailsService;
import com.backend.pfe.demo.business.services.UserAuthService;
import com.backend.pfe.demo.config.JwtService;
import com.backend.pfe.demo.config.Loggable;
import com.backend.pfe.demo.doa.entities.Client;
import com.backend.pfe.demo.doa.repositories.ClientRepository;
import com.backend.pfe.demo.doa.repositories.UserRepository;
import com.backend.pfe.demo.web.controllers.requests.AuthenticationRequest;
import com.backend.pfe.demo.web.controllers.requests.ClientAuthreq1;
import com.backend.pfe.demo.web.controllers.requests.ClientAuthreq2;

import lombok.RequiredArgsConstructor;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequiredArgsConstructor
@RequestMapping("/api")
public class UserAuthControler {
    private final UserAuthService service;      
    private final ClientRepository clientRepository;
    private final UserRepository userRepository;
    private final ClientAccountDetailsService clientAccountDetailsService;
    private final JwtService jwtService;

    @PostMapping("/user/authenticate")
    public ResponseEntity<?> authenticatead(@RequestBody AuthenticationRequest request) {
        try {
            String role = service.authenticate(request);
            return ResponseEntity.ok(Map.of("role", role));
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body("Mot de passe incorrect");
        } catch (UsernameNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Email introuvable");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur serveur");
        }
    } 

    @PostMapping("/agent/auth/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody Map<String,String> req) {
        try {
            String email = req.get("email");
            String otp = service.generateOtp();
            service.storeOtpAg(email, otp);
            service.sendOtpByMail(email, otp);
            return ResponseEntity.ok("OTP envoyé par email");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur lors de l'envoi OTP");
        }
    }

    // ✅ Token généré ici → c'est la vraie connexion agent
    @Loggable(action = "CONNEXION", entite = "AGENT", details = "Connexion agent via OTP")
    @PostMapping("/agent/auth/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String,String> req) {
        String email = req.get("email");
        String otp = req.get("otp");
        boolean valid = service.verifyStoredOtpAg(email, otp);
        if(!valid){
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message","OTP invalide"));
        }
        var agent = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("agent introuvable"));
        String token = jwtService.generateToken(agent);
        return ResponseEntity.ok(Map.of("token", token));
    }

    @PostMapping("/client/auth/send-otp")
    public ResponseEntity<?> ClientAuth(@RequestBody ClientAuthreq1 req) {
        try {
            Client client = clientRepository.findById(req.getNumero())
                    .orElseThrow(() -> new RuntimeException("Client introuvable"));
            String numero = String.valueOf(req.getNumero());
            if (numero.startsWith("7")) {
                String otp = service.generateOtp();
                service.storeOtp(req.getNumero(), otp);
                service.sendOtpByMail(client.getEmail(), otp);
                return ResponseEntity.ok("OTP envoyé par email");
            } else {
                service.sendOtpByNumero(client.getNumero());
                return ResponseEntity.ok("OTP envoyé par SMS");
            }
        } catch (RuntimeException e) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    @Loggable(action = "CONNEXION", entite = "CLIENT", details = "Connexion client via OTP")
    @PostMapping("/client/auth/verify-otp")
    public ResponseEntity<?> otpVerification(@RequestBody ClientAuthreq2 req){
        Client client = clientRepository.findById(req.getNumero())
                .orElseThrow(() -> new RuntimeException("Numero introuvable"));
        String numero = String.valueOf(req.getNumero());
        boolean valid = false;
        if(numero.startsWith("7")){
            valid = service.verifyStoredOtp(req.getNumero(), req.getOtp());
        } else {
            valid = service.verifyOtpByNumero(client.getNumero(), req.getOtp());
        }
        if (!valid) {
            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "otp invalide"));
        }

        UserDetails userDetails = clientAccountDetailsService.loadByNumero(req.getNumero());
        String token = jwtService.generateToken(userDetails);
        return ResponseEntity.ok(Map.of("token", token));
    }

    @Loggable(action = "CONNEXION", entite = "ADMIN", details = "Connexion admin")
    @PostMapping("/admin/auth/send-token")
    public ResponseEntity<?> sendToken(@RequestBody Map<String, String> req){
        String email = req.get("email");
        var admin = userRepository.findByEmail(email).orElseThrow();
        String token = jwtService.generateToken(admin);
        return ResponseEntity.ok(Map.of("token", token));
    }
}