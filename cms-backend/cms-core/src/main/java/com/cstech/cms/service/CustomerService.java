package com.cstech.cms.service;

import com.cstech.cms.dto.customer.CustomerCreate;
import com.cstech.cms.dto.customer.CustomerResponse;
import com.cstech.cms.dto.customer.CustomerUpdate;
import com.cstech.cms.request.CustomerFilterRequest;
import com.cstech.cms.response.PageResponse;
import org.springframework.security.core.parameters.P;

import java.util.List;

public interface CustomerService {

    CustomerResponse createCustomer(CustomerCreate customerCreate);

    List<CustomerResponse> getAllCustomers();

    CustomerResponse getCustomerById(@P("id") Long id);

    CustomerResponse updateCustomer(@P("id") Long id, CustomerUpdate customerUpdate);

    boolean isCurrentCustomer(Long id);

    void deleteCustomer(Long id);

    PageResponse<CustomerResponse> searchCustomers(CustomerFilterRequest req);
}
