package com.cstech.cms.response;

import com.cstech.cms.enums.CompanyStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


import java.time.Instant;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CompanyResponse {

    private Long id;

    private String uuid;

    private String name;

    private String slug;

    private CompanyStatus status;

    private String email;

    private Boolean deleted;

    private Instant createdAt;
}
