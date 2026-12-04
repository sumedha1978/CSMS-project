package com.cstech.cms.service;

import com.cstech.cms.dto.auth.AuthRequest;
import com.cstech.cms.dto.auth.AuthResponse;
import com.cstech.cms.dto.changePassword.ChangePasswordRequest;
import com.cstech.cms.dto.customer.CustomerCreate;
import com.cstech.cms.dto.customer.CustomerResponse;

public interface CustomerAuthService {

    CustomerResponse register(CustomerCreate customerDTO);

    AuthResponse login(AuthRequest request);

    void resetPassword(String email, String newPassword);

    void changePassword(String email, ChangePasswordRequest request);

}
