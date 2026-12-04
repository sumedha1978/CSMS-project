package com.cstech.cms.controller;

import com.cstech.cms.dto.user.UserCreateRequest;
import com.cstech.cms.dto.user.UserResponse;
import com.cstech.cms.dto.user.UserUpdate;
import com.cstech.cms.enums.UserStatus;
import com.cstech.cms.request.UserFilterRequest;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.response.ResponseMessage;
import com.cstech.cms.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User Management", description = "Endpoints for administrator to manage users, roles, and account status")
@SecurityRequirement(name = "Bearer Authentication")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @Operation(
            summary = "Create a new user",
            description = "Admin only. Registers a new user into the system."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "User created successfully"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Invalid input or user already exists"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Forbidden - Admin access required"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error"
            )
    })
    @PostMapping
    public ResponseEntity<ApiResponse<UserResponse>> createUser(@Valid @RequestBody UserCreateRequest dto) {
        UserResponse response = userService.createUser(dto);
        return ResponseEntity.ok(ApiResponse.<UserResponse>builder()
                .status(Boolean.TRUE)
                .data(response)
                .message(List.of(new ResponseMessage("User created successfully")))
                .build());
    }

    @Operation(
            summary = "Update an existing user",
            description = "Admin only. Updates user's personal details, status, or role."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "User updated successfully"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "User not found"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Forbidden - Admin access required"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error"
            )
    })
    @PutMapping("/{userId}")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(@PathVariable Long userId,
                                                                @Valid @RequestBody UserUpdate dto) {
        UserResponse response = userService.updateUser(userId, dto);
        return ResponseEntity.ok(ApiResponse.<UserResponse>builder()
                .status(Boolean.TRUE)
                .data(response)
                .message(List.of(new ResponseMessage("Update user successfully")))
                .build());
    }

    @Operation(
            summary = "Update user account status",
            description = "Admin only. Updates the status (ACTIVE, INACTIVE, DELETED) of a user account."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Status updated successfully"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "User not found"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error"
            )
    })
    @PatchMapping("/{userId}/status")
    public ResponseEntity<ApiResponse<Void>> updateUserStatus(@PathVariable Long userId,
                                                              @RequestParam UserStatus status) {
        userService.updateUserStatus(userId, status);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .status(Boolean.TRUE)
                .data(null)
                .message(List.of(new ResponseMessage("Update user status successfully")))
                .build());
    }

    @Operation(
            summary = "Delete a user",
            description = "Admin only. Permanently removes a user from the system."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "User deleted successfully"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "User not found"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error"
            )
    })
    @DeleteMapping("/{userId}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long userId) {
        userService.deleteUser(userId);
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .status(Boolean.TRUE)
                .data(null)
                .message(List.of(new ResponseMessage("Delete user successfully")))
                .build());
    }

    @Operation(
            summary = "Get user by ID",
            description = "Retrieves detailed information for a specific user."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "User retrieved successfully"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404",
                    description = "User not found"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error"
            )
    })
    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<UserResponse>> getUserById(@PathVariable Long userId) {
        UserResponse response = userService.getUserById(userId);
        return ResponseEntity.ok(ApiResponse.<UserResponse>builder()
                .status(Boolean.TRUE)
                .data(response)
                .message(List.of(new ResponseMessage("User retrived successfully")))
                .build());
    }

    @Operation(
            summary = "List all users",
            description = "Retrieves a list of all users registered in the system."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "User list retrieved successfully"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error"
            )
    })
    @GetMapping
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers() {
        List<UserResponse> users = userService.getAllUsers();
        return ResponseEntity.ok(ApiResponse.<List<UserResponse>>builder()
                .status(Boolean.TRUE)
                .data(users)
                .message(List.of(new ResponseMessage("User retrieved successfully")))
                .build());
    }

    @Operation(
            summary = "Search users with filters and pagination",
            description = "Admin only. Retrieves a paginated list of users based on filter criteria like role, status, email, or keyword search."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Users searched successfully"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Forbidden - Admin access required"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error"
            )
    })
    @PostMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<UserResponse>>> searchUsers(
            @RequestBody @Valid UserFilterRequest filterRequest) {

        PageResponse<UserResponse> response = userService.searchUsers(filterRequest);

        return ResponseEntity.ok(ApiResponse.<PageResponse<UserResponse>>builder()
                .status(Boolean.TRUE)
                .data(response)
                .message(List.of(new ResponseMessage("Users searched successfully")))
                .build());
    }

    @Operation(
            summary = "Get current authenticated user profile",
            description = "Retrieves details of the currently logged-in user."
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Current user profile retrieved successfully"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Unauthorized - Authentication required"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500",
                    description = "Internal server error"
            )
    })
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUserProfile(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401).build();
        }
        UserResponse userResponseDTO = userService.getCurrentUserByEmail(authentication.getName());
        return ResponseEntity.ok(ApiResponse.<UserResponse>builder()
                .status(Boolean.TRUE)
                .data(userResponseDTO)
                .message(List.of(new ResponseMessage("User retrived successfully")))
                .build());
    }
}
