package com.cstech.cms.service;

import com.cstech.cms.dto.auth.AuthRequest;
import com.cstech.cms.dto.auth.AuthTokenResponse;
import com.cstech.cms.dto.changePassword.ChangePasswordRequest;
import com.cstech.cms.dto.user.UserCreateRequest;
import com.cstech.cms.dto.user.UserResponse;

public interface AuthService {
    UserResponse register(UserCreateRequest userCreateRequest);

    AuthTokenResponse login(AuthRequest request);

    void resetPassword(String email, String newPassword);

    void changePassword(String email, ChangePasswordRequest request);

    AuthTokenResponse refreshToken(String refreshToken);

    void logout(String refreshToken, String email);
}
