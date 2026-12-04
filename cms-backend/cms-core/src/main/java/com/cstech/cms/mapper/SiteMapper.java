package com.cstech.cms.mapper;


import com.cstech.cms.entity.Address;
import com.cstech.cms.entity.Site;
import com.cstech.cms.request.AddressRequest;
import com.cstech.cms.request.CreateSiteRequest;
import com.cstech.cms.request.UpdateSiteRequest;
import com.cstech.cms.response.AddressResponse;
import com.cstech.cms.response.SiteResponse;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE
)
public interface SiteMapper {

    /**
     * Create Site Mapping
     */
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "companyId", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "isDeleted", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    Site toEntity(CreateSiteRequest request);

    /**
     * Entity → Response DTO
     */
    SiteResponse toResponse(Site site);

    /**
     * Partial Update Mapping
     * Ignore NULL values
     */
    @BeanMapping(
            nullValuePropertyMappingStrategy =
                    NullValuePropertyMappingStrategy.IGNORE
    )
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "companyId", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "isDeleted", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    void updateEntity(
            UpdateSiteRequest request,
            @MappingTarget Site site
    );

    /**
     * Address Mapping
     */
    Address toAddress(AddressRequest dto);

    AddressResponse toAddressResponse(Address address);
}