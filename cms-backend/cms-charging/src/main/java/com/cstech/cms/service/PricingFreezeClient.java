package com.cstech.cms.service;

import com.cstech.cms.exception.CustomException;
import com.cstech.cms.request.FreezePricingRequest;
import com.cstech.cms.response.ApiResponse;
import com.cstech.cms.response.FreezePricingApiResponse;
import com.cstech.cms.response.FreezePricingResponse;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
@Service
@Slf4j
@RequiredArgsConstructor
public class PricingFreezeClient {

    private final RestTemplate restTemplate;
    private final MeterRegistry meterRegistry;

    @Value("${billing.service.url:http://localhost:8090}")
    private String billingServiceUrl;

    @Value("${pricing.internal.token:}")
    private String internalToken;

    @Value("${pricing.freeze.connect-timeout-ms:3000}")
    private int connectTimeoutMs;

    @Value("${pricing.freeze.read-timeout-ms:5000}")
    private int readTimeoutMs;

    @PostConstruct
    void configureTimeouts() {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(connectTimeoutMs);
        requestFactory.setReadTimeout(readTimeoutMs);
        restTemplate.setRequestFactory(requestFactory);
        log.info("event=pricing_freeze_timeout_configured connectTimeoutMs={} readTimeoutMs={}", connectTimeoutMs, readTimeoutMs);
    }

    public FrozenPricing freeze(
            Long companyId,
            Long siteId,
            Integer transactionId,
            LocalDateTime sessionStart) {

        meterRegistry.counter("pricing_freeze_requests_total").increment();
        Timer.Sample sample = Timer.start(meterRegistry);
        try {
            validateConfiguration();

            HttpHeaders headers = buildHeaders(companyId);

            FreezePricingRequest request = FreezePricingRequest.builder()
                    .siteId(siteId)
                    .transactionId(transactionId)
                    .sessionStart(sessionStart)
                    .build();

            HttpEntity<FreezePricingRequest> entity =
                    new HttpEntity<>(request, headers);

            log.info("event=pricing_freeze_request transactionId={} companyId={} siteId={} url={}",
                    transactionId, companyId, siteId, billingServiceUrl + "/api/pricing/v1/internal/freeze");

            ResponseEntity<FreezePricingApiResponse> response =
                    restTemplate.exchange(
                            billingServiceUrl + "/api/pricing/v1/internal/freeze",
                            HttpMethod.POST,
                            entity,
                            FreezePricingApiResponse.class);

            FreezePricingApiResponse body = response.getBody();

            if (body == null || !body.isStatus() || body.getData() == null) {
                log.warn("event=pricing_freeze_invalid_response transactionId={} companyId={} siteId={} httpStatus={} bodyPresent={}",
                        transactionId, companyId, siteId, response.getStatusCode(), body != null);
                throw new CustomException("Pricing freeze failed for transaction " + transactionId
                        + ": pricing service returned invalid response");
            }

            FreezePricingResponse pricing = body.getData();

            log.info("event=pricing_freeze_success transactionId={} companyId={} siteId={} snapshotId={} finalRatePerKwh={} currency={}",
                    transactionId, companyId, siteId, pricing.getSnapshotId(), pricing.getFinalRatePerKwh(), pricing.getCurrency());

            return new FrozenPricing(
                    pricing.getSnapshotId(),
                    pricing.getFinalRatePerKwh(),
                    pricing.getCurrency());

        } catch (CustomException ex) {
            meterRegistry.counter("pricing_freeze_failures_total").increment();
            throw ex;
        } catch (HttpStatusCodeException ex) {
            meterRegistry.counter("pricing_freeze_failures_total").increment();
            log.warn("event=pricing_freeze_http_error transactionId={} companyId={} siteId={} url={} httpStatus={} responseBody={}",
                    transactionId, companyId, siteId, billingServiceUrl + "/api/pricing/v1/internal/freeze", ex.getStatusCode(), ex.getResponseBodyAsString());
            throw new CustomException("Pricing freeze failed for transaction " + transactionId
                    + ": pricing service returned HTTP " + ex.getStatusCode().value());
        } catch (ResourceAccessException ex) {
            meterRegistry.counter("pricing_freeze_failures_total").increment();
            log.error("event=pricing_freeze_timeout_or_network_error transactionId={} companyId={} siteId={} url={} message={}",
                    transactionId, companyId, siteId, billingServiceUrl + "/api/pricing/v1/internal/freeze", ex.getMessage(), ex);
            throw new CustomException("Pricing freeze failed for transaction " + transactionId
                    + ": pricing service unavailable or timed out");
        } catch (RestClientException ex) {
            meterRegistry.counter("pricing_freeze_failures_total").increment();
            log.error("event=pricing_freeze_client_error transactionId={} companyId={} siteId={} url={} message={}",
                    transactionId, companyId, siteId, billingServiceUrl + "/api/pricing/v1/internal/freeze", ex.getMessage(), ex);
            throw new CustomException("Pricing freeze failed for transaction " + transactionId
                    + ": pricing service call failed");
        } catch (Exception ex) {
            meterRegistry.counter("pricing_freeze_failures_total").increment();
            log.error("event=pricing_freeze_unexpected_error transactionId={} companyId={} siteId={} url={} message={}",
                    transactionId, companyId, siteId, billingServiceUrl + "/api/pricing/v1/internal/freeze", ex.getMessage(), ex);
            throw new CustomException("Pricing freeze failed for transaction " + transactionId
                    + ": unexpected error");
        } finally {
            sample.stop(meterRegistry.timer("pricing_freeze_request_time_seconds"));
        }
    }

    private void validateConfiguration() {

        if (internalToken == null || internalToken.isBlank()) {
            log.error("event=pricing_freeze_missing_token billingUrl={} property=pricing.internal.token env=PRICING_INTERNAL_TOKEN",
                    billingServiceUrl);
            throw new CustomException(
                    "pricing.internal.token must be configured");
        }
    }

    private HttpHeaders buildHeaders(Long companyId) {

        HttpHeaders headers = new HttpHeaders();

        headers.set("X-Internal-Pricing-Token", internalToken);

        headers.set("X-Tenant-Id", companyId.toString());

        return headers;
    }

    public record FrozenPricing(
            Long snapshotId,
            BigDecimal ratePerKwh,
            String currency) {
    }
}
