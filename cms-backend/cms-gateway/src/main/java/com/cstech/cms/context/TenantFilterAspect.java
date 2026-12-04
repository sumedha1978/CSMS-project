package com.cstech.cms.context;

import jakarta.persistence.EntityManager;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.hibernate.Session;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class TenantFilterAspect {

    @Autowired
    private EntityManager entityManager;

    @Before("execution(* com.cstech.cms.repository.*.*(..))")
    public void enableTenantFilter() {
        var authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isSuperAdmin = authentication != null
                && authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_SUPER_ADMIN".equals(authority.getAuthority()));

        if (isSuperAdmin) {
            // Super admins should not be restricted by Hibernate filters
            return;
        }

        Long tenantId = TenantContext.getCurrentTenant();
        Long siteId = TenantContext.getCurrentSite();
        Session session = entityManager.unwrap(Session.class);
        if (tenantId != null) {
            session.enableFilter("tenantFilter").setParameter("tenantId", tenantId);
        }
        if (siteId != null) {
            session.enableFilter("siteFilter").setParameter("siteId", siteId);
        }
    }
}
