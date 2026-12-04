package com.cstech.cms.grpc;

import com.cstech.cms.entity.Charger;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.service.TransactionService;
import com.cstech.cms.context.TenantContext;
import io.grpc.stub.StreamObserver;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.devh.boot.grpc.client.inject.GrpcClient;
import net.devh.boot.grpc.server.service.GrpcService;

import java.time.Instant;
import java.util.Optional;

@GrpcService
@RequiredArgsConstructor
@Slf4j
public class ChargingGrpcServiceImpl extends ChargingGrpcServiceGrpc.ChargingGrpcServiceImplBase {

    private final ChargerRepository chargerRepository;
    private final TransactionService transactionService;

    @GrpcClient("cms-core")
    private ChargerAuthServiceGrpc.ChargerAuthServiceBlockingStub chargerAuthServiceStub;

    @Override
    public void processBootNotification(BootRequest request, StreamObserver<BootResponse> responseObserver) {
        String chargerId = request.getChargerId();
        log.info("gRPC: Processing BootNotification for charger: {}", chargerId);

        Optional<Charger> chargerOpt = chargerRepository.findById(chargerId);
        boolean chargerExists = chargerOpt.isPresent();

        if (chargerExists) {
            Charger charger = chargerOpt.get();
            try {
                TenantContext.setCurrentTenant(charger.getCompanyId());
                java.util.List<com.cstech.cms.entity.ChargingTransaction> activeTxs =
                        transactionService.findActiveByCharger(chargerId);

                for (com.cstech.cms.entity.ChargingTransaction tx : activeTxs) {
                    try {
                        log.info("Force stopping transaction {} on BootNotification for charger: {}", tx.getTransactionId(), chargerId);
                        transactionService.forceStopWithEnergyRecovery(tx, "PowerUp");
                    } catch (Exception e) {
                        log.error("Failed to force-stop transaction {} during boot cleanup", tx.getTransactionId(), e);
                    }
                }
            } catch (Exception e) {
                log.error("Error cleaning up transactions during BootNotification for charger: {}", chargerId, e);
            } finally {
                TenantContext.clear();
            }
        }
        
        BootResponse response = BootResponse.newBuilder()
                .setStatus(chargerExists ? "Accepted" : "Rejected")
                .setInterval(60)
                .setCurrentTime(Instant.now().toString())
                .build();

        responseObserver.onNext(response);
        responseObserver.onCompleted();
    }

    @Override
    public void processStartTransaction(StartTxRequest request, StreamObserver<StartTxResponse> responseObserver) {
        String chargerId = request.getChargerId();
        log.info("gRPC: Processing StartTransaction for charger: {}, connector: {}", chargerId, request.getConnectorId());

        Optional<Charger> chargerOpt = chargerRepository.findById(chargerId);
        StartTxResponse.Builder builder = StartTxResponse.newBuilder();

        if (chargerOpt.isPresent()) {
            Charger charger = chargerOpt.get();
            Long customerId = null;
            try {
                // Query core-service via gRPC to authenticate the RFID tag and get customerId
                AuthorizeRfidRequest authReq = AuthorizeRfidRequest.newBuilder()
                        .setIdTag(request.getIdTag())
                        .setCompanyId(charger.getCompanyId() != null ? charger.getCompanyId() : 0L)
                        .build();
                
                AuthorizeRfidResponse authRes = chargerAuthServiceStub.authorizeRfid(authReq);

                if ("Accepted".equals(authRes.getStatus())) {
                    customerId = authRes.getCustomerId() != 0L ? authRes.getCustomerId() : null;
                    String customerName = authRes.getCustomerName() != null ? authRes.getCustomerName() : "";
                    
                    com.cstech.cms.dto.ocpp.StartTransactionRequest startDto = new com.cstech.cms.dto.ocpp.StartTransactionRequest();
                    startDto.setConnectorId(request.getConnectorId());
                    startDto.setIdTag(request.getIdTag());
                    startDto.setMeterStart(request.getMeterStart());
                    startDto.setTimestamp(request.getTimestamp());

                    TenantContext.setCurrentTenant(charger.getCompanyId());
                    int txId = transactionService.start(chargerId, startDto, customerId, customerName);

                    builder.setStatus("Accepted")
                           .setTransactionId(txId);
                } else {
                    log.warn("gRPC: RFID tag authorization rejected by core: {}", authRes.getStatus());
                    builder.setStatus(authRes.getStatus())
                           .setTransactionId(0);
                }
            } catch (Exception e) {
                log.error("gRPC: Failed to start transaction chargerId={} companyId={} connectorId={} customerId={} message={}",
                        chargerId, charger.getCompanyId(), request.getConnectorId(),
                        customerId, e.getMessage(), e);
                builder.setStatus("Rejected")
                       .setTransactionId(0);
            } finally {
                TenantContext.clear();
            }
        } else {
            log.warn("gRPC: Charger not found in local cache: {}", chargerId);
            builder.setStatus("Rejected")
                   .setTransactionId(0);
        }

        responseObserver.onNext(builder.build());
        responseObserver.onCompleted();
    }

    @Override
    public void processStopTransaction(StopTxRequest request, StreamObserver<StopTxResponse> responseObserver) {
        String chargerId = request.getChargerId();
        log.info("gRPC: Processing StopTransaction for charger: {}, transactionId: {}", chargerId, request.getTransactionId());

        Optional<Charger> chargerOpt = chargerRepository.findById(chargerId);
        StopTxResponse.Builder builder = StopTxResponse.newBuilder();

        if (chargerOpt.isPresent()) {
            Charger charger = chargerOpt.get();
            try {
                com.cstech.cms.dto.ocpp.StopTransactionRequest stopDto = new com.cstech.cms.dto.ocpp.StopTransactionRequest();
                stopDto.setTransactionId(request.getTransactionId());
                stopDto.setMeterStop(request.getMeterStop());
                stopDto.setTimestamp(request.getTimestamp());
                stopDto.setReason(request.getReason());

                TenantContext.setCurrentTenant(charger.getCompanyId());
                transactionService.stopIfActive(chargerId, stopDto);
                
                builder.setStatus("Accepted");
            } catch (Exception e) {
                log.error("gRPC: Failed to stop transaction", e);
                builder.setStatus("Rejected");
            } finally {
                TenantContext.clear();
            }
        } else {
            log.warn("gRPC: Charger not found in local cache: {}", chargerId);
            builder.setStatus("Rejected");
        }

        responseObserver.onNext(builder.build());
        responseObserver.onCompleted();
    }
}
