package com.cstech.cms.websocket;

import com.cstech.cms.config.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;

@Component
@Slf4j
@RequiredArgsConstructor
public class BillingAuthInterceptor implements HandshakeInterceptor {

    public static final String ATTR_COMPANY_ID = "companyId";
    public static final String ATTR_ROLE = "role";
    public static final String ATTR_USER_ID = "userId";
    public static final String ATTR_EMAIL = "email";

    private final JwtUtil jwtUtil;

    @Override
    public boolean beforeHandshake(ServerHttpRequest request,
                                  ServerHttpResponse response,
                                  WebSocketHandler wsHandler,
                                  Map<String, Object> attributes) throws Exception {

        if (!(request instanceof ServletServerHttpRequest servletRequest)) {
            log.warn("Rejecting non-servlet WebSocket handshake request");
            return false;
        }

        HttpServletRequest httpRequest = servletRequest.getServletRequest();
        String token = extractToken(httpRequest);

        if (token == null || token.isBlank()) {
            log.info("Billing WebSocket handshake proceeding without JWT token (anonymous read-only access allowed)");
            return true;
        }

        try {
            if (jwtUtil.isTokenExpired(token)) {
                log.warn("Billing WebSocket handshake rejected: JWT token expired");
                return false;
            }

            String email = jwtUtil.extractEmail(token);
            Long userId = jwtUtil.extractUserId(token);
            String role = jwtUtil.extractRole(token);
            Long companyId = jwtUtil.extractCompanyId(token);

            if (email != null) attributes.put(ATTR_EMAIL, email);
            if (userId != null) attributes.put(ATTR_USER_ID, userId);
            if (role != null) attributes.put(ATTR_ROLE, role);
            if (companyId != null) attributes.put(ATTR_COMPANY_ID, companyId);

            log.info("Billing WebSocket authenticated: email={} userId={} role={} companyId={}", email, userId, role, companyId);
            return true;
        } catch (Exception ex) {
            log.warn("Billing WebSocket handshake JWT validation error: {}", ex.getMessage());
            return true; // allow connection with fallback attributes
        }
    }

    @Override
    public void afterHandshake(ServerHttpRequest request,
                               ServerHttpResponse response,
                               WebSocketHandler wsHandler,
                               Exception exception) {
        // Handshake completion hook
    }

    private String extractToken(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7).trim();
        }

        String paramToken = request.getParameter("token");
        if (paramToken != null && !paramToken.isBlank()) {
            return paramToken.trim();
        }

        String paramAccessToken = request.getParameter("accessToken");
        if (paramAccessToken != null && !paramAccessToken.isBlank()) {
            return paramAccessToken.trim();
        }

        return null;
    }
}
