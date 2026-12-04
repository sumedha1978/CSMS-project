package com.cstech.cms.service;

import com.cstech.cms.dto.vehicle.VehicleSearchRequest;
import com.cstech.cms.dto.vehicle.VehicleResponse;
import com.cstech.cms.response.PageResponse;

public interface VehicleService {
    PageResponse<VehicleResponse> searchVehicles(VehicleSearchRequest request);
}
