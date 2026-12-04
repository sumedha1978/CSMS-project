package com.cstech.cms.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class FreezePricingApiResponse {

    private FreezePricingResponse data;

    private List<ResponseMessage> message;

    private boolean status;
}
