package com.cstech.cms.service;

import com.cstech.cms.request.CompanyRequest;
import com.cstech.cms.request.UpdateCompanyRequest;
import com.cstech.cms.response.CompanyResponse;

import java.util.List;

public interface CompanyService {

    CompanyResponse registerCompany(CompanyRequest request);

    CompanyResponse getCompanyById(Long id);

    List<CompanyResponse> getAllCompanies();

    CompanyResponse updateCompany(Long id, UpdateCompanyRequest request);

    void deleteCompany(Long id);
}
