package com.backend.pfe.demo.config;

import com.backend.pfe.demo.business.services.AuditLogService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

import java.util.Map;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Aspect
@Component
@RequiredArgsConstructor
public class AuditAspect {

    private final AuditLogService auditLogService;
    private final JwtService jwtService;

    @Around("@annotation(loggable)")
public Object logAction(ProceedingJoinPoint joinPoint, Loggable loggable) throws Throwable {

    String ip = "inconnue";
    String adminEmail = "inconnu";

    ServletRequestAttributes attrs =
        (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();

    if (attrs != null) {
        HttpServletRequest request = attrs.getRequest();
        ip = request.getRemoteAddr();

        // 1. Essayer depuis le token JWT (pour les requêtes authentifiées)
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            try {
                adminEmail = jwtService.extractUserName(authHeader.substring(7));
            } catch (Exception ignored) {}
        }

        // 2. Si toujours inconnu → chercher dans les arguments de la méthode
        if ("inconnu".equals(adminEmail)) {
            for (Object arg : joinPoint.getArgs()) {
                if (arg instanceof Map) {
                    Map<?, ?> map = (Map<?, ?>) arg;
                    if (map.containsKey("email")) {
                        adminEmail = (String) map.get("email");
                        break;
                    }
                }
            }
        }
    }

    Object result = joinPoint.proceed();

    auditLogService.log(adminEmail, loggable.action(),
            loggable.entite(), "", loggable.details(), ip);

    return result;
}
}
