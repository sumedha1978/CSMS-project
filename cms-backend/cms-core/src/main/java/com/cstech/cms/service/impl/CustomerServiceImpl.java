package com.cstech.cms.service.impl;


import com.cstech.cms.config.AesGcmUtil;
import com.cstech.cms.dto.customer.CustomerCreate;
import com.cstech.cms.context.TenantContext;
import com.cstech.cms.dto.customer.CustomerResponse;
import com.cstech.cms.dto.customer.CustomerUpdate;
import com.cstech.cms.entity.Customer;
import com.cstech.cms.enums.CustomerStatus;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.exception.CustomerAlreadyExistsException;
import com.cstech.cms.mapper.CustomerMapper;
import com.cstech.cms.repository.CustomerRepository;
import com.cstech.cms.repository.UserRepository;
import com.cstech.cms.request.CustomerFilterRequest;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.service.CustomerService;
import com.cstech.cms.utility.CommonPageUtil;
import com.cstech.cms.utility.CustomerSpecificationUtil;
import com.cstech.cms.utility.TenantSecurityUtil;
import jakarta.transaction.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service("customerService")
@Transactional
public class CustomerServiceImpl implements CustomerService {

    private static final Map<String, String> SORT_FIELD_MAPPING = Map.ofEntries(
            Map.entry("id", "id"),
            Map.entry("firstName", "firstName"),
            Map.entry("lastName", "lastName"),
            Map.entry("email", "email"),
            Map.entry("phoneNumber", "phoneNumber"),
            Map.entry("city", "city"),
            Map.entry("state", "state"),
            Map.entry("country", "country"),
            Map.entry("postalCode", "postalCode"),
            Map.entry("status", "status"),
            Map.entry("registrationDate", "registrationDate")
    );

    private final CustomerRepository customerRepository;
    private final CustomerMapper customerMapper;
    private final UserRepository userRepository;
    private final AesGcmUtil aesGcmUtil;

    public CustomerServiceImpl(CustomerRepository customerRepository, CustomerMapper customerMapper, UserRepository userRepository, AesGcmUtil aesGcmUtil) {
        this.customerRepository = customerRepository;
        this.customerMapper = customerMapper;
        this.userRepository = userRepository;
        this.aesGcmUtil = aesGcmUtil;
    }

    public boolean isCurrentCustomer(Long id) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return false;
        
        return customerRepository.findByEmail(auth.getName())
                .map(customer -> customer.getId().equals(id))
                .orElse(false);
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT')")
    @Caching(evict = {
            @CacheEvict(value = "customers_list", allEntries = true)
    })
    public CustomerResponse createCustomer(CustomerCreate customerCreate) {
        if (customerRepository.findByEmail(customerCreate.getEmail()).isPresent() ||
            userRepository.findByEmail(customerCreate.getEmail()).isPresent()) {
            throw new CustomerAlreadyExistsException(customerCreate.getEmail());
        }

        Long companyId = TenantSecurityUtil.isGlobalSuperAdmin() ? customerCreate.getCompanyId() : TenantSecurityUtil.currentCompanyIdOrFail();
        if (companyId == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "companyId is required when SUPER_ADMIN creates a customer");
        }

        Customer customer = customerMapper.customerCreateToCustomerEntity(customerCreate);
        customer.setCompanyId(companyId);
        customer.setRegistrationDate(LocalDateTime.now());
        customer.setStatus(CustomerStatus.ACTIVE);

        // 🔐 Encrypt sensitive fields
        if (customerCreate.getPassword() != null) {
            customer.setPassword(aesGcmUtil.encrypt(customerCreate.getPassword()));
        }
        if (customerCreate.getPhoneNumber() != null) {
            customer.setPhoneNumber(aesGcmUtil.encrypt(customerCreate.getPhoneNumber()));
        }

