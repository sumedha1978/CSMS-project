package com.cstech.cms.config;

import com.cstech.cms.context.TenantContext;
import io.jsonwebtoken.ExpiredJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.List;

@Slf4j
@Component
public class JwtRequestFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    public JwtRequestFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain chain
    ) throws ServletException, IOException {
        try {
            String path = request.getRequestURI();
            log.debug("JWT FILTER -> path={}", path);

            if (path.startsWith("/ws/")) {
                chain.doFilter(request, response);
                return;
            }

            if (path.equals("/auth/login")
                    || path.equals("/auth/register")
                    || path.equals("/auth/forgetPassword")
                    || path.equals("/api/mobile/auth/login")
                    || path.equals("/api/mobile/auth/register")
                    || path.equals("/api/mobile/auth/reset-password")
                    || path.startsWith("/swagger")
                    || path.startsWith("/v3/api-docs")
                    || path.startsWith("/error")) {
                chain.doFilter(request, response);
                return;
            }

            final String internalCallHeader = request.getHeader("X-Internal-Call");
            if ("cms-internal-secret".equals(internalCallHeader)) {
                org.springframework.security.core.authority.SimpleGrantedAuthority authority =
                        new org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_SUPER_ADMIN");
                org.springframework.security.core.userdetails.User systemUser =
                        new org.springframework.security.core.userdetails.User("system@cstech.ai", "", java.util.List.of(authority));
                UsernamePasswordAuthenticationToken authToken =
                        new UsernamePasswordAuthenticationToken(systemUser, null, systemUser.getAuthorities());
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
                chain.doFilter(request, response);
                return;
            }

            final String authHeader = request.getHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                chain.doFilter(request, response);
                return;
            }

            String jwt = authHeader.substring(7);
            if (jwtUtil.isTokenExpired(jwt)) {
                writeErrorResponse(response, HttpServletResponse.SC_UNAUTHORIZED, "JWT token expired");
                return;
            }

            String email = jwtUtil.extractEmail(jwt);
            String type = jwtUtil.extractType(jwt);
            Long userId = jwtUtil.extractUserId(jwt);
            Long companyId = jwtUtil.extractCompanyId(jwt);
            String role = jwtUtil.extractRole(jwt);

            if (userId != null) {
                TenantContext.setCurrentUser(userId);
            }
            if (companyId != null) {
                TenantContext.setCurrentTenant(companyId);
            }

            String requestedSiteId = request.getHeader("X-Site-Id");
            if (requestedSiteId != null && !requestedSiteId.isBlank()) {
                Long siteId;
                try {
                    siteId = Long.valueOf(requestedSiteId.trim());
                    TenantContext.setCurrentSite(siteId);
                } catch (NumberFormatException ex) {
                    writeErrorResponse(response, HttpServletResponse.SC_BAD_REQUEST, "Invalid X-Site-Id header");
                    return;
                }
            }

            if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                String authorityName = role.startsWith("ROLE_") ? role : "ROLE_" + role;
                SimpleGrantedAuthority authority = new SimpleGrantedAuthority(authorityName);
                
                UserDetails userDetails = new User(email, "", Collections.singletonList(authority));
                
                UsernamePasswordAuthenticationToken authToken =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                SecurityContextHolder.getContext().setAuthentication(authToken);
                log.debug("JWT AUTH OK [{}]: {} | Tenant: {}", type, email, companyId);
            }

            chain.doFilter(request, response);
        } catch (ExpiredJwtException e) {
            log.error("JWT token expired", e);
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
        } catch (Exception e) {
            log.error("JWT validation failed", e);
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
        } finally {
            TenantContext.clear();
        }
    }

    private void writeErrorResponse(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write("""
                {"data":null,"message":[{"message":"%s"}],"status":false}
                """.formatted(message.replace("\"", "\\\"")));
    }
}
