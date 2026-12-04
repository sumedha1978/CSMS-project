package com.cstech.cms.repository;

import com.cstech.cms.entity.Reservation;
import com.cstech.cms.enums.ReservationStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    @Override
    @EntityGraph(attributePaths = {"site"})
    Optional<Reservation> findById(Long id);

    @Override
    @EntityGraph(attributePaths = {"site"})
    List<Reservation> findAll();

    Optional<Reservation> findByReservationId(Integer reservationId);

    @Query("SELECT r FROM Reservation r WHERE r.chargerId = :chargerId AND r.connectorId = :connectorId AND r.status IN :statuses")
    List<Reservation> findByChargerIdAndConnectorIdAndStatusIn(
            @Param("chargerId") String chargerId,
            @Param("connectorId") Integer connectorId,
            @Param("statuses") List<ReservationStatus> statuses
    );

    @Query("SELECT r FROM Reservation r WHERE r.chargerId = :chargerId AND r.connectorId = :connectorId AND r.status = 'ACCEPTED' AND r.expiryDate > :now")
    Optional<Reservation> findActiveByChargerAndConnector(
            @Param("chargerId") String chargerId,
            @Param("connectorId") Integer connectorId,
            @Param("now") LocalDateTime now
    );

    @Query("SELECT r FROM Reservation r WHERE r.chargerId = :chargerId AND r.connectorId = :connectorId AND r.status IN :statuses AND r.expiryDate > :now")
    List<Reservation> findUnfinishedByChargerAndConnector(
            @Param("chargerId") String chargerId,
            @Param("connectorId") Integer connectorId,
            @Param("statuses") List<ReservationStatus> statuses,
            @Param("now") LocalDateTime now
    );

    @Query("SELECT r FROM Reservation r WHERE r.idTag = :idTag AND r.status = 'ACCEPTED' AND r.expiryDate > :now")
    List<Reservation> findActiveByIdTag(
            @Param("idTag") String idTag,
            @Param("now") LocalDateTime now
    );

    @Query("SELECT r FROM Reservation r WHERE r.customerId = :customerId AND r.status = 'ACCEPTED' AND r.expiryDate > :now")
    List<Reservation> findActiveByCustomerId(
            @Param("customerId") Long customerId,
            @Param("now") LocalDateTime now
    );

    @Query("SELECT r FROM Reservation r WHERE r.status = 'ACCEPTED' AND r.expiryDate < :now")
    List<Reservation> findExpiredReservations(@Param("now") LocalDateTime now);

    Optional<Reservation> findByTransactionId(Integer transactionId);

}
