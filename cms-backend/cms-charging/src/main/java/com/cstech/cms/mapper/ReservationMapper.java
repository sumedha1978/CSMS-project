package com.cstech.cms.mapper;

import com.cstech.cms.dto.reservation.ReservationResponse;
import com.cstech.cms.entity.Reservation;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.NullValuePropertyMappingStrategy;

import java.util.List;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface ReservationMapper {

    @Mapping(source = "site.id", target = "siteId")
    @Mapping(source = "site.siteName", target = "siteName")
    ReservationResponse toResponse(Reservation reservation);

    List<ReservationResponse> toResponseList(List<Reservation> reservations);
}
