package com.cstech.cms.config;

import com.cstech.cms.enums.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import javax.crypto.SecretKey;
import java.util.Date;

@Component
public class JwtUtil {

    @Value("${jwt.secret.key}")
    private String secretKey;

    @Value("${jwt.access.expiration:86400000}")
    private long accessTokenExpiration;

    @Value("${jwt.refresh.expiration:604800000}")
    private long refreshTokenExpiration;

    private SecretKey getSignKey() {
        byte[] keyBytes = Decoders.BASE64.decode(secretKey);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateAccessToken(
            String email,
            Long userId,
            String name,
            String phoneNumber,
            Role role,
            Long companyId
    ) {
        return generateAccessToken(email, userId, name, phoneNumber, role.name(), "USER", companyId);
    }

    public String generateCustomerAccessToken(
            String email,
            Long userId,
            String name,
            String phoneNumber,
            Long companyId
    ) {
        return generateAccessToken(email, userId, name, phoneNumber, "CUSTOMER", "CUSTOMER", companyId);
    }

    private String generateAccessToken(
            String email,
            Long userId,
            String name,
            String phoneNumber,
            String role,
            String type,
            Long companyId
    ) {
        return Jwts.builder()
                .subject(email)
                .claim("uid", userId)
                .claim("name", name)
                .claim("phoneNumber", phoneNumber)
                .claim("role", role)
                .claim("type", type)
                .claim("cid", companyId)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + accessTokenExpiration))
                .signWith(getSignKey())
                .compact();
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSignKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String extractEmail(String token) {
        return extractAllClaims(token).getSubject();
    }

    public Long extractUserId(String token) {
        return extractAllClaims(token).get("uid", Long.class);
    }

    public String extractName(String token) {
        return extractAllClaims(token).get("name", String.class);
    }

    public String extractPhoneNumber(String token) {
        return extractAllClaims(token).get("phoneNumber", String.class);
    }

    public String extractRole(String token) {
        return extractAllClaims(token).get("role", String.class);
    }

    public String extractType(String token) {
        return extractAllClaims(token).get("type", String.class);
    }

    public Long extractCompanyId(String token) {
        return extractAllClaims(token).get("cid", Long.class);
    }

    public boolean isTokenExpired(String token) {
        return extractAllClaims(token).getExpiration().before(new Date());
    }

    public String generateRefreshToken(String email, Long userId) {
        return Jwts.builder()
                .subject(email)
                .claim("uid", userId)
                .claim("type", "REFRESH")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + refreshTokenExpiration))
                .signWith(getSignKey())
                .compact();
    }

    public boolean isRefreshToken(String token) {
        return "REFRESH".equals(extractType(token));
    }

    public boolean validateToken(String token, UserDetails userDetails) {
        return extractEmail(token).equals(userDetails.getUsername())
                && !isTokenExpired(token);
    }
}
