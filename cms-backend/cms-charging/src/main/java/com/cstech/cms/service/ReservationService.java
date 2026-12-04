package com.cstech.cms.service;

import com.cstech.cms.constants.ErrorConstants;
import com.cstech.cms.context.TenantContext;
import com.cstech.cms.dto.reservation.ReservationCancelRequest;
import com.cstech.cms.dto.reservation.ReservationCreateRequest;
import com.cstech.cms.dto.reservation.ReservationResponse;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.Reservation;
import com.cstech.cms.entity.Site;
import com.cstech.cms.enums.ReservationStatus;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.mapper.ReservationMapper;
import com.cstech.cms.repository.ReservationRepository;
import com.cstech.cms.repository.SiteRepository;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.TransactionRepository;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.EntityManager;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final ReservationMapper reservationMapper;
    private final ChargerRepository chargerRepository;
    private final TransactionRepository transactionRepository;
    private final SiteRepository siteRepository;
    private final ReservationValidator reservationValidator;
    private final EntityManager entityManager;
    private final RestTemplate restTemplate;

    @Value("${gateway.service.url:http://localhost:8089}")
    private String gatewayServiceUrl;

    public void validateReservationBeforeStartTransaction(String chargerId, Integer connectorId, String idTag) {
        reservationValidator.validateBeforeStart(chargerId, connectorId, idTag);
    }

    @Transactional
    public ReservationResponse createReservation(ReservationCreateRequest request) {
        Long companyId = TenantContext.getCurrentTenant();
        Long currentUserId = TenantContext.getCurrentUser();
        
        if (companyId == null) {
            throw new CustomException(HttpStatus.FORBIDDEN, "Tenant context is required");
        }

        // 🛡️ Resolve Customer & IdTag (Using customerId as the idTag)
        Long customerId = null;
        String effectiveIdTag = request.getIdTag();

        if (isCustomer()) {
            customerId = currentUserId;
            // For customers, the idTag IS their customerId
            effectiveIdTag = customerId.toString();
        } else {
            // Admin/Staff - if they provide an idTag, we try to see if it's a valid customerId
            if (effectiveIdTag != null && !effectiveIdTag.isBlank()) {
                try {
                    customerId = Long.valueOf(effectiveIdTag);
                } catch (NumberFormatException e) {
                    // It's a non-numeric tag, still allowed but won't be linked to a customer record
                    customerId = null;
                }
            }
        }

        if (effectiveIdTag == null || effectiveIdTag.trim().isEmpty()) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "A valid Customer ID or ID Tag is required for reservation");
        }

        Charger charger = chargerRepository.findById(request.getChargerId())
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Charger not found"));
        
        // Validate connector availability: no active transaction
        boolean hasActiveTx = transactionRepository.existsByChargerIdAndConnectorIdAndEndTimeIsNull(
                request.getChargerId(),
                request.getConnectorId()
        );
        if (hasActiveTx) {
            throw new CustomException(HttpStatus.BAD_REQUEST, ErrorConstants.CONNECTOR_UNAVAILABLE);
        }

        // Check for existing active or in-flight reservation
        List<Reservation> existing = reservationRepository.findUnfinishedByChargerAndConnector(
                request.getChargerId(),
                request.getConnectorId(),
                List.of(ReservationStatus.PENDING, ReservationStatus.ACCEPTED),
                LocalDateTime.now());
        if (!existing.isEmpty()) {
            throw new CustomException(HttpStatus.BAD_REQUEST, ErrorConstants.RESERVATION_CONFLICT);
        }

        Site site = siteRepository.findById(charger.getSiteId())
                .orElseThrow(() -> new CustomException("Site not found for charger"));

        Integer nextReservationId = generateReservationId();

        Reservation reservation = Reservation.builder()
                .companyId(companyId)
                .customerId(customerId) // 🔥 Link to Customer
                .site(site)
                .chargerId(request.getChargerId())
                .connectorId(request.getConnectorId())
                .idTag(effectiveIdTag)
                .reservationId(nextReservationId)
                .expiryDate(request.getExpiryDate())
                .status(ReservationStatus.PENDING)
                .build();

        reservation = reservationRepository.save(reservation);

        try {
            String expiryStr = request.getExpiryDate().atOffset(ZoneOffset.UTC)
                    .format(DateTimeFormatter.ISO_INSTANT);
            
            String url = gatewayServiceUrl + "/api/ocpp/reserve-now/" + request.getChargerId() +
                    "?connectorId=" + request.getConnectorId() +
                    "&idTag=" + effectiveIdTag +
                    "&expiryDate=" + expiryStr +
                    "&reservationId=" + nextReservationId;

            JsonNode response = callGateway(url);

            String status = response != null ? response.path("status").asText("Rejected") : "Rejected";
            if ("Accepted".equalsIgnoreCase(status)) {
                reservation.setStatus(ReservationStatus.ACCEPTED);
            } else {
                reservation.setStatus(ReservationStatus.REJECTED);
                log.warn("Reservation rejected by charger: {}", status);
            }
        } catch (Exception e) {
            reservation.setStatus(ReservationStatus.REJECTED);
            log.error("Failed to send ReserveNow to charger: {}", e.getMessage());
        }

        return reservationMapper.toResponse(reservationRepository.save(reservation));
    }

    @Transactional
    public ReservationResponse cancelReservation(Long id, ReservationCancelRequest request) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, ErrorConstants.RESERVATION_NOT_FOUND));

        if (reservation.getStatus() != ReservationStatus.ACCEPTED) {
            throw new CustomException("Only accepted reservations can be cancelled");
        }

        try {
            String url = gatewayServiceUrl + "/api/ocpp/cancel-reservation/" + reservation.getChargerId() +
                    "?reservationId=" + reservation.getReservationId();

            JsonNode response = callGateway(url);

            String status = response != null && response.has("status") ? response.get("status").asText() : "Rejected";
            if ("Accepted".equalsIgnoreCase(status)) {
                reservation.setStatus(ReservationStatus.CANCELLED);
                reservation.setCancelledAt(LocalDateTime.now());
                reservation.setCancelledReason(request.getReason());
            } else {
                log.warn("CancelReservation rejected by charger: {}", status);
                throw new CustomException("Charger rejected reservation cancellation: " + status);
            }
        } catch (Exception e) {
            log.error("Failed to send CancelReservation to charger: {}", e.getMessage());
            throw new CustomException("Failed to communicate with charger: " + e.getMessage());
        }

        return reservationMapper.toResponse(reservationRepository.save(reservation));
    }

    @Transactional
    public void completeReservation(String chargerId, Integer connectorId, String idTag, Integer transactionId) {
        Optional<Reservation> reservationOpt = reservationRepository.findActiveByChargerAndConnector(
                chargerId, connectorId, LocalDateTime.now());

        if (reservationOpt.isPresent()) {
            Reservation reservation = reservationOpt.get();
            if (reservation.getIdTag().equals(idTag)) {
                reservation.setStatus(ReservationStatus.COMPLETED);
                reservation.setCompletedAt(LocalDateTime.now());
                reservation.setTransactionId(transactionId);
                reservationRepository.save(reservation);
                log.info("Reservation {} completed for transaction {}", reservation.getReservationId(), transactionId);
            }
        }
    }

    @Scheduled(fixedRate = 60000) // Every minute
    @Transactional
    public void expireReservations() {
        List<Reservation> expired = reservationRepository.findExpiredReservations(LocalDateTime.now());
        for (Reservation reservation : expired) {
            
            TenantContext.setCurrentTenant(reservation.getCompanyId());
            try {
                reservation.setStatus(ReservationStatus.EXPIRED);
                reservationRepository.save(reservation);
                log.info("Reservation {} expired", reservation.getReservationId());
            } finally {
                TenantContext.clear();
            }
        }
    }

    @Transactional(readOnly = true)
    public ReservationResponse getReservation(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, ErrorConstants.RESERVATION_NOT_FOUND));
        return reservationMapper.toResponse(reservation);
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> listReservations() {
        if (isCustomer()) {
            return reservationMapper.toResponseList(
                    reservationRepository.findAll().stream()
                            .filter(r -> TenantContext.getCurrentUser().equals(r.getCustomerId()))
                            .toList()
            );
        }
        return reservationMapper.toResponseList(reservationRepository.findAll());
    }

    private Integer generateReservationId() {
        Number nextValue = (Number) entityManager
                .createNativeQuery("SELECT nextval('reservation_ocpp_id_seq')")
                .getSingleResult();
        return nextValue.intValue();
    }

    private boolean isCustomer() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_CUSTOMER"));
    }

    private JsonNode callGateway(String url) {
        HttpHeaders headers = new HttpHeaders();
        String authHeader = getAuthorizationHeader();
        if (authHeader != null) {
            headers.set("Authorization", authHeader);
        }
        HttpEntity<Void> entity = new HttpEntity<>(headers);
        try {
            return restTemplate.exchange(url, HttpMethod.POST, entity, JsonNode.class).getBody();
        } catch (Exception e) {
            log.error("Failed to communicate with gateway at URL: {}, error: {}", url, e.getMessage());
            throw new CustomException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to communicate with gateway: " + e.getMessage());
        }
    }

    private String getAuthorizationHeader() {
        try {
            ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                HttpServletRequest req = attrs.getRequest();
                return req.getHeader("Authorization");
            }
        } catch (Exception e) {
            log.warn("Failed to get Authorization header from RequestContextHolder", e);
        }
        return null;
    }
}
