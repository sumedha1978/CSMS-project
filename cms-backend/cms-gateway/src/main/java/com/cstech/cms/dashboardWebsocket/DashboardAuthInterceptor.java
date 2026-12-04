package com.cstech.cms.dashboardWebsocket;

import com.cstech.cms.config.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class DashboardAuthInterceptor implements HandshakeInterceptor {

    static final String ATTR_USER_ID = "userId";
    static final String ATTR_EMAIL = "email";
    static final String ATTR_ROLE = "role";
    public static final String ATTR_COMPANY_ID = "companyId";

    private static final List<String> DASHBOARD_ROLES = List.of(
            "SUPER_ADMIN",
            "COMPANY_ADMIN",
            "MANAGER",
            "ENGINEER"
    );

    private final JwtUtil jwtUtil;

    @Override
    public boolean beforeHandshake(ServerHttpRequest request,
                                   ServerHttpResponse response,
                                   WebSocketHandler wsHandler,
                                   Map<String, Object> attributes) {
        String token = resolveBearerToken(request);
        if (token == null || token.isBlank()) {
            log.warn("Rejecting dashboard WebSocket handshake without JWT");
            return false;
        }

        try {
            if (jwtUtil.isTokenExpired(token)) {
                log.warn("Rejecting dashboard WebSocket handshake with expired JWT");
                return false;
            }

            String type = jwtUtil.extractType(token);
            String role = jwtUtil.extractRole(token);
            Long userId = jwtUtil.extractUserId(token);
            Long companyId = jwtUtil.extractCompanyId(token);
            String email = jwtUtil.extractEmail(token);

            if (!"USER".equalsIgnoreCase(type) || !DASHBOARD_ROLES.contains(role)) {
                log.warn("Rejecting dashboard WebSocket for unsupported type={} role={}", type, role);
                return false;
            }

            if (userId == null || email == null) {
                log.warn("Rejecting dashboard WebSocket with incomplete identity claims");
                return false;
            }

            attributes.put(ATTR_USER_ID, userId);
            attributes.put(ATTR_EMAIL, email);
            attributes.put(ATTR_ROLE, role);
            attributes.put(ATTR_COMPANY_ID, companyId);

            log.info("Dashboard WebSocket authenticated: userId={} role={} companyId={}", userId, role, companyId);
            return true;
        } catch (Exception ex) {
            log.warn("Rejecting dashboard WebSocket due to JWT validation failure", ex);
            return false;
        }
    }

    @Override
    public void afterHandshake(ServerHttpRequest request,
                               ServerHttpResponse response,
                               WebSocketHandler wsHandler,
                               Exception exception) {
    }

    private String resolveBearerToken(ServerHttpRequest request) {
        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }

        return UriComponentsBuilder
                .fromUri(request.getURI())
                .build()
                .getQueryParams()
                .getFirst("token");
    }
}
