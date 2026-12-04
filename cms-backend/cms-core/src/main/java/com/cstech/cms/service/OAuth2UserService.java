package com.cstech.cms.service;

import com.cstech.cms.config.AesGcmUtil;
import com.cstech.cms.entity.User;
import com.cstech.cms.enums.Role;
import com.cstech.cms.enums.UserStatus;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class OAuth2UserService {

    private final UserRepository userRepository;
    private final AesGcmUtil aesGcmUtil;

    @Transactional
    public User processOAuth2PostLogin(OAuth2User oAuth2User, String provider) {
        Map<String, Object> attributes = oAuth2User.getAttributes();
        String email = extractEmail(attributes, provider);
        String providerId = extractProviderId(attributes, provider);
        String name = extractName(attributes, provider);
        String profilePicture = extractProfilePicture(attributes, provider);

        log.info("Processing OAuth2 login for provider: {}, email: {}", provider, email);

        Optional<User> userOptional = userRepository.findByEmail(email);
        
        if (userOptional.isPresent()) {
            User existingUser = userOptional.get();
            
            if (!provider.equalsIgnoreCase(existingUser.getProvider())) {
                throw new CustomException(HttpStatus.CONFLICT, 
                    "Email already registered with " + existingUser.getProvider() + " provider");
            }
            
            if (!providerId.equals(existingUser.getProviderId())) {
                existingUser.setProviderId(providerId);
                existingUser.setProfilePicture(profilePicture);
                return userRepository.save(existingUser);
            }
            
            return existingUser;
        } else {
            User newUser = User.builder()
                    .name(name)
                    .email(email)
                    .password(UUID.randomUUID().toString())
                    .provider(provider)
                    .providerId(providerId)
                    .profilePicture(profilePicture)
                    .role(Role.ENGINEER)
                    .phoneNumber("")
                    .userStatus(UserStatus.ACTIVE)
                    .build();
            
            User createdUser = userRepository.save(newUser);
            log.info("Created new user via OAuth2: {}", email);
            return createdUser;
        }
    }

    private String extractEmail(Map<String, Object> attributes, String provider) {
        switch (provider.toLowerCase()) {
            case "google":
                return (String) attributes.get("email");
            default:
                throw new CustomException(HttpStatus.BAD_REQUEST, "Unsupported OAuth2 provider: " + provider);
        }
    }

    private String extractProviderId(Map<String, Object> attributes, String provider) {
        switch (provider.toLowerCase()) {
            case "google":
                String sub = (String) attributes.get("sub");
                return (sub != null) ? sub : (String) attributes.get("id");
            default:
                throw new CustomException(HttpStatus.BAD_REQUEST, "Unsupported OAuth2 provider: " + provider);
        }
    }

    private String extractName(Map<String, Object> attributes, String provider) {
        switch (provider.toLowerCase()) {
            case "google":
                return (String) attributes.get("name");
            default:
                throw new CustomException(HttpStatus.BAD_REQUEST, "Unsupported OAuth2 provider: " + provider);
        }
    }

    private String extractProfilePicture(Map<String, Object> attributes, String provider) {
        switch (provider.toLowerCase()) {
            case "google":
                return (String) attributes.get("picture");
            default:
                return null;
        }
    }
}
