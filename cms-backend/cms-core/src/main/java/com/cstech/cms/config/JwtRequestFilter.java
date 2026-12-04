package com.cstech.cms.config;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.entity.Company;
import com.cstech.cms.entity.Customer;
import com.cstech.cms.entity.User;
import com.cstech.cms.enums.CompanyStatus;
import com.cstech.cms.enums.CustomerStatus;
import com.cstech.cms.enums.UserStatus;
import com.cstech.cms.repository.CompanyRepository;
import com.cstech.cms.repository.CustomerRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.UserRepository;
import io.jsonwebtoken.ExpiredJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Slf4j
@Component
public class JwtRequestFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;
    private final UserDetailsService customerDetailsService;
    private final SiteRepository siteRepository;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final CompanyRepository companyRepository;

    public JwtRequestFilter(JwtUtil jwtUtil,
                            @Qualifier("userDetailsService") UserDetailsService userDetailsService,
                            @Qualifier("customerDetailsService") UserDetailsService customerDetailsService,
                            SiteRepository siteRepository,
                            UserRepository userRepository,
                            CustomerRepository customerRepository,
                            CompanyRepository companyRepository) {
        this.jwtUtil = jwtUtil;
        this.userDetailsService = userDetailsService;
        this.customerDetailsService = customerDetailsService;
        this.siteRepository = siteRepository;
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.companyRepository = companyRepository;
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
            String email = jwtUtil.extractEmail(jwt);
            String type = jwtUtil.extractType(jwt);
            Long userId = jwtUtil.extractUserId(jwt);
            Long companyId = jwtUtil.extractCompanyId(jwt);
            String role = jwtUtil.extractRole(jwt);

            // 1. Company Status Check (if applicable)
            if (!"SUPER_ADMIN".equals(role)) {
                if (companyId == null) {
                    log.warn("Rejecting request without tenant claim for role={} path={}", role, path);
                    writeErrorResponse(response, HttpServletResponse.SC_FORBIDDEN, "Tenant context is required");
                    return;
                }

                Company company = companyRepository.findById(companyId).orElse(null);
                if (company == null || company.getStatus() != CompanyStatus.ACTIVE) {
                    String status = (company == null) ? "NOT_FOUND" : company.getStatus().toString();
                    log.warn("Blocking request for inactive companyId={}: status={}", companyId, status);
                    writeErrorResponse(response, HttpServletResponse.SC_FORBIDDEN, "Company account is " + status);
                    return;
                }
            }

            // 2. User/Customer Status Check
            if (userId != null) {
                if ("CUSTOMER".equalsIgnoreCase(type)) {
                    Customer customer = customerRepository.findById(userId).orElse(null);
                    if (customer == null || customer.getStatus() != CustomerStatus.ACTIVE) {
                        log.warn("Blocking inactive customerId={}", userId);
                        writeErrorResponse(response, HttpServletResponse.SC_FORBIDDEN, "Customer account is inactive");
                        return;
                    }
                } else {
                    User user = userRepository.findById(userId).orElse(null);
                    if (user == null || user.getUserStatus() != UserStatus.ACTIVE) {
                        log.warn("Blocking inactive userId={}", userId);
                        writeErrorResponse(response, HttpServletResponse.SC_FORBIDDEN, "User account is inactive");
                        return;
                    }
                }
            }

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
                } catch (NumberFormatException ex) {
                    writeErrorResponse(response, HttpServletResponse.SC_BAD_REQUEST, "Invalid X-Site-Id header");
                    return;
                }

                boolean siteAllowed = "SUPER_ADMIN".equals(role)
                        ? siteRepository.findByIdAndIsDeletedFalse(siteId).isPresent()
                        : siteRepository.findByIdAndCompanyIdAndIsDeletedFalse(siteId, companyId).isPresent();

                if (!siteAllowed) {
                    writeErrorResponse(response, HttpServletResponse.SC_FORBIDDEN, "Invalid site access for current user");
                    return;
                }

                TenantContext.setCurrentSite(siteId);
            }

            if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                UserDetails userDetails;
                if ("CUSTOMER".equalsIgnoreCase(type)) {
                    userDetails = customerDetailsService.loadUserByUsername(email);
                } else {
                    userDetails = userDetailsService.loadUserByUsername(email);
                }

                if (jwtUtil.extractEmail(jwt).equals(userDetails.getUsername()) && !jwtUtil.isTokenExpired(jwt)) {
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
