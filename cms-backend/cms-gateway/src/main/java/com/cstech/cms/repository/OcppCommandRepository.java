package com.cstech.cms.repository;

import com.cstech.cms.entity.OcppCommand;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OcppCommandRepository extends JpaRepository<OcppCommand, Long> {

    Optional<OcppCommand> findByUid(String uid);

    List<OcppCommand> findByChargerIdOrderByCreatedAtDesc(String chargerId);

    List<OcppCommand> findAllByOrderByCreatedAtDesc();

}