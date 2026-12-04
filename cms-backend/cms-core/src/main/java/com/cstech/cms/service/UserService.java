package com.cstech.cms.service;

import com.cstech.cms.dto.user.UserCreateRequest;
import com.cstech.cms.dto.user.UserResponse;
import com.cstech.cms.dto.user.UserUpdate;
import com.cstech.cms.enums.UserStatus;

import java.util.List;

public interface UserService {
    UserResponse createUser(UserCreateRequest dto);

    UserResponse updateUser(Long userId, UserUpdate dto);

    void updateUserStatus(Long userId, UserStatus status);

    void deleteUser(Long userId);

    UserResponse getUserById(Long id);

    List<UserResponse> getAllUsers();

    com.cstech.cms.response.PageResponse<UserResponse> searchUsers(com.cstech.cms.request.UserFilterRequest req);

    UserResponse getCurrentUserByEmail(String email);
}
