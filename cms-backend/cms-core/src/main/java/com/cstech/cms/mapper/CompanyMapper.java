package com.cstech.cms.mapper;

import com.cstech.cms.entity.Company;
import com.cstech.cms.request.CompanyRequest;
import com.cstech.cms.request.UpdateCompanyRequest;
import com.cstech.cms.response.CompanyResponse;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.ReportingPolicy;

import java.util.List;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE
)
public interface CompanyMapper {

    // ✅ Create
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "uuid", ignore = true)
    @Mapping(target = "status", constant = "ACTIVE")
    @Mapping(target = "deleted", constant = "false")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    Company companyRequestToCompanyEntity(CompanyRequest dto);


    // ✅ Response
    CompanyResponse companyEntityToCompanyResponse(Company entity);


    // ✅ List
    List<CompanyResponse> toDtoList(List<Company> entities);


    // ✅ Update (Partial)
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "name", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "deleted", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "createdBy", ignore = true)
    @Mapping(source = "email", target = "email")
    void updateRequestToCompanyEntity(UpdateCompanyRequest dto, @MappingTarget Company entity);
}