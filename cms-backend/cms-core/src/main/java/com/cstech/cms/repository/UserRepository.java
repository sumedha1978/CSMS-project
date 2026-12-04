package com.cstech.cms.repository;

import com.cstech.cms.entity.User;
import com.cstech.cms.enums.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long>, JpaSpecificationExecutor<User> {

    @Query("SELECT u FROM User u WHERE LOWER(u.email) = LOWER(:email)")
    Optional<User> findByEmail(@Param("email") String email);

    Optional<User> findByIdAndCompanyId(Long id, Long companyId);

    Optional<User> findByEmailAndCompanyId(String email, Long companyId);

    List<User> findAllByCompanyId(Long companyId);

    @Modifying
    @Transactional
    @Query("UPDATE User u SET u.userStatus = :status WHERE u.id = :userId AND u.companyId = :companyId")
    int updateUserStatusByCompanyId(
            @Param("userId") Long userId,
            @Param("status") UserStatus status,
            @Param("companyId") Long companyId
    );

}
