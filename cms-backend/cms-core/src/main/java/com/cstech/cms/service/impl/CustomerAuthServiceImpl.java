package com.cstech.cms.service.impl;

import com.cstech.cms.config.AesGcmUtil;
import com.cstech.cms.config.JwtUtil;
import com.cstech.cms.dto.auth.AuthRequest;
import com.cstech.cms.dto.auth.AuthResponse;
import com.cstech.cms.dto.changePassword.ChangePasswordRequest;
import com.cstech.cms.dto.customer.CustomerCreate;
import com.cstech.cms.dto.customer.CustomerResponse;
import com.cstech.cms.entity.Customer;
import com.cstech.cms.enums.CustomerStatus;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.exception.CustomerAlreadyExistsException;
import com.cstech.cms.exception.CustomerNotFoundException;
import com.cstech.cms.mapper.CustomerMapper;
import com.cstech.cms.repository.CustomerRepository;
import com.cstech.cms.service.CustomerAuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class CustomerAuthServiceImpl implements CustomerAuthService {

    private final CustomerRepository customerRepository;
    private final JwtUtil jwtUtil;
    private final AesGcmUtil aesGcmUtil;
    private final CustomerMapper customerMapper;

    @Transactional
    public CustomerResponse register(CustomerCreate customerDTO) {
        throw new CustomException(HttpStatus.FORBIDDEN, "Public customer registration is disabled. Create customers from a company-scoped admin account.");
    }



    @Transactional(readOnly = true)
    public AuthResponse login(AuthRequest request) {
        Customer customer = customerRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        String decryptedPassword = aesGcmUtil.decrypt(customer.getPassword());
        if (!decryptedPassword.equals(request.getPassword())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        if (customer.getStatus() != CustomerStatus.ACTIVE) {
            throw new DisabledException("Customer account is not active");
        }
        if (customer.getCompanyId() == null) {
            throw new CustomException(HttpStatus.FORBIDDEN, "Customer is not assigned to a company");
        }

        String token = jwtUtil.generateCustomerAccessToken(
                customer.getEmail(),
                customer.getId(),
                customer.getFirstName() + " " + customer.getLastName(),
                customer.getPhoneNumber(),
                customer.getCompanyId()
        );

        return new AuthResponse(token);
    }

    @Transactional
    public void resetPassword(String email, String newPassword) {
        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new CustomerNotFoundException("Customer not found"));

        customer.setPassword(aesGcmUtil.encrypt(newPassword));
        customerRepository.save(customer);

    }

    @Transactional
    @PreAuthorize("hasRole('CUSTOMER')")
    public void changePassword(String email, ChangePasswordRequest request) {
        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new CustomerNotFoundException("Customer not found"));

        String oldPassword = aesGcmUtil.decrypt(customer.getPassword());
        if (!oldPassword.equals(request.getOldPassword())) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Old password is incorrect");
        }

        customer.setPassword(aesGcmUtil.encrypt(request.getNewPassword()));
        customerRepository.save(customer);
       log.info("Password changed successfully for customer: {}", email);
    }
}
