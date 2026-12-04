package com.cstech.cms.mapper;

import com.cstech.cms.dto.customer.CustomerCreate;
import com.cstech.cms.dto.customer.CustomerResponse;
import com.cstech.cms.dto.customer.CustomerUpdate;
import com.cstech.cms.entity.Customer;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface CustomerMapper {

    CustomerMapper INSTANCE = Mappers.getMapper(CustomerMapper.class);

//    com.cstech.cms.dto.customer.CustomerResponseDTO customerToCustomerResponseDTO(Customer customer);
    @Mapping(source = "id", target = "id")
    @Mapping(source = "firstName", target = "firstName")
    @Mapping(source = "lastName", target = "lastName")
    @Mapping(source = "email", target = "email")
    @Mapping(source = "phoneNumber", target = "phoneNumber")
    @Mapping(source = "address", target = "address")
    @Mapping(source = "city", target = "city")
    @Mapping(source = "state", target = "state")
    @Mapping(source = "postalCode", target = "postalCode")
    @Mapping(source = "country", target = "country")
    @Mapping(source = "registrationDate", target = "registrationDate")
    @Mapping(source = "status", target = "status")
    CustomerResponse customerEntityToCustomerResponse(Customer customer);


//    @Mapping(target = "password", ignore = true)
//    Customer customerCreateDTOToCustomer(com.cstech.cms.dto.customer.CustomerCreateDTO customerCreateDTO);
    @Mapping(source = "firstName", target = "firstName")
    @Mapping(source = "lastName", target = "lastName")
    @Mapping(source = "email", target = "email")
    @Mapping(source = "password", target = "password")
    @Mapping(source = "phoneNumber", target = "phoneNumber")
    @Mapping(source = "address", target = "address")
    @Mapping(source = "city", target = "city")
    @Mapping(source = "state", target = "state")
    @Mapping(source = "postalCode", target = "postalCode")
    @Mapping(source = "country", target = "country")
    Customer customerCreateToCustomerEntity(CustomerCreate customerCreate);

//    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
//    void updateCustomerFromDto(com.cstech.cms.dto.customer.CustomerUpdateDTO customerUpdateDTO, @MappingTarget Customer customer);


        @Mapping(source = "firstName", target = "firstName")
        @Mapping(source = "lastName", target = "lastName")
        @Mapping(source = "email", target = "email")
        @Mapping(source = "phoneNumber", target = "phoneNumber")
        @Mapping(source = "address", target = "address")
        @Mapping(source = "city", target = "city")
        @Mapping(source = "state", target = "state")
        @Mapping(source = "postalCode", target = "postalCode")
        @Mapping(source = "country", target = "country")
        void updateCustomerFromCustomerUpdate(CustomerUpdate customerUpdate, @MappingTarget Customer customer);
}

