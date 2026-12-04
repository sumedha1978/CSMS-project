package com.cstech.cms.mapper;


import com.cstech.cms.dto.user.UserCreateRequest;
import com.cstech.cms.dto.user.UserResponse;
import com.cstech.cms.dto.user.UserUpdate;
import com.cstech.cms.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface UserMapper {

    UserMapper INSTANCE = Mappers.getMapper(UserMapper.class);

    @Mapping(source = "name", target = "name")
    @Mapping(source = "email", target = "email")
    @Mapping(source = "password", target = "password")
    @Mapping(source = "role", target = "role")
    @Mapping(source = "phoneNumber", target = "phoneNumber")
    @Mapping(target = "companyId", ignore = true)
    User userCreateRequestToUserEntity(UserCreateRequest dto);


    @Mapping(source = "name", target = "name")
    @Mapping(source = "role", target = "role")
    @Mapping(source = "userStatus", target = "userStatus")
    @Mapping(source = "phoneNumber", target = "phoneNumber")
    @Mapping(target = "companyId", ignore = true)
    void userUpdateToUserEntity(UserUpdate dto, @MappingTarget User user);

    @Mapping(source = "id", target = "id")
    @Mapping(source = "name", target = "name")
    @Mapping(source = "email", target = "email")
    @Mapping(source = "role", target = "role")
    @Mapping(source = "phoneNumber", target = "phoneNumber")
    @Mapping(source = "userStatus", target = "userStatus")
    UserResponse userEntityToUserResponse(User user);
}

