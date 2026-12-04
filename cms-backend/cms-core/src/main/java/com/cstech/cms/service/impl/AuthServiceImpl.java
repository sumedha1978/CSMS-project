package com.cstech.cms.service.impl;


import com.cstech.cms.config.AesGcmUtil;
import com.cstech.cms.config.JwtUtil;
import com.cstech.cms.dto.auth.AuthRequest;
import com.cstech.cms.dto.auth.AuthTokenResponse;
import com.cstech.cms.dto.changePassword.ChangePasswordRequest;
import com.cstech.cms.dto.user.UserCreateRequest;
import com.cstech.cms.dto.user.UserResponse;
import com.cstech.cms.entity.RefreshToken;
import com.cstech.cms.entity.User;
import com.cstech.cms.enums.Role;
import com.cstech.cms.enums.UserStatus;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.exception.ResourceNotFoundException;
import com.cstech.cms.mapper.UserMapper;
import com.cstech.cms.repository.UserRepository;
import com.cstech.cms.response.LoginResponse;
import com.cstech.cms.service.AuthService;
import com.cstech.cms.service.RefreshTokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final AesGcmUtil aesGcmUtil;
    private final RefreshTokenService refreshTokenService;


    @Transactional
    public UserResponse register(UserCreateRequest userCreateRequest) {
        throw new CustomException(HttpStatus.FORBIDDEN, "Public user registration is disabled. Create users from a company-scoped admin account.");
    }


    @Transactional
    public AuthTokenResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User Does not exist with given email id " + request.getEmail()));
        
        if (!"LOCAL".equals(user.getProvider())) {
            throw new CustomException(HttpStatus.UNAUTHORIZED, "Please use OAuth2 login for this account");
        }
        
        String decryptedPassword = aesGcmUtil.decrypt(user.getPassword());
        if (!decryptedPassword.equals(request.getPassword())) {
            throw new CustomException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        if (user.getRole() != Role.SUPER_ADMIN && user.getCompanyId() == null) {
            throw new CustomException(HttpStatus.FORBIDDEN, "User is not assigned to a company");
        }

        String accessToken = jwtUtil.generateAccessToken(
                user.getEmail(),
                user.getId(),
                user.getName(),
                user.getPhoneNumber(),
                user.getRole(),
                user.getCompanyId()
        );
        
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user);
        
        return AuthTokenResponse.builder()
                .tokenType("Bearer")
                .accessToken(accessToken)
                .refreshToken(refreshToken.getToken())
                .build();
    }

    @Transactional
    public void resetPassword(String email, String newPassword) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User Does not exist with given email id " + email));
        user.setPassword(aesGcmUtil.encrypt(newPassword));
        userRepository.save(user);
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User Does not exist with given email id " + email));

        String oldPassword = aesGcmUtil.decrypt(user.getPassword());
        if (!oldPassword.equals(request.getOldPassword())) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "Old password is incorrect");
        }

        user.setPassword(aesGcmUtil.encrypt(request.getNewPassword()));
        userRepository.save(user);

        log.info("Password changed successfully for user: {}", email);
    }

    @Transactional
    public AuthTokenResponse refreshToken(String refreshTokenValue) {
        RefreshToken refreshToken = refreshTokenService.findByToken(refreshTokenValue)
                .orElseThrow(() -> new CustomException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));
        
        refreshToken = refreshTokenService.verifyExpiration(refreshToken);
        
        User user = refreshToken.getUser();
        
        String newAccessToken = jwtUtil.generateAccessToken(
                user.getEmail(),
                user.getId(),
                user.getName(),
                user.getPhoneNumber(),
                user.getRole(),
                user.getCompanyId()
        );
        
        RefreshToken newRefreshToken = refreshTokenService.createRefreshToken(user);
        
        refreshTokenService.revokeToken(refreshTokenValue);
        
        return AuthTokenResponse.builder()
                .tokenType("Bearer")
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken.getToken())
                .build();
    }

    @Transactional
    public void logout(String refreshTokenValue, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User Does not exist with given email id " + email));
        
        refreshTokenService.revokeToken(refreshTokenValue);
        refreshTokenService.revokeAllUserTokens(user);
        
        log.info("User logged out successfully: {}", email);
    }
}
