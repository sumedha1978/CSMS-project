package com.cstech.cms.service.impl;

import com.cstech.cms.entity.Company;
import com.cstech.cms.enums.CompanyStatus;
import com.cstech.cms.exception.CustomException;
import com.cstech.cms.mapper.CompanyMapper;
import com.cstech.cms.repository.CompanyRepository;
import com.cstech.cms.request.CompanyRequest;
import com.cstech.cms.request.UpdateCompanyRequest;
import com.cstech.cms.response.CompanyResponse;
import com.cstech.cms.service.CompanyService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class CompanyServiceImpl implements CompanyService {

    private final CompanyRepository repository;
    private final CompanyMapper mapper;

    @Override
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public CompanyResponse registerCompany(CompanyRequest request) {

        if (repository.existsBySlug(request.getSlug())) {
            throw new RuntimeException("Slug already exists");
        }

        Company entity = mapper.companyRequestToCompanyEntity(request);
        return mapper.companyEntityToCompanyResponse(repository.save(entity));
    }

    @Override
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public CompanyResponse getCompanyById(Long id) {
        Company company = repository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new EntityNotFoundException("Company not found"));
        return mapper.companyEntityToCompanyResponse(company);
    }

    @Override
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public List<CompanyResponse> getAllCompanies() {
        return repository.findAllByDeletedFalse()
                .stream()
                .map(mapper::companyEntityToCompanyResponse)
                .toList();
    }

    @Override
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public CompanyResponse updateCompany(Long id, UpdateCompanyRequest request) {

        log.info("Updating company with id " + id);
        Company company = repository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new CustomException(
                        HttpStatus.NOT_FOUND,
                        "Company not found with id " + id
                ));


        if (Boolean.TRUE.equals(company.getDeleted())) {
            throw new CustomException(
                    HttpStatus.GONE, // ✅ 410 Gone (best semantic match)
                    "Company is deleted"
            );
        }

        // ✅ Check if deactivated
        if (company.getStatus() == CompanyStatus.DEACTIVATED) {
            throw new CustomException(
                    HttpStatus.BAD_REQUEST,
                    "Company is deactivated and cannot be updated"
            );
        }

        mapper.updateRequestToCompanyEntity(request, company);

        return mapper.companyEntityToCompanyResponse(repository.save(company));
    }

    @Override
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public void deleteCompany(Long id) {

        Company company = repository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new CustomException(HttpStatus.NOT_FOUND,"Company not found with id " +id));

        // ✅ Business rule using CompanyStatus
        if (company.getStatus() == CompanyStatus.DEACTIVATED) {
            throw new RuntimeException("Cannot delete deactivated company");
        }

        // ✅ Soft delete
        company.setDeleted(true);
        repository.save(company);
    }
}
