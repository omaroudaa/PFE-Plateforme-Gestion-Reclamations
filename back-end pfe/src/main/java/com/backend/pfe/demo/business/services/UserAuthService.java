package com.backend.pfe.demo.business.services;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

import com.backend.pfe.demo.doa.entities.OtpMailData;
import com.backend.pfe.demo.doa.repositories.UserRepository;
import com.backend.pfe.demo.web.controllers.requests.AuthenticationRequest;
import com.twilio.Twilio;
import com.twilio.rest.verify.v2.service.Verification;
import com.twilio.rest.verify.v2.service.VerificationCheck;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserAuthService {

    private final UserRepository repository;
    private final AuthenticationManager authenticationManager;

    @Autowired
    private JavaMailSender mailSender;

    @Value("${twilio.accountSid}")
    private String accountSid;

    @Value("${twilio.authToken}")
    private String authToken;

    @Value("${twilio.verifyServiceSid}")
    private String verifyServiceSid;

    private final Map<Integer, OtpMailData> otpStore = new ConcurrentHashMap<>();
    private final Map<String, OtpMailData> otpStoreAg = new ConcurrentHashMap<>();

    @PostConstruct
    public void initTwilio() {
        Twilio.init(accountSid, authToken);
    }

    public String authenticate(AuthenticationRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.getEmail(),
                request.getPassword()
            )
        );
        var user = repository.findByEmail(request.getEmail()).orElseThrow();
        return user.getRole().name();
    }

    public void sendOtpByMail(String to, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(to);
        message.setSubject("Code OTP");
        message.setText(
            "Votre code OTP est : " + otp +
            ". Ce code expire dans 45 secondes."
        );

        mailSender.send(message);
    }

    public String sendOtpByNumero(Integer numero) {
        String phone = normalizeTunisiaNumber(numero);

        Verification verification = Verification.creator(
                verifyServiceSid,
                phone,
                "sms"
        ).create();

        return verification.getSid();
    }

    public boolean verifyOtpByNumero(Integer numero, String code) {
        String phone = normalizeTunisiaNumber(numero);

        VerificationCheck verificationCheck = VerificationCheck.creator(verifyServiceSid)
                .setTo(phone)
                .setCode(code)
                .create();

        return "approved".equalsIgnoreCase(verificationCheck.getStatus());
    }
    private String normalizeTunisiaNumber(Integer numero) {
        String phone = String.valueOf(numero).trim();

        if (!phone.startsWith("+216")) {
            phone = "+216" + phone;
        }

        return phone;
    }
    
    public String generateOtp() {
        int otp = 100000 + new Random().nextInt(900000);
        return String.valueOf(otp);
    }

    public void storeOtp(Integer numero, String otp) {
        otpStore.put(numero, new OtpMailData(otp, LocalDateTime.now()));
    }
    public void storeOtpAg(String email, String otp) {
        otpStoreAg.put(email, new OtpMailData(otp, LocalDateTime.now()));
    }

    public boolean verifyStoredOtp(Integer numero, String code) {
        OtpMailData savedOtp = otpStore.get(numero);

        if (savedOtp == null) {
            return false;
        }
        LocalDateTime expirationTime = savedOtp.getCreatedAt().plusSeconds(45);

        if (LocalDateTime.now().isAfter(expirationTime)) {
            otpStore.remove(numero);
            return false;
        }

        if (savedOtp.getCode().equals(code)) {
            otpStore.remove(numero);
            return true;
        }
        return false;
    }
    public boolean verifyStoredOtpAg(String email, String code) {
        OtpMailData savedOtp = otpStoreAg.get(email);

        if (savedOtp == null) {
            return false;
        }
        LocalDateTime expirationTime = savedOtp.getCreatedAt().plusSeconds(45);

        if (LocalDateTime.now().isAfter(expirationTime)) {
            otpStoreAg.remove(email);
            return false;
        }
        if (savedOtp.getCode().equals(code)) {
            otpStoreAg.remove(email);
            return true;
        }
        return false;
    }
}