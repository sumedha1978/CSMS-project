package com.cstech.cms.service.impl;

import com.cstech.cms.config.AesGcmUtil;
import com.cstech.cms.context.TenantContext;
import com.cstech.cms.dto.user.UserCreateRequest;
import com.cstech.cms.dto.user.UserResponse;
import com.cstech.cms.dto.user.UserUpdate;
import com.cstech.cms.entity.User;
import com.cstech.cms.enums.Role;
import com.cstech.cms.enums.UserStatus;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.mapper.UserMapper;
import com.cstech.cms.repository.CompanyRepository;
import com.cstech.cms.repository.CustomerRepository;
import com.cstech.cms.repository.UserRepository;
import com.cstech.cms.request.UserFilterRequest;
import com.cstech.cms.response.PageResponse;
import com.cstech.cms.service.UserService;
import com.cstech.cms.utility.CommonPageUtil;
import com.cstech.cms.utility.TenantSecurityUtil;
import com.cstech.cms.utility.UserSpecificationUtil;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Slf4j
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final AesGcmUtil aesGcmUtil;
    private final PasswordEncoder passwordEncoder;
    private final CustomerRepository customerRepository;
    private final CompanyRepository companyRepository;

    private static final Map<String, String> SORT_FIELD_MAPPING = Map.ofEntries(
            Map.entry("id", "id"),
            Map.entry("name", "name"),
            Map.entry("email", "email"),
            Map.entry("phoneNumber", "phoneNumber"),
            Map.entry("role", "role"),
            Map.entry("userStatus", "userStatus")
    );

    public UserServiceImpl(
            UserRepository userRepository,
            UserMapper userMapper,
            AesGcmUtil aesGcmUtil,
            PasswordEncoder passwordEncoder,
            CustomerRepository customerRepository,
            CompanyRepository companyRepository
    ) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.aesGcmUtil = aesGcmUtil;
        this.passwordEncoder = passwordEncoder;
        this.customerRepository = customerRepository;
        this.companyRepository = companyRepository;
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    @CacheEvict(value = "users", allEntries = true)
    public UserResponse createUser(UserCreateRequest dto) {
        Role requestedRole = validateAssignableUserRole(dto.getRole());
        Long companyId = resolveCreateCompanyId(dto.getCompanyId());

        if (userRepository.findByEmail(dto.getEmail()).isPresent() ||
                customerRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists in the system");
        }

        User user = userMapper.userCreateRequestToUserEntity(dto);
        user.setCompanyId(companyId);
        user.setUserStatus(UserStatus.ACTIVE);

        // 🔐 Encrypt password (REQUIRED)
        user.setPassword(aesGcmUtil.encrypt(dto.getPassword()));

        // 🔐 Encrypt ONLY phone number
        user.setPhoneNumber(aesGcmUtil.encrypt(dto.getPhoneNumber()));

        user.setRole(requestedRole);

        user = userRepository.save(user);
        return UserToUserResponse(user);
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    @Caching(evict = {
            @CacheEvict(value = "users", key = "#userId"),
            @CacheEvict(value = "users", allEntries = true) // To clear by email cache as well
    })
    public UserResponse updateUser(Long userId, UserUpdate dto) {
        if (dto.getRole() != null) {
            validateAssignableUserRole(dto.getRole());
        }

        User user = findVisibleUser(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        userMapper.userUpdateToUserEntity(dto, user);

        if (dto.getCompanyId() != null) {
            validateUpdateCompany(dto.getCompanyId());
            user.setCompanyId(dto.getCompanyId());
        }

        // 🔐 Encrypt phone only if updated (after mapping which might have set it to plaintext)
        if (dto.getPhoneNumber() != null) {
            user.setPhoneNumber(aesGcmUtil.encrypt(dto.getPhoneNumber()));
        }


        user = userRepository.save(user);
        return UserToUserResponse(user);
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    @CacheEvict(value = "users", allEntries = true)
    public void updateUserStatus(Long userId, UserStatus status) {
        User user = findVisibleUser(userId)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND,"User not found"));
        user.setUserStatus(status);
        userRepository.save(user);
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    @CacheEvict(value = "users", allEntries = true)
    public void deleteUser(Long userId) {
        User user = findVisibleUser(userId)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND,"User not found"));
        userRepository.delete(user);
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    @Cacheable(value = "users", key = "#id")
    public UserResponse getUserById(Long id) {
        log.info("Fetching user with ID: {} from DATABASE (Cache Miss)", id);
        return findVisibleUser(id)
                .map(this::UserToUserResponse)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    public List<UserResponse> getAllUsers() {
        List<User> users = TenantSecurityUtil.isGlobalSuperAdmin()
                ? userRepository.findAll()
                : userRepository.findAllByCompanyId(TenantSecurityUtil.currentCompanyIdOrFail());

        return users
                .stream()
                .map(this::UserToUserResponse)
                .collect(Collectors.toList());
    }

    @Override
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'COMPANY_ADMIN')")
    public PageResponse<UserResponse> searchUsers(UserFilterRequest req) {

        String requestedSortBy = (req.getSortBy() == null || req.getSortBy().isBlank())
                ? "id"
                : req.getSortBy().trim();

        String sortBy = SORT_FIELD_MAPPING.get(requestedSortBy);

        if (sortBy == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST,
                    "Unsupported sortBy value: " + requestedSortBy);
        }

        Pageable pageable = CommonPageUtil.buildPageable(
                req.getPage(),
                req.getSize(),
                sortBy,
                req.getSortDirection() == null ? null : req.getSortDirection().trim().toUpperCase(Locale.ROOT),
                "id",                 // default sort
                "id",                 // secondary sort (stability)
                Sort.Direction.DESC
        );

        Page<User> userPage = userRepository.findAll(
                TenantSecurityUtil.tenantScopedSpec(UserSpecificationUtil.build(req)),
                pageable
        );

        return CommonPageUtil.toPageResponse(userPage, this::UserToUserResponse);
    }

    @Override
    @Cacheable(value = "users", key = "#email")
    public UserResponse getCurrentUserByEmail(String email) {
        log.info("Fetching user with EMAIL: {} from DATABASE (Cache Miss)", email);
        User user = findVisibleUserByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found with email: " + email)
                );
        return UserToUserResponse(user);
    }

    private UserResponse UserToUserResponse(User user) {
        UserResponse dto = userMapper.userEntityToUserResponse(user);

        // 🔓 Decrypt phone number only if not null
        if (user.getPhoneNumber() != null && !user.getPhoneNumber().isEmpty()) {
            try {
                dto.setPhoneNumber(aesGcmUtil.decrypt(user.getPhoneNumber()));
            } catch (Exception e) {
                // If decryption fails (e.g. legacy plaintext), return as is
                dto.setPhoneNumber(user.getPhoneNumber());
            }
        }

        return dto;
    }

    private Optional<User> findVisibleUser(Long userId) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return userRepository.findById(userId);
        }

        return userRepository.findByIdAndCompanyId(userId, TenantSecurityUtil.currentCompanyIdOrFail());
    }

    private Optional<User> findVisibleUserByEmail(String email) {
        if (TenantSecurityUtil.isGlobalSuperAdmin()) {
            return userRepository.findByEmail(email);
        }

        return userRepository.findByEmailAndCompanyId(email, TenantSecurityUtil.currentCompanyIdOrFail());
    }

    private Role validateAssignableUserRole(Role role) {
        Role requestedRole = role == null ? Role.ENGINEER : role;
        if (requestedRole == Role.SUPER_ADMIN || requestedRole == Role.CUSTOMER) {
            throw new CustomException(HttpStatus.FORBIDDEN, "Cannot assign role " + requestedRole + " from this endpoint");
        }
        return requestedRole;
    }

    private Long resolveCreateCompanyId(Long requestedCompanyId) {
        Long companyId = TenantSecurityUtil.isSuperAdmin() ? requestedCompanyId : TenantSecurityUtil.currentCompanyIdOrFail();
        if (companyId == null) {
            throw new CustomException(HttpStatus.BAD_REQUEST, "companyId is required when SUPER_ADMIN creates a company user");
        }

        validateCompanyExists(companyId);

        if (!TenantSecurityUtil.isSuperAdmin() && requestedCompanyId != null && !requestedCompanyId.equals(companyId)) {
            throw new CustomException(HttpStatus.FORBIDDEN, "Cannot assign user to another company");
        }

        return companyId;
    }

    private void validateUpdateCompany(Long companyId) {
        validateCompanyExists(companyId);

        if (!TenantSecurityUtil.isSuperAdmin() && !companyId.equals(TenantSecurityUtil.currentCompanyIdOrFail())) {
            throw new CustomException(HttpStatus.FORBIDDEN, "Cannot assign user to another company");
        }
    }

    private void validateCompanyExists(Long companyId) {
        companyRepository.findByIdAndDeletedFalse(companyId)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND, "Company not found with id: " + companyId));
    }
}
