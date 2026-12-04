package com.cstech.cms.grpc;

import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.RfidTag;
import com.cstech.cms.enums.CustomerStatus;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.RfidTagRepository;
import io.grpc.stub.StreamObserver;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.devh.boot.grpc.server.service.GrpcService;

import java.time.LocalDateTime;
import java.util.Optional;

@GrpcService
@RequiredArgsConstructor
@Slf4j
public class ChargerAuthServiceImpl extends ChargerAuthServiceGrpc.ChargerAuthServiceImplBase {

    private final ChargerRepository chargerRepository;
    private final RfidTagRepository rfidTagRepository;

    @Override
    public void verifyChargerConnection(VerifyChargerRequest request, StreamObserver<VerifyChargerResponse> responseObserver) {
        String chargerId = request.getChargerId();
        String authToken = request.getAuthToken();
        log.info("gRPC: Verifying connection for chargerId: {}", chargerId);

        Optional<Charger> chargerOpt = chargerRepository.findById(chargerId);
        VerifyChargerResponse.Builder builder = VerifyChargerResponse.newBuilder();

        if (chargerOpt.isPresent()) {
            Charger charger = chargerOpt.get();
            // Perform token validation
            boolean allowed = charger.getAuthToken() != null && charger.getAuthToken().equals(authToken);
            
            builder.setAllowed(allowed)
                   .setCompanyId(charger.getCompanyId() != null ? charger.getCompanyId() : 0L)
                   .setStatus(allowed ? "ACCEPTED" : "UNAUTHORIZED");
        } else {
            builder.setAllowed(false)
                   .setCompanyId(0L)
                   .setStatus("NOT_FOUND");
        }

        responseObserver.onNext(builder.build());
        responseObserver.onCompleted();
    }

    @Override
    public void authorizeRfid(AuthorizeRfidRequest request, StreamObserver<AuthorizeRfidResponse> responseObserver) {
        String idTag = request.getIdTag();
        Long companyId = request.getCompanyId();
        log.info("gRPC: Authorizing RFID tag: {} for companyId: {}", idTag, companyId);

        Optional<RfidTag> rfidOpt = rfidTagRepository.findById(idTag);
        AuthorizeRfidResponse.Builder builder = AuthorizeRfidResponse.newBuilder();

        if (rfidOpt.isPresent()) {
            RfidTag tag = rfidOpt.get();
            // Validate company scope & expiry
            boolean companyMatches = tag.getCompanyId() != null && tag.getCompanyId().equals(companyId);
            boolean notExpired = tag.getExpiryDate() == null || tag.getExpiryDate().isAfter(LocalDateTime.now());
            boolean active = tag.getStatus() == CustomerStatus.ACTIVE;

            if (companyMatches && notExpired && active) {
                String customerName = "";
                if (tag.getCustomer() != null) {
                    String fn = tag.getCustomer().getFirstName() != null ? tag.getCustomer().getFirstName() : "";
                    String ln = tag.getCustomer().getLastName() != null ? tag.getCustomer().getLastName() : "";
                    customerName = (fn + " " + ln).trim();
                }
                builder.setStatus("Accepted")
                       .setCustomerId(tag.getCustomer() != null ? tag.getCustomer().getId() : 0L)
                       .setCustomerName(customerName);
            } else if (!companyMatches) {
                builder.setStatus("Invalid")
                       .setCustomerId(0L)
                       .setCustomerName("");
            } else if (!notExpired) {
                builder.setStatus("Expired")
                       .setCustomerId(0L)
                       .setCustomerName("");
            } else {
                builder.setStatus("Blocked")
                       .setCustomerId(0L)
                       .setCustomerName("");
            }
        } else {
            builder.setStatus("Invalid")
                   .setCustomerId(0L)
                   .setCustomerName("");
        }

        responseObserver.onNext(builder.build());
        responseObserver.onCompleted();
    }
}
