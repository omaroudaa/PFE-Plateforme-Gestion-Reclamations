package com.backend.pfe.demo.config;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import com.backend.pfe.demo.doa.entities.Admin;
import com.backend.pfe.demo.doa.entities.Agent;
import com.backend.pfe.demo.doa.entities.AgentType;
import com.backend.pfe.demo.doa.entities.Enums_reclamation.Services_con;

import org.springframework.security.core.GrantedAuthority;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {
    private static final String SECRET_KEY="5367566B59703373357638792F423F4528482B4D6251655468576D5A71347437";

    public String extractUserName(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public <T> T extractClaim(String token , Function <Claims, T> claimsResolver){
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    public String generateToken(UserDetails userDetails) {
    Map<String, Object> claims = new HashMap<>();
    
    String role = userDetails.getAuthorities().stream()
            .findFirst()
            .map(GrantedAuthority::getAuthority)
            .orElse("ROLE_user");
    
    claims.put("role", role.replace("ROLE_", ""));
    if (userDetails instanceof Admin admin) {
        claims.put("is_super", admin.getIs_super() != null && admin.getIs_super());
    } else {
        claims.put("is_super", false);
    }
   if (userDetails instanceof Agent agent) {
        AgentType type = agent.getAgentType();
        if (type != null) {
            claims.put("agentType", type.toString());
        }
        Services_con service = agent.getService_concerne();
        if (service != null) {
            claims.put("service", service.toString());
        }
    }   
    return generateToken(claims, userDetails);
    }

    public String generateToken(Map<String , Object> extraClaims,UserDetails userDetails){
        return Jwts.builder().setClaims(extraClaims).setSubject(userDetails.getUsername()).setIssuedAt(new Date(System.currentTimeMillis()))
        .setExpiration(new Date(System.currentTimeMillis() + 1000 *60 *24))
        .signWith(getSignInKey(), SignatureAlgorithm.HS256) .compact();
    }

    public boolean isTokenValid(String token, UserDetails userDetails){
        final String username = extractUserName(token);
        return (username.equals(userDetails.getUsername())) && !isTokenExpired(token);
    }


    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    private Claims extractAllClaims(String token){
        return Jwts.parserBuilder().setSigningKey(getSignInKey()).build().parseClaimsJws(token).getBody();
    }
    private Key getSignInKey() {
        byte [] keyBytes = Decoders.BASE64.decode(SECRET_KEY);
        return Keys.hmacShaKeyFor(keyBytes);
    }



}
