package com.cstech.cms.service;

import com.cstech.cms.entity.RefreshToken;
import com.cstech.cms.entity.User;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;

    @Value("${jwt.refresh.expiration:604800000}")
    private long refreshTokenDurationMs;

    @Transactional
    public RefreshToken createRefreshToken(User user) {
        cleanupExpiredTokens(user);
        
        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(UUID.randomUUID().toString())
                .expiryDate(Instant.now().plusMillis(refreshTokenDurationMs))
                .revoked(false)
                .build();

        refreshToken = refreshTokenRepository.save(refreshToken);
        log.info("Created refresh token for user: {}", user.getEmail());
        return refreshToken;
    }

    @Transactional(readOnly = true)
    public Optional<RefreshToken> findByToken(String token) {
        return refreshTokenRepository.findByToken(token);
    }

    @Transactional
    public RefreshToken verifyExpiration(RefreshToken token) {
        if (token.isExpired()) {
            refreshTokenRepository.delete(token);
            throw new CustomException(HttpStatus.UNAUTHORIZED, "Refresh token expired");
        }
        
        if (token.isRevoked()) {
            refreshTokenRepository.delete(token);
            throw new CustomException(HttpStatus.UNAUTHORIZED, "Refresh token revoked");
        }
        
        return token;
    }

    @Transactional
    public void revokeToken(String token) {
        refreshTokenRepository.findByToken(token).ifPresent(refreshToken -> {
            refreshToken.setRevoked(true);
            refreshTokenRepository.save(refreshToken);
            log.info("Revoked refresh token: {}", token);
        });
    }

    @Transactional
    public void revokeAllUserTokens(User user) {
        refreshTokenRepository.findByUserId(user.getId())
                .forEach(token -> {
                    token.setRevoked(true);
                    refreshTokenRepository.save(token);
                });
        log.info("Revoked all refresh tokens for user: {}", user.getEmail());
    }

    @Transactional
    public void cleanupExpiredTokens(User user) {
        refreshTokenRepository.deleteExpiredOrRevokedTokensByUser(user);
    }

    @Transactional
    public void cleanupAllExpiredTokens() {
        refreshTokenRepository.deleteAllExpiredOrRevokedTokens();
        log.info("Cleaned up all expired and revoked refresh tokens");
    }

    @Transactional(readOnly = true)
    public boolean isValidToken(String token) {
        Optional<RefreshToken> refreshTokenOpt = refreshTokenRepository.findByToken(token);
        return refreshTokenOpt.isPresent() && 
               !refreshTokenOpt.get().isExpired() && 
               !refreshTokenOpt.get().isRevoked();
    }
}
