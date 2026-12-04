package com.cstech.cms.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CompanyRequest {

    @NotBlank(message = "Company name is required")
    @Size(max = 255, message = "Name cannot exceed 255 characters")
    private String name;

    @NotBlank(message = "Slug is required")
    @Size(max = 100, message = "Slug cannot exceed 100 characters")
    @Pattern(
            regexp = "^[a-z0-9-]+$",
            message = "Slug must contain only lowercase letters, numbers, and hyphens"
    )
    private String slug;

    @Email(message = "Invalid email format")
    @Size(max = 255, message = "Email cannot exceed 255 characters")
    private String email;

    @Pattern(
            regexp = "^[0-9+\\-() ]*$",
            message = "Phone number contains invalid characters"
    )
    @Size(max = 30, message = "Phone number cannot exceed 30 characters")
    private String phone;

    @Pattern(
            regexp = "^(https?://).*",
            message = "Website must be a valid URL starting with http:// or https://"
    )
    @Size(max = 255, message = "Website cannot exceed 255 characters")
    private String website;

    @Size(max = 100, message = "Country cannot exceed 100 characters")
    private String country;

    @Size(max = 100, message = "Timezone cannot exceed 100 characters")
    private String timezone;

    @Pattern(
            regexp = "^(https?://).*",
            message = "Logo URL must be a valid URL"
    )
    @Size(max = 1000, message = "Logo URL cannot exceed 1000 characters")
    private String logoUrl;

    @Size(max = 2000, message = "Description cannot exceed 2000 characters")
    private String description;

    @Size(max = 500, message = "Address cannot exceed 500 characters")
    private String address;
}