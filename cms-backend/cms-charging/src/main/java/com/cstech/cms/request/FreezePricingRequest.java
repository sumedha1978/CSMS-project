package com.cstech.cms.request;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FreezePricingRequest {

    private Long siteId;

    private Integer transactionId;

    private LocalDateTime sessionStart;
}
