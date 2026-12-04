package com.cstech.cms.service;

import com.cstech.cms.entity.OcppCommand;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.repository.OcppCommandRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OcppCommandQueryService {

    private final OcppCommandRepository repository;

    public List<OcppCommand> getAll() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    public OcppCommand getById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new CustomException(
                                HttpStatus.NOT_FOUND,
                                "Command not found"
                        ));
    }

    public List<OcppCommand> getByCharger(
            String chargerId
    ) {

        return repository.findByChargerIdOrderByCreatedAtDesc(
                chargerId
        );
    }
}