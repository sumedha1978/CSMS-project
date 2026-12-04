package com.cstech.cms.service.impl;

import com.cstech.cms.dto.vehicle.VehicleResponse;
import com.cstech.cms.dto.vehicle.VehicleSearchRequest;
import com.cstech.cms.entity.Vehicle;
import com.cstech.cms.mapper.VehicleMapper;
import com.cstech.cms.repository.VehicleRepository;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.service.VehicleService;
import com.cstech.cms.utility.CommonPageUtil;
import com.cstech.cms.utility.VehicleSpecificationUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class VehicleServiceImpl implements VehicleService {

    private final VehicleRepository vehicleRepository;

    @Override
    public PageResponse<VehicleResponse> searchVehicles(VehicleSearchRequest request) {
        log.info("Searching vehicles with criteria: {}", request);

        Sort.Direction direction = Sort.Direction.fromString(request.getSortDirection());
        Pageable pageable = PageRequest.of(request.getPage(), request.getPageSize(), Sort.by(direction, request.getSortBy()));

        Page<Vehicle> vehiclePage = vehicleRepository.findAll(VehicleSpecificationUtil.build(request), pageable);

        Page<VehicleResponse> responsePage = vehiclePage.map(VehicleMapper.INSTANCE::toResponse);
        
        return CommonPageUtil.toPageResponse(responsePage);
    }
}
