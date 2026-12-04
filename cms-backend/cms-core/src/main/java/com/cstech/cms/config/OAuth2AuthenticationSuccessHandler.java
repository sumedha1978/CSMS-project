package com.cstech.cms.config;

import com.cstech.cms.entity.RefreshToken;
import com.cstech.cms.entity.User;
import com.cstech.cms.service.CookieService;
import com.cstech.cms.service.OAuth2UserService;
import com.cstech.cms.service.RefreshTokenService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Slf4j
@Component
@RequiredArgsConstructor
public class OAuth2AuthenticationSuccessHandler implements AuthenticationSuccessHandler {

    private final OAuth2UserService oAuth2UserService;
    private final JwtUtil jwtUtil;
    private final RefreshTokenService refreshTokenService;
    private final CookieService cookieService;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                      Authentication authentication) throws IOException, ServletException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String provider = extractProvider(authentication);
        
        User user = oAuth2UserService.processOAuth2PostLogin(oAuth2User, provider);
        
        String accessToken = jwtUtil.generateAccessToken(
                user.getEmail(),
                user.getId(),
                user.getName(),
                user.getPhoneNumber(),
                user.getRole(),
                user.getCompanyId()
        );
        
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user);
        
        // Store refresh token in HttpOnly cookie using CookieService
        cookieService.setRefreshTokenCookie(response, refreshToken.getToken());
        
        // Redirect to frontend dashboard with access token and user info as query parameters
        // Refresh token is now in a secure cookie
        String redirectUrl = String.format("http://localhost:3000/dashboard?access_token=%s&user_id=%d&email=%s&name=%s",
                accessToken,
                user.getId(),
                URLEncoder.encode(user.getEmail(), StandardCharsets.UTF_8),
                URLEncoder.encode(user.getName(), StandardCharsets.UTF_8));
        
        response.sendRedirect(redirectUrl);
        
        log.info("OAuth2 authentication successful for user: {} via provider: {}", user.getEmail(), provider);
    }
    
    private String extractProvider(Authentication authentication) {
        if (authentication instanceof OAuth2AuthenticationToken) {
            return ((OAuth2AuthenticationToken) authentication).getAuthorizedClientRegistrationId().toUpperCase();
        }
        return "UNKNOWN";
    }
}
