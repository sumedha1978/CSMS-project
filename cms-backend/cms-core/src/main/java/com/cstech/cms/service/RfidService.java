package com.cstech.cms.service;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.entity.Customer;
import com.cstech.cms.entity.RfidTag;
import com.cstech.cms.enums.CustomerStatus;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.ocpp.auth.AuthorizationResult;
import com.cstech.cms.repository.CustomerRepository;
import com.cstech.cms.repository.RfidTagRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RfidService {

    private final RfidTagRepository repository;
    private final CustomerRepository customerRepository;

    /* ----------------- CRUD ----------------- */

    @CacheEvict(value = "rfid_tags", key = "#tag.idTag")
    public RfidTag register(RfidTag tag) {
        if (repository.existsById(tag.getIdTag())) {
            throw new IllegalStateException("RFID tag with ID " + tag.getIdTag() + " already exists.");
        }

        if (tag.getCustomer() == null || tag.getCustomer().getId() == null) {
            throw new IllegalStateException("Customer ID must be provided to register an RFID tag.");
        }

        // Validate that the customer exists and is active
        Customer customer = (isGlobalSuperAdmin()
                ? customerRepository.findByIdAndStatus(tag.getCustomer().getId(), CustomerStatus.ACTIVE)
                : customerRepository.findByIdAndStatusAndCompanyId(tag.getCustomer().getId(), CustomerStatus.ACTIVE, currentCompanyIdOrFail()))
                .orElseThrow(() -> new IllegalStateException("Cannot register tag: The associated customer is not active or does not exist."));

        tag.setCompanyId(customer.getCompanyId());
        tag.setStatus(CustomerStatus.ACTIVE); // Default status for the new tag
        return repository.save(tag);
    }

    @CacheEvict(value = "rfid_tags", key = "#idTag")
    public void activate(String idTag) {
        RfidTag tag = getOrFail(idTag);
        tag.setStatus(CustomerStatus.ACTIVE);
        repository.save(tag);
    }

    @CacheEvict(value = "rfid_tags", key = "#idTag")
    public void deactivate(String idTag) {
        RfidTag tag = getOrFail(idTag);
        tag.setStatus(CustomerStatus.INACTIVE);
        repository.save(tag);
    }

    @CacheEvict(value = "rfid_tags", key = "#idTag")
    public void delete(String idTag) {
        RfidTag tag = getOrFail(idTag);
        tag.setStatus(CustomerStatus.INACTIVE);
        repository.save(tag);
    }

    public RfidTag getOrFail(String idTag) {
        return findVisibleRfidTag(idTag)
                .orElseThrow(() -> new IllegalStateException("RFID not found"));
    }

    /* 🔥 CORE OCPP AUTHORIZATION LOGIC */
    @Cacheable(value = "rfid_tags", key = "#idTag")
    public AuthorizationResult authorize(String idTag) {

        RfidTag tag = (isGlobalSuperAdmin()
                ? repository.findById(idTag)
                : repository.findByIdTagAndCompanyId(idTag, currentCompanyIdOrFail()))
                .orElse(null);

        if (tag == null) {
            return AuthorizationResult.invalid();
        }

        if (tag.getStatus() != CustomerStatus.ACTIVE) {
            return AuthorizationResult.blocked();
        }

        LocalDateTime now = LocalDateTime.now();
        if (tag.getExpiryDate() != null && now.isAfter(tag.getExpiryDate())) {
            return AuthorizationResult.expired();
        }

        // Use the customer ID for the authorization result
        return AuthorizationResult.accepted(
                tag.getCustomer() != null ? tag.getCustomer().getId() : null
        );
    }

    private Optional<RfidTag> findVisibleRfidTag(String idTag) {
        if (isGlobalSuperAdmin()) {
            return repository.findById(idTag);
        }
        return repository.findByIdTagAndCompanyId(idTag, currentCompanyIdOrFail());
    }

    private Long currentCompanyIdOrFail() {
        Long companyId = TenantContext.getCurrentTenant();
        if (companyId == null) {
            throw new CustomException(HttpStatus.FORBIDDEN, "Tenant context is required");
        }
        return companyId;
    }

    private boolean isGlobalSuperAdmin() {
        if (com.cstech.cms.context.TenantContext.getCurrentTenant() != null) {
            return false;
        }

        var authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null
                && authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_SUPER_ADMIN".equals(authority.getAuthority()));
    }
}