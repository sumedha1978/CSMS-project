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

            // ✅ Skip public endpoints immediately
            if (path.startsWith("/ws/")
                    || path.equals("/auth/login")
                    || path.equals("/auth/register")
                    || path.equals("/auth/forgetPassword")
                    || path.equals("/api/mobile/auth/login")
                    || path.equals("/api/mobile/auth/register")
                    || path.equals("/api/mobile/auth/reset-password")
                    || path.startsWith("/swagger")
                    || path.startsWith("/v3/api-docs")
                    || path.startsWith("/error")
                    || path.startsWith("/actuator")) {   // added actuator here
                chain.doFilter(request, response);
                return;
            }

            final String authHeader = request.getHeader("Authorization");

            // If no token, just continue — don’t block
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                chain.doFilter(request, response);
                return;
            }

            String jwt = authHeader.substring(7);

            // Don’t write error response here, let entry point handle expired token
            if (jwtUtil.isTokenExpired(jwt)) {
                log.warn("Expired JWT token");
                chain.doFilter(request, response);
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
                try {
                    Long siteId = Long.valueOf(requestedSiteId.trim());
                    TenantContext.setCurrentSite(siteId);
                } catch (NumberFormatException ex) {
                    log.warn("Invalid X-Site-Id header: {}", requestedSiteId);
                }
            }

            // Only set authentication if valid token and no existing auth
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
            chain.doFilter(request, response);
        } catch (Exception e) {
            log.error("JWT validation failed", e);
            chain.doFilter(request, response);
        } finally {
            TenantContext.clear();
        }
    }
}

