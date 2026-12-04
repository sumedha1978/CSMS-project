package com.cstech.cms.service;

import com.cstech.cms.constants.ErrorConstants;
import com.cstech.cms.entity.Reservation;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Optional;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReservationValidator {

    private final ReservationRepository reservationRepository;

    /**
     * Strict check during StartTransaction to ensure only the reserved idTag can use the connector.
     */
    public void validateBeforeStart(String chargerId, Integer connectorId, String idTag) {
        Optional<Reservation> reservationOpt = reservationRepository.findActiveByChargerAndConnector(
                chargerId, connectorId, LocalDateTime.now());

        if (reservationOpt.isPresent()) {
            Reservation reservation = reservationOpt.get();
            if (!reservation.getIdTag().equals(idTag)) {
                log.warn("Unauthorized charging attempt on reserved connector: chargerId={}, connectorId={}, idTag={}, reservedFor={}",
                        chargerId, connectorId, idTag, reservation.getIdTag());
                throw new CustomException(HttpStatus.FORBIDDEN, ErrorConstants.UNAUTHORIZED_RESERVATION_USE);
            }
        }
    }
}
