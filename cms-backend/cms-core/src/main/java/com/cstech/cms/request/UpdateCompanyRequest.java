package com.cstech.cms.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Builder
public class UpdateCompanyRequest {

    private String name;
    private String slug;
    private String email;
    private String phone;
    private String website;
    private String country;
    private String timezone;
    private String logoUrl;
    private String description;
    private String address;
}