        Customer savedCustomer = customerRepository.save(customer);
        return customerEntityToResponse(savedCustomer);
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT')")
    @Cacheable(value = "customers_list", key = "'all_active'")
    public List<CustomerResponse> getAllCustomers() {
        log.info("Fetching all active customers from DATABASE (Cache Miss)");
        List<Customer> customers = TenantSecurityUtil.isGlobalSuperAdmin()
                ? customerRepository.findAllByStatus(CustomerStatus.ACTIVE)
                : customerRepository.findAllByStatusAndCompanyId(CustomerStatus.ACTIVE, TenantSecurityUtil.currentCompanyIdOrFail());
        return customers.stream()
                .map(this::customerEntityToResponse)
                .collect(Collectors.toList());
    }


    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT') or @customerService.isCurrentCustomer(#id)")
    @Cacheable(value = "customers", key = "#id")
    public CustomerResponse getCustomerById(Long id) {
        Customer customer = findVisibleActiveCustomer(id)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Active customer not found with id: " + id));
        return customerEntityToResponse(customer);
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT') or @customerService.isCurrentCustomer(#id)")
    @Caching(evict = {
            @CacheEvict(value = "customers", key = "#id"),
            @CacheEvict(value = "customers_list", allEntries = true)
    })
    public CustomerResponse updateCustomer(Long id, CustomerUpdate customerUpdate) {
        Customer customer = findVisibleCustomer(id)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Customer not found with id: " + id));

        if (customerUpdate.getEmail() != null) {
            customerRepository.findByEmail(customerUpdate.getEmail()).ifPresent(c -> {
                if (!c.getId().equals(id)) {
                    throw new CustomerAlreadyExistsException(customerUpdate.getEmail());
                }
            });
        }

        customerMapper.updateCustomerFromCustomerUpdate(customerUpdate, customer);

        // 🔐 Encrypt phone only if updated
        if (customerUpdate.getPhoneNumber() != null) {
            customer.setPhoneNumber(aesGcmUtil.encrypt(customerUpdate.getPhoneNumber()));
        }

        Customer updatedCustomer = customerRepository.save(customer);
        return customerEntityToResponse(updatedCustomer);
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN', 'MANAGER', 'SUPPORT')")
    @Caching(evict = {
            @CacheEvict(value = "customers", key = "#id"),
            @CacheEvict(value = "customers_list", allEntries = true)
    })
    public void deleteCustomer(Long id) {
        Customer customer = findVisibleCustomer(id)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Customer not found with id: " + id));
        customer.setStatus(CustomerStatus.INACTIVE);
        customerRepository.save(customer);
    }

    @Override
    public PageResponse<CustomerResponse> searchCustomers(CustomerFilterRequest req) {
        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "registrationDate"
                : req.getSortBy().trim();
        String sortBy = SORT_FIELD_MAPPING.get(requestedSortBy);

        if (sortBy == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Unsupported sortBy value: " + requestedSortBy);
        }

        Pageable pageable = CommonPageUtil.buildPageable(
                req.getPage(),
                req.getSize(),
                sortBy,
                req.getSortDirection() == null ? null : req.getSortDirection().trim().toUpperCase(Locale.ROOT),
                "registrationDate",
                "id",
                Sort.Direction.DESC
        );

        Page<Customer> page = customerRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec(CustomerSpecificationUtil.build(req)),
                pageable
        );

        return CommonPageUtil.toPageResponse(page, this::customerEntityToResponse);
    }

    private CustomerResponse customerEntityToResponse(Customer customer) {
        CustomerResponse response = customerMapper.customerEntityToCustomerResponse(customer);
        
        // 🔓 Decrypt phone number
        if (customer.getPhoneNumber() != null && !customer.getPhoneNumber().isEmpty()) {
            try {
                response.setPhoneNumber(aesGcmUtil.decrypt(customer.getPhoneNumber()));
            } catch (Exception e) {
                // Return as-is if decryption fails
                response.setPhoneNumber(customer.getPhoneNumber());
            }
        }
        
        return response;
    }

    private java.util.Optional<Customer> findVisibleCustomer(Long id) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return customerRepository.findById(id);
        }
        return customerRepository.findByIdAndCompanyId(id, TenantSecurityUtil.currentCompanyIdOrFail());
    }

    private java.util.Optional<Customer> findVisibleActiveCustomer(Long id) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return customerRepository.findByIdAndStatus(id, CustomerStatus.ACTIVE);
        }
        return customerRepository.findByIdAndStatusAndCompanyId(id, CustomerStatus.ACTIVE, TenantSecurityUtil.currentCompanyIdOrFail());
    }

}